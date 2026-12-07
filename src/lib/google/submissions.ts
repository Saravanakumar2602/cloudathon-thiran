import crypto from "node:crypto";
import {
  SheetsPersistenceError,
  getSheetsClient,
  readTeamRegistrations,
  verifySpreadsheetSetup,
  withSheetsRetry,
} from "@/lib/google/sheets";
import { getSubmissionRulesConfig } from "@/lib/submissions/config";
import type {
  AdminSubmissionKpis,
  AdminSubmissionRecord,
  AdminSubmissionsResponse,
  PptReviewStatus,
  StudentSubmissionMetadata,
  SubmissionHistoryRecord,
  SubmissionRulesSummary,
} from "@/types/submission";

export const SUBMISSIONS_SHEET_NAME = "Submissions";
export const SUBMISSION_HISTORY_SHEET_NAME = "SubmissionHistory";
export const PORTAL_SETTINGS_SHEET_NAME = "PortalSettings";
export const PPT_DEADLINE_SETTING_KEY = "ppt_submission_deadline";

export const SUBMISSIONS_HEADERS = [
  "Submission ID",
  "Team ID",
  "Team Name",
  "Project Title",
  "Original Filename",
  "Storage Reference",
  "File Size Bytes",
  "Submission Timestamp",
  "Last Updated",
  "Version",
  "Review Status",
  "Admin Remarks",
] as const;

export const SUBMISSION_HISTORY_HEADERS = [
  "History ID",
  "Submission ID",
  "Team ID",
  "Version",
  "Original Filename",
  "Storage Reference",
  "File Size Bytes",
  "Submitted At",
  "Replaced At",
] as const;

export const PORTAL_SETTINGS_HEADERS = [
  "Setting Key",
  "Setting Value",
  "Last Updated",
  "Updated By",
] as const;

export class DuplicateSubmissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DuplicateSubmissionError";
  }
}

export class SubmissionNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SubmissionNotFoundError";
  }
}

interface SubmissionSheetRow extends AdminSubmissionRecord {
  rowNumber: number;
}

interface HistorySheetRow extends SubmissionHistoryRecord {
  rowNumber: number;
}

const DEADLINE_CACHE_TTL_MS = 30_000;

const globalForSubmissionsLock = globalThis as typeof globalThis & {
  __cloudathonSubmissionsLockChain?: Promise<void>;
  __cloudathonDeadlineCache?: {
    value: string | null;
    expiresAt: number;
  };
  __cloudathonDeadlineInflight?: Promise<string | null>;
};

async function withSubmissionLock<T>(task: () => Promise<T>): Promise<T> {
  const previous =
    globalForSubmissionsLock.__cloudathonSubmissionsLockChain ??
    Promise.resolve();
  let releaseLock!: () => void;
  globalForSubmissionsLock.__cloudathonSubmissionsLockChain = new Promise<void>(
    (resolve) => {
      releaseLock = resolve;
    }
  );

  await previous;
  try {
    return await task();
  } finally {
    releaseLock();
  }
}

function generatePrefixedId(prefix: string, existingIds: Set<string>): string {
  for (let i = 0; i < 15; i++) {
    const token = crypto.randomBytes(3).toString("hex").toUpperCase();
    const candidate = `${prefix}-${token}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  throw new SheetsPersistenceError(
    `Unable to allocate a unique ${prefix} identifier.`
  );
}

async function ensureSheetTabWithHeaders(
  sheetName: string,
  expectedHeaders: readonly string[],
  endColumnLetter: string
): Promise<number> {
  const { sheets, spreadsheetId } = getSheetsClient();

  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets(properties(sheetId,title))",
  });

  const existingSheet = (meta.data.sheets ?? []).find(
    (s) => s.properties?.title === sheetName
  );

  let sheetId = existingSheet?.properties?.sheetId;
  if (typeof sheetId !== "number") {
    const addRes = await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: sheetName } } }],
      },
    });
    sheetId = addRes.data.replies?.[0]?.addSheet?.properties?.sheetId;
    if (typeof sheetId !== "number") {
      throw new SheetsPersistenceError(
        `Failed to create "${sheetName}" tab in Google Sheets.`
      );
    }
  }

  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A1:${endColumnLetter}1`,
  });
  const row1 = headerRes.data.values?.[0] as string[] | undefined;

  if (!row1 || row1.every((cell) => String(cell ?? "").trim() === "")) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A1:${endColumnLetter}1`,
      valueInputOption: "RAW",
      requestBody: {
        values: [[...expectedHeaders]],
      },
    });
    return sheetId;
  }

  const normalized = row1.map((c) => String(c ?? "").trim());
  const matches = expectedHeaders.every(
    (expected, idx) => normalized[idx] === expected
  );
  if (!matches) {
    throw new SheetsPersistenceError(
      `Sheet "${sheetName}" headers do not match the expected PPT submissions schema.`
    );
  }

  return sheetId;
}

export async function ensureSubmissionSheetsReady(): Promise<{
  submissionsSheetId: number;
  historySheetId: number;
}> {
  const submissionsSheetId = await ensureSheetTabWithHeaders(
    SUBMISSIONS_SHEET_NAME,
    SUBMISSIONS_HEADERS,
    "L"
  );
  const historySheetId = await ensureSheetTabWithHeaders(
    SUBMISSION_HISTORY_SHEET_NAME,
    SUBMISSION_HISTORY_HEADERS,
    "I"
  );
  return { submissionsSheetId, historySheetId };
}

function isMissingSheetTabError(error: unknown): boolean {
  const msg =
    error instanceof Error ? error.message : String(error ?? "");
  return msg.toLowerCase().includes("unable to parse range");
}

/**
 * Reads the admin-configured PPT submission deadline override from `PortalSettings`,
 * returning `null` if the tab or setting does not exist yet so env defaults apply.
 * Uses a 30s TTL cache + in-flight deduplication so concurrent `/submit` page loads
 * do not exhaust Google Sheets API read quotas.
 */
async function readPersistedDeadlineOverride(): Promise<string | null> {
  const now = Date.now();
  const cached = globalForSubmissionsLock.__cloudathonDeadlineCache;
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  if (globalForSubmissionsLock.__cloudathonDeadlineInflight) {
    return globalForSubmissionsLock.__cloudathonDeadlineInflight;
  }

  const fetchPromise = (async (): Promise<string | null> => {
    try {
      const { sheets, spreadsheetId } = getSheetsClient();
      const res = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${PORTAL_SETTINGS_SHEET_NAME}!A2:D`,
      });

      const rows = res.data.values ?? [];
      let found: string | null = null;
      for (const row of rows) {
        const key = String(row[0] ?? "").trim();
        if (key === PPT_DEADLINE_SETTING_KEY) {
          const value = String(row[1] ?? "").trim();
          found = value || null;
          break;
        }
      }

      globalForSubmissionsLock.__cloudathonDeadlineCache = {
        value: found,
        expiresAt: Date.now() + DEADLINE_CACHE_TTL_MS,
      };
      return found;
    } catch (error) {
      if (isMissingSheetTabError(error)) {
        globalForSubmissionsLock.__cloudathonDeadlineCache = {
          value: null,
          expiresAt: Date.now() + DEADLINE_CACHE_TTL_MS,
        };
        return null;
      }

      // Serve stale cached value or fall back to env defaults on transient quota errors
      if (cached) {
        return cached.value;
      }
      console.warn(
        "[Submissions] Falling back to env submission deadline due to Sheets error:",
        error instanceof Error ? error.message : "Unknown error"
      );
      return null;
    } finally {
      globalForSubmissionsLock.__cloudathonDeadlineInflight = undefined;
    }
  })();

  globalForSubmissionsLock.__cloudathonDeadlineInflight = fetchPromise;
  return fetchPromise;
}

export async function getEffectiveSubmissionRulesConfig(): Promise<SubmissionRulesSummary> {
  const deadlineOverride = await readPersistedDeadlineOverride();
  return getSubmissionRulesConfig({ deadlineIso: deadlineOverride });
}

export async function updateAdminSubmissionDeadline(params: {
  deadlineIso: string | null;
  adminUsername: string;
}): Promise<SubmissionRulesSummary> {
  return withSubmissionLock(async () => {
    await ensureSheetTabWithHeaders(
      PORTAL_SETTINGS_SHEET_NAME,
      PORTAL_SETTINGS_HEADERS,
      "D"
    );

    const { sheets, spreadsheetId } = getSheetsClient();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${PORTAL_SETTINGS_SHEET_NAME}!A2:D`,
    });

    const rows = res.data.values ?? [];
    let existingRowNumber: number | null = null;
    for (let idx = 0; idx < rows.length; idx++) {
      const key = String(rows[idx]?.[0] ?? "").trim();
      if (key === PPT_DEADLINE_SETTING_KEY) {
        existingRowNumber = 2 + idx;
        break;
      }
    }

    const storedValue = params.deadlineIso ? params.deadlineIso.trim() : "";
    const nowIso = new Date().toISOString();

    if (existingRowNumber !== null) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${PORTAL_SETTINGS_SHEET_NAME}!A${existingRowNumber}:D${existingRowNumber}`,
        valueInputOption: "RAW",
        requestBody: {
          values: [
            [
              PPT_DEADLINE_SETTING_KEY,
              storedValue,
              nowIso,
              params.adminUsername,
            ],
          ],
        },
      });
    } else {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `${PORTAL_SETTINGS_SHEET_NAME}!A2:D`,
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody: {
          values: [
            [
              PPT_DEADLINE_SETTING_KEY,
              storedValue,
              nowIso,
              params.adminUsername,
            ],
          ],
        },
      });
    }

    const nextValue = storedValue || null;
    globalForSubmissionsLock.__cloudathonDeadlineCache = {
      value: nextValue,
      expiresAt: Date.now() + DEADLINE_CACHE_TTL_MS,
    };

    return getSubmissionRulesConfig({
      deadlineIso: nextValue,
    });
  });
}

async function readSubmissionRows(): Promise<SubmissionSheetRow[]> {
  const { sheets, spreadsheetId } = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SUBMISSIONS_SHEET_NAME}!A2:L`,
  });

  const rows = res.data.values ?? [];
  const results: SubmissionSheetRow[] = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    if (!row.some((c) => String(c ?? "").trim() !== "")) continue;

    results.push({
      rowNumber: 2 + idx,
      submissionId: String(row[0] ?? "").trim(),
      teamId: String(row[1] ?? "").trim(),
      teamName: String(row[2] ?? "").trim(),
      projectTitle: String(row[3] ?? "").trim(),
      originalFilename: String(row[4] ?? "").trim(),
      storageReference: String(row[5] ?? "").trim(),
      fileSizeBytes: Number(row[6] ?? 0),
      submittedAt: String(row[7] ?? "").trim(),
      lastUpdated: String(row[8] ?? "").trim(),
      version: Number(row[9] ?? 1),
      reviewStatus: (String(row[10] ?? "Submitted").trim() ||
        "Submitted") as PptReviewStatus,
      adminRemarks: String(row[11] ?? "").trim(),
      history: [],
    });
  }

  return results;
}

async function readHistoryRows(): Promise<HistorySheetRow[]> {
  const { sheets, spreadsheetId } = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SUBMISSION_HISTORY_SHEET_NAME}!A2:I`,
  });

  const rows = res.data.values ?? [];
  const results: HistorySheetRow[] = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    if (!row.some((c) => String(c ?? "").trim() !== "")) continue;

    results.push({
      rowNumber: 2 + idx,
      historyId: String(row[0] ?? "").trim(),
      submissionId: String(row[1] ?? "").trim(),
      teamId: String(row[2] ?? "").trim(),
      version: Number(row[3] ?? 1),
      originalFilename: String(row[4] ?? "").trim(),
      storageReference: String(row[5] ?? "").trim(),
      fileSizeBytes: Number(row[6] ?? 0),
      submittedAt: String(row[7] ?? "").trim(),
      replacedAt: String(row[8] ?? "").trim(),
    });
  }

  return results;
}

export interface VerifiedRegisteredTeam {
  registrationId: string;
  teamName: string;
  projectTitle: string;
}

export class AmbiguousTeamVerificationError extends Error {
  constructor(
    message = "Multiple registrations matched these details. Please contact the Cloudathon 2027 organizing committee for assistance."
  ) {
    super(message);
    this.name = "AmbiguousTeamVerificationError";
  }
}

export function normalizeRegisterNumber(value: string): string {
  return value.trim().replace(/[\s-]+/g, "").toUpperCase();
}

/**
 * Verifies team ownership against the Teams sheet using Leader Email
 * and Leader Register Number, returning the matched team's Registration ID.
 */
export async function verifyRegisteredTeamOwnership(params: {
  leaderEmail: string;
  leaderRegisterNumber: string;
}): Promise<VerifiedRegisteredTeam | null> {
  const { teamsDataStartRow } = await verifySpreadsheetSetup();
  const teams = await readTeamRegistrations(teamsDataStartRow);

  const normEmail = params.leaderEmail.trim().toLowerCase();
  const normRegNo = normalizeRegisterNumber(params.leaderRegisterNumber);

  const matches = teams.filter(
    (team) =>
      team.leaderEmail.trim().toLowerCase() === normEmail &&
      normalizeRegisterNumber(team.registerNumber) === normRegNo
  );

  if (matches.length === 0) return null;

  if (matches.length > 1) {
    throw new AmbiguousTeamVerificationError();
  }

  const [match] = matches;
  return {
    registrationId: match.registrationId,
    teamName: match.teamName,
    projectTitle: match.projectTitle,
  };
}

export async function getStudentSubmissionByTeamId(
  teamId: string
): Promise<StudentSubmissionMetadata | null> {
  await ensureSubmissionSheetsReady();
  const rows = await readSubmissionRows();
  const found = rows.find(
    (row) => row.teamId.toUpperCase() === teamId.trim().toUpperCase()
  );
  if (!found) return null;

  return {
    submissionId: found.submissionId,
    teamId: found.teamId,
    teamName: found.teamName,
    projectTitle: found.projectTitle,
    originalFilename: found.originalFilename,
    fileSizeBytes: found.fileSizeBytes,
    submittedAt: found.submittedAt,
    lastUpdated: found.lastUpdated,
    version: found.version,
    reviewStatus: found.reviewStatus,
  };
}

function parseAppendedRowIndex(updatedRange?: string | null): number | null {
  if (!updatedRange) return null;
  const match = updatedRange.match(/![A-Z]+(\d+)(?::[A-Z]+\d+)?$/);
  if (!match) return null;
  const rowNumber = Number(match[1]);
  return Number.isInteger(rowNumber) && rowNumber >= 2 ? rowNumber : null;
}

async function rollbackSheetRow(
  sheetName: string,
  sheetId: number,
  rowNumber: number,
  expectedColAValue: string
): Promise<void> {
  const { sheets, spreadsheetId } = getSheetsClient();
  const check = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A${rowNumber}`,
  });
  const actual = String(check.data.values?.[0]?.[0] ?? "").trim();
  if (actual !== expectedColAValue) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId,
              dimension: "ROWS",
              startIndex: rowNumber - 1,
              endIndex: rowNumber,
            },
          },
        },
      ],
    },
  });
}

/**
 * Records a new PPT submission or replaces an existing one while preserving version history.
 */
export async function recordTeamSubmissionInSheets(params: {
  teamId: string;
  teamName: string;
  projectTitle: string;
  originalFilename: string;
  storageReference: string;
  fileSizeBytes: number;
  allowResubmission: boolean;
}): Promise<StudentSubmissionMetadata> {
  return withSubmissionLock(async () => {
    const { submissionsSheetId } = await ensureSubmissionSheetsReady();
    const [existingSubmissions, existingHistory] = await Promise.all([
      readSubmissionRows(),
      readHistoryRows(),
    ]);

    const existing = existingSubmissions.find(
      (s) => s.teamId.toUpperCase() === params.teamId.trim().toUpperCase()
    );

    if (existing && !params.allowResubmission) {
      throw new DuplicateSubmissionError(
        "A presentation has already been submitted for this team and resubmission is disabled."
      );
    }

    const { sheets, spreadsheetId } = getSheetsClient();
    const nowIso = new Date().toISOString();

    const existingHistoryIds = new Set(
      existingHistory.map((h) => h.historyId.toUpperCase()).filter(Boolean)
    );
    const historyId = generatePrefixedId("HST27", existingHistoryIds);

    if (!existing) {
      const existingSubIds = new Set(
        existingSubmissions
          .map((s) => s.submissionId.toUpperCase())
          .filter(Boolean)
      );
      const submissionId = generatePrefixedId("SUB27", existingSubIds);
      const version = 1;
      const reviewStatus: PptReviewStatus = "Submitted";

      const submissionRow: (string | number)[] = [
        submissionId,
        params.teamId,
        params.teamName,
        params.projectTitle,
        params.originalFilename,
        params.storageReference,
        params.fileSizeBytes,
        nowIso,
        nowIso,
        version,
        reviewStatus,
        "",
      ];

      const appendSubRes = await withSheetsRetry(() =>
        sheets.spreadsheets.values.append({
          spreadsheetId,
          range: `${SUBMISSIONS_SHEET_NAME}!A2:L`,
          valueInputOption: "RAW",
          insertDataOption: "INSERT_ROWS",
          requestBody: { values: [submissionRow] },
        })
      );
      const insertedRowNumber = parseAppendedRowIndex(
        appendSubRes.data.updates?.updatedRange
      );

      try {
        await withSheetsRetry(() =>
          sheets.spreadsheets.values.append({
            spreadsheetId,
            range: `${SUBMISSION_HISTORY_SHEET_NAME}!A2:I`,
            valueInputOption: "RAW",
            insertDataOption: "INSERT_ROWS",
            requestBody: {
              values: [
                [
                  historyId,
                  submissionId,
                  params.teamId,
                  version,
                  params.originalFilename,
                  params.storageReference,
                  params.fileSizeBytes,
                  nowIso,
                  "",
                ],
              ],
            },
          })
        );
      } catch (historyError) {
        if (insertedRowNumber !== null) {
          await rollbackSheetRow(
            SUBMISSIONS_SHEET_NAME,
            submissionsSheetId,
            insertedRowNumber,
            submissionId
          ).catch(() => undefined);
        }
        throw historyError;
      }

      return {
        submissionId,
        teamId: params.teamId,
        teamName: params.teamName,
        projectTitle: params.projectTitle,
        originalFilename: params.originalFilename,
        fileSizeBytes: params.fileSizeBytes,
        submittedAt: nowIso,
        lastUpdated: nowIso,
        version,
        reviewStatus,
      };
    }

    // Resubmission flow: verify target row before in-place update
    const check = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${SUBMISSIONS_SHEET_NAME}!A${existing.rowNumber}:B${existing.rowNumber}`,
    });
    const actualSubId = String(check.data.values?.[0]?.[0] ?? "").trim();
    const actualTeamId = String(check.data.values?.[0]?.[1] ?? "").trim();
    if (
      actualSubId !== existing.submissionId ||
      actualTeamId.toUpperCase() !== existing.teamId.toUpperCase()
    ) {
      throw new SheetsPersistenceError(
        "Submissions row shifted during update. Please retry."
      );
    }

    const nextVersion = (existing.version || 1) + 1;
    const reviewStatus: PptReviewStatus = "Submitted";

    // Mark previous active history row as replaced
    const previousActiveHistory = existingHistory
      .filter(
        (h) =>
          h.submissionId.toUpperCase() ===
            existing.submissionId.toUpperCase() && !h.replacedAt
      )
      .sort((a, b) => b.version - a.version)[0];

    if (previousActiveHistory) {
      await withSheetsRetry(() =>
        sheets.spreadsheets.values.update({
          spreadsheetId,
          range: `${SUBMISSION_HISTORY_SHEET_NAME}!I${previousActiveHistory.rowNumber}`,
          valueInputOption: "RAW",
          requestBody: { values: [[nowIso]] },
        })
      );
    }

    await withSheetsRetry(() =>
      sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `${SUBMISSION_HISTORY_SHEET_NAME}!A2:I`,
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody: {
          values: [
            [
              historyId,
              existing.submissionId,
              existing.teamId,
              nextVersion,
              params.originalFilename,
              params.storageReference,
              params.fileSizeBytes,
              nowIso,
              "",
            ],
          ],
        },
      })
    );

    await withSheetsRetry(() =>
      sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${SUBMISSIONS_SHEET_NAME}!A${existing.rowNumber}:L${existing.rowNumber}`,
        valueInputOption: "RAW",
        requestBody: {
          values: [
            [
              existing.submissionId,
              existing.teamId,
              params.teamName,
              params.projectTitle,
              params.originalFilename,
              params.storageReference,
              params.fileSizeBytes,
              existing.submittedAt,
              nowIso,
              nextVersion,
              reviewStatus,
              existing.adminRemarks,
            ],
          ],
        },
      })
    );

    return {
      submissionId: existing.submissionId,
      teamId: existing.teamId,
      teamName: params.teamName,
      projectTitle: params.projectTitle,
      originalFilename: params.originalFilename,
      fileSizeBytes: params.fileSizeBytes,
      submittedAt: existing.submittedAt,
      lastUpdated: nowIso,
      version: nextVersion,
      reviewStatus,
    };
  });
}

export async function getAdminSubmissionsDashboardData(): Promise<AdminSubmissionsResponse> {
  const [{ teamsDataStartRow }] = await Promise.all([
    verifySpreadsheetSetup(),
    ensureSubmissionSheetsReady(),
  ]);

  const [teams, submissionRows, historyRows, rules] = await Promise.all([
    readTeamRegistrations(teamsDataStartRow),
    readSubmissionRows(),
    readHistoryRows(),
    getEffectiveSubmissionRulesConfig(),
  ]);

  const historyBySubId = new Map<string, SubmissionHistoryRecord[]>();
  for (const h of historyRows) {
    const key = h.submissionId.toUpperCase();
    const list = historyBySubId.get(key) ?? [];
    list.push({
      historyId: h.historyId,
      submissionId: h.submissionId,
      teamId: h.teamId,
      version: h.version,
      originalFilename: h.originalFilename,
      storageReference: h.storageReference,
      fileSizeBytes: h.fileSizeBytes,
      submittedAt: h.submittedAt,
      replacedAt: h.replacedAt,
    });
    historyBySubId.set(key, list);
  }

  const submissions: AdminSubmissionRecord[] = submissionRows.map((row) => {
    const history = (
      historyBySubId.get(row.submissionId.toUpperCase()) ?? []
    ).sort((a, b) => b.version - a.version);
    return {
      submissionId: row.submissionId,
      teamId: row.teamId,
      teamName: row.teamName,
      projectTitle: row.projectTitle,
      originalFilename: row.originalFilename,
      storageReference: row.storageReference,
      fileSizeBytes: row.fileSizeBytes,
      submittedAt: row.submittedAt,
      lastUpdated: row.lastUpdated,
      version: row.version,
      reviewStatus: row.reviewStatus,
      adminRemarks: row.adminRemarks,
      history,
    };
  });

  submissions.sort((a, b) => {
    const timeA = Date.parse(a.lastUpdated || a.submittedAt);
    const timeB = Date.parse(b.lastUpdated || b.submittedAt);
    if (Number.isNaN(timeA) || Number.isNaN(timeB)) return 0;
    return timeB - timeA;
  });

  const registeredTeamIds = new Set(
    teams.map((t) => t.registrationId.toUpperCase()).filter(Boolean)
  );
  const submittedTeamIds = new Set(
    submissions.map((s) => s.teamId.toUpperCase()).filter(Boolean)
  );

  let rejectedSubmissions = 0;
  for (const sub of submissions) {
    if (sub.reviewStatus.trim().toLowerCase() === "rejected") {
      rejectedSubmissions += 1;
    }
  }

  const kpis: AdminSubmissionKpis = {
    totalRegisteredTeams: registeredTeamIds.size,
    totalPptSubmissions: submissions.length,
    pendingSubmissions: Math.max(
      0,
      registeredTeamIds.size - submittedTeamIds.size
    ),
    submittedTeams: submittedTeamIds.size,
    rejectedSubmissions,
  };

  return {
    kpis,
    submissions,
    rules,
  };
}

export async function getSubmissionByIdForAdmin(
  submissionId: string
): Promise<AdminSubmissionRecord | null> {
  await ensureSubmissionSheetsReady();
  const [rows, historyRows] = await Promise.all([
    readSubmissionRows(),
    readHistoryRows(),
  ]);

  const found = rows.find(
    (r) => r.submissionId.toUpperCase() === submissionId.trim().toUpperCase()
  );
  if (!found) return null;

  const history = historyRows
    .filter(
      (h) =>
        h.submissionId.toUpperCase() === found.submissionId.toUpperCase()
    )
    .sort((a, b) => b.version - a.version);

  return {
    submissionId: found.submissionId,
    teamId: found.teamId,
    teamName: found.teamName,
    projectTitle: found.projectTitle,
    originalFilename: found.originalFilename,
    storageReference: found.storageReference,
    fileSizeBytes: found.fileSizeBytes,
    submittedAt: found.submittedAt,
    lastUpdated: found.lastUpdated,
    version: found.version,
    reviewStatus: found.reviewStatus,
    adminRemarks: found.adminRemarks,
    history,
  };
}

export async function updateAdminSubmissionStatus(params: {
  submissionId: string;
  reviewStatus: PptReviewStatus;
  adminRemarks: string;
}): Promise<{
  submissionId: string;
  reviewStatus: PptReviewStatus;
  adminRemarks: string;
  lastUpdated: string;
}> {
  await ensureSubmissionSheetsReady();
  const rows = await readSubmissionRows();
  const target = rows.find(
    (r) =>
      r.submissionId.toUpperCase() === params.submissionId.trim().toUpperCase()
  );

  if (!target) {
    throw new SubmissionNotFoundError(
      `No PPT submission found with ID "${params.submissionId}".`
    );
  }

  const { sheets, spreadsheetId } = getSheetsClient();
  const check = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SUBMISSIONS_SHEET_NAME}!A${target.rowNumber}`,
  });
  const actualId = String(check.data.values?.[0]?.[0] ?? "").trim();
  if (actualId.toUpperCase() !== target.submissionId.toUpperCase()) {
    throw new SheetsPersistenceError(
      "Submissions row shifted during update. Please refresh and try again."
    );
  }

  const lastUpdated = new Date().toISOString();
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SUBMISSIONS_SHEET_NAME}!I${target.rowNumber}`,
    valueInputOption: "RAW",
    requestBody: { values: [[lastUpdated]] },
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SUBMISSIONS_SHEET_NAME}!K${target.rowNumber}:L${target.rowNumber}`,
    valueInputOption: "RAW",
    requestBody: {
      values: [[params.reviewStatus, params.adminRemarks]],
    },
  });

  return {
    submissionId: target.submissionId,
    reviewStatus: params.reviewStatus,
    adminRemarks: params.adminRemarks,
    lastUpdated,
  };
}
