import crypto from "node:crypto";
import { google, type sheets_v4 } from "googleapis";
import {
  TEAM_MEMBERS_HEADERS,
  TEAM_MEMBERS_SHEET_NAME,
  TEAMS_HEADERS,
  TEAMS_SHEET_NAME,
  getGoogleSheetsConfig,
} from "@/lib/google/config";
import type {
  AdminKpiSummary,
  AdminRegistrationsResponse,
  AdminTeamRecord,
  RegistrationStatus,
} from "@/types/admin";
import type { TeamRegistrationFormData } from "@/types/registration";

const GOOGLE_SHEETS_SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

function isRetryableSheetsError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    code?: number | string;
    status?: number;
    response?: { status?: number };
    message?: string;
  };
  const status = err.status ?? err.response?.status ?? Number(err.code);
  if (status === 429 || status === 500 || status === 502 || status === 503) {
    return true;
  }
  const msg = (err.message ?? "").toLowerCase();
  return (
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("too many requests") ||
    msg.includes("econnreset") ||
    msg.includes("etimedout")
  );
}

/**
 * Retries transient Google Sheets API errors (e.g., 429 quota bursts)
 * with exponential backoff: ~500ms -> ~1s -> ~2s.
 */
export async function withSheetsRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= maxRetries || !isRetryableSheetsError(error)) {
        throw error;
      }
      const baseMs = 500 * 2 ** attempt;
      const jitterMs = Math.floor(Math.random() * 150);
      await new Promise((resolve) => setTimeout(resolve, baseMs + jitterMs));
      attempt += 1;
    }
  }
}

const PPT_COLUMN_HEADER_NAMES = new Set([
  "ppt url",
  "ppt link",
  "ppt submission url",
  "presentation url",
  "presentation link",
]);

export interface TeamSheetRecord {
  rowNumber: number;
  registrationId: string;
  teamName: string;
  projectTitle: string;
  problemStatement: string;
  projectDomain: string;
  leaderName: string;
  leaderEmail: string;
  leaderPhone: string;
  college: string;
  department: string;
  year: string;
  registerNumber: string;
  teamSize: number;
  registeredAt: string;
  status: string;
  pptUrl: string | null;
}

export interface TeamMemberSheetRecord {
  registrationId: string;
  memberName: string;
  registerNumber: string;
  department: string;
  yearOfStudy: string;
  email: string;
}

export interface CreateRegistrationResult {
  registrationId: string;
  registeredAt: string;
  status: "Registered";
  teamSize: number;
}

export class DuplicateRegistrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DuplicateRegistrationError";
  }
}

export class RegistrationNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistrationNotFoundError";
  }
}

export class SheetsPersistenceError extends Error {
  public readonly rollbackSucceeded: boolean;

  constructor(message: string, rollbackSucceeded = true) {
    super(message);
    this.name = "SheetsPersistenceError";
    this.rollbackSucceeded = rollbackSucceeded;
  }
}

interface CachedSheetsClient {
  cacheKey: string;
  sheets: sheets_v4.Sheets;
  spreadsheetId: string;
}

let cachedClient: CachedSheetsClient | null = null;

/**
 * Initializes and reuses the authenticated Google Sheets v4 client.
 */
export function getSheetsClient(): {
  sheets: sheets_v4.Sheets;
  spreadsheetId: string;
} {
  const config = getGoogleSheetsConfig();
  const cacheKey = `${config.serviceAccountEmail}:${config.spreadsheetId}`;

  if (cachedClient && cachedClient.cacheKey === cacheKey) {
    return {
      sheets: cachedClient.sheets,
      spreadsheetId: cachedClient.spreadsheetId,
    };
  }

  const auth = new google.auth.JWT({
    email: config.serviceAccountEmail,
    key: config.privateKey,
    scopes: GOOGLE_SHEETS_SCOPES,
  });

  const sheets = google.sheets({ version: "v4", auth });
  cachedClient = {
    cacheKey,
    sheets,
    spreadsheetId: config.spreadsheetId,
  };

  return { sheets, spreadsheetId: config.spreadsheetId };
}

function sanitizeExternalHttpUrl(raw: string | undefined): string | null {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function detectHeaderRow(
  rows: string[][] | undefined,
  expectedHeaders: readonly string[],
  sheetName: string
): {
  headerRowNumber: number;
  dataStartRowNumber: number;
  pptUrlColIndex: number | null;
} {
  if (!rows || rows.length === 0) {
    throw new SheetsPersistenceError(
      `Sheet "${sheetName}" is missing its header row.`
    );
  }

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const normalized = rows[rowIdx].map((cell) => String(cell ?? "").trim());
    const matches = expectedHeaders.every(
      (expected, colIdx) => normalized[colIdx] === expected
    );
    if (matches) {
      const headerRowNumber = rowIdx + 1;
      const pptIndex = normalized.findIndex((header) =>
        PPT_COLUMN_HEADER_NAMES.has(header.toLowerCase())
      );
      return {
        headerRowNumber,
        dataStartRowNumber: headerRowNumber + 1,
        pptUrlColIndex: pptIndex !== -1 ? pptIndex : null,
      };
    }
  }

  throw new SheetsPersistenceError(
    `Sheet "${sheetName}" headers do not match the expected Cloudathon 2027 schema.`
  );
}

/**
 * Verifies spreadsheet access and locates Teams / TeamMembers header rows.
 */
export async function verifySpreadsheetSetup(): Promise<{
  teamsSheetId: number;
  teamMembersSheetId: number;
  teamsDataStartRow: number;
  teamMembersDataStartRow: number;
  pptUrlColIndex: number | null;
}> {
  const { sheets, spreadsheetId } = getSheetsClient();

  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets(properties(sheetId,title))",
  });

  const sheetMap = new Map<string, number>();
  for (const sheet of meta.data.sheets ?? []) {
    const title = sheet.properties?.title;
    const sheetId = sheet.properties?.sheetId;
    if (title && typeof sheetId === "number") {
      sheetMap.set(title, sheetId);
    }
  }

  const teamsSheetId = sheetMap.get(TEAMS_SHEET_NAME);
  const teamMembersSheetId = sheetMap.get(TEAM_MEMBERS_SHEET_NAME);

  if (teamsSheetId === undefined || teamMembersSheetId === undefined) {
    throw new SheetsPersistenceError(
      `Required tabs "${TEAMS_SHEET_NAME}" and "${TEAM_MEMBERS_SHEET_NAME}" were not found in the spreadsheet.`
    );
  }

  const headerRes = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: [`${TEAMS_SHEET_NAME}!A1:Z15`, `${TEAM_MEMBERS_SHEET_NAME}!A1:H15`],
  });

  const teamsRows = headerRes.data.valueRanges?.[0]?.values as
    | string[][]
    | undefined;
  const membersRows = headerRes.data.valueRanges?.[1]?.values as
    | string[][]
    | undefined;

  const teamsLayout = detectHeaderRow(
    teamsRows,
    TEAMS_HEADERS,
    TEAMS_SHEET_NAME
  );
  const membersLayout = detectHeaderRow(
    membersRows,
    TEAM_MEMBERS_HEADERS,
    TEAM_MEMBERS_SHEET_NAME
  );

  return {
    teamsSheetId,
    teamMembersSheetId,
    teamsDataStartRow: teamsLayout.dataStartRowNumber,
    teamMembersDataStartRow: membersLayout.dataStartRowNumber,
    pptUrlColIndex: teamsLayout.pptUrlColIndex,
  };
}

export async function readTeamRegistrations(
  startRow = 2,
  pptUrlColIndex: number | null = null
): Promise<TeamSheetRecord[]> {
  const { sheets, spreadsheetId } = getSheetsClient();

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${TEAMS_SHEET_NAME}!A${startRow}:Z`,
  });

  const rows = res.data.values ?? [];
  const records: TeamSheetRecord[] = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    const hasContent = row.some((cell) => String(cell ?? "").trim() !== "");
    if (!hasContent) continue;

    records.push({
      rowNumber: startRow + idx,
      registrationId: String(row[0] ?? "").trim(),
      teamName: String(row[1] ?? "").trim(),
      projectTitle: String(row[2] ?? "").trim(),
      problemStatement: String(row[3] ?? "").trim(),
      projectDomain: String(row[4] ?? "").trim(),
      leaderName: String(row[5] ?? "").trim(),
      leaderEmail: String(row[6] ?? "").trim(),
      leaderPhone: String(row[7] ?? "").trim(),
      college: String(row[8] ?? "").trim(),
      department: String(row[9] ?? "").trim(),
      year: String(row[10] ?? "").trim(),
      registerNumber: String(row[11] ?? "").trim(),
      teamSize: Number(row[12] ?? 0),
      registeredAt: String(row[13] ?? "").trim(),
      status: String(row[14] ?? "").trim(),
      pptUrl:
        pptUrlColIndex !== null
          ? sanitizeExternalHttpUrl(String(row[pptUrlColIndex] ?? ""))
          : null,
    });
  }

  return records;
}

export async function readTeamMemberRegistrations(
  startRow = 2
): Promise<TeamMemberSheetRecord[]> {
  const { sheets, spreadsheetId } = getSheetsClient();

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${TEAM_MEMBERS_SHEET_NAME}!A${startRow}:F`,
  });

  const rows = res.data.values ?? [];
  return rows
    .filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""))
    .map((row) => ({
      registrationId: String(row[0] ?? "").trim(),
      memberName: String(row[1] ?? "").trim(),
      registerNumber: String(row[2] ?? "").trim(),
      department: String(row[3] ?? "").trim(),
      yearOfStudy: String(row[4] ?? "").trim(),
      email: String(row[5] ?? "").trim(),
    }));
}

export async function isRegistrationIdUnique(
  candidateId: string
): Promise<boolean> {
  const { teamsDataStartRow, teamMembersDataStartRow } =
    await verifySpreadsheetSetup();
  const [teams, members] = await Promise.all([
    readTeamRegistrations(teamsDataStartRow),
    readTeamMemberRegistrations(teamMembersDataStartRow),
  ]);

  const existingIds = new Set<string>();
  for (const team of teams) {
    if (team.registrationId) existingIds.add(team.registrationId.toUpperCase());
  }
  for (const member of members) {
    if (member.registrationId) {
      existingIds.add(member.registrationId.toUpperCase());
    }
  }

  return !existingIds.has(candidateId.toUpperCase());
}

function generateUniqueRegistrationId(existingIds: Set<string>): string {
  for (let attempt = 0; attempt < 15; attempt++) {
    const token = crypto.randomBytes(3).toString("hex").toUpperCase();
    const candidate = `CLD27-${token}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }

  throw new SheetsPersistenceError(
    "Unable to allocate a unique Registration ID. Please retry."
  );
}

function assertNoDuplicates(
  data: TeamRegistrationFormData,
  existingTeams: TeamSheetRecord[],
  existingMembers: TeamMemberSheetRecord[]
) {
  const existingTeamNames = new Set(
    existingTeams.map((t) => t.teamName.toLowerCase()).filter(Boolean)
  );
  if (existingTeamNames.has(data.teamInfo.teamName.trim().toLowerCase())) {
    throw new DuplicateRegistrationError(
      `Team name "${data.teamInfo.teamName.trim()}" is already registered.`
    );
  }

  const existingRegNumbers = new Set<string>();
  const existingEmails = new Set<string>();

  for (const team of existingTeams) {
    if (team.registerNumber) {
      existingRegNumbers.add(team.registerNumber.toUpperCase());
    }
    if (team.leaderEmail) {
      existingEmails.add(team.leaderEmail.toLowerCase());
    }
  }

  for (const member of existingMembers) {
    if (member.registerNumber) {
      existingRegNumbers.add(member.registerNumber.toUpperCase());
    }
    if (member.email) {
      existingEmails.add(member.email.toLowerCase());
    }
  }

  const incomingParticipants = [
    {
      role: "Team Leader",
      registerNumber: data.leader.registerNumber.trim(),
      email: data.leader.email.trim(),
    },
    ...data.members.map((member, index) => ({
      role: `Member ${index + 2}`,
      registerNumber: member.registerNumber.trim(),
      email: member.email.trim(),
    })),
  ];

  for (const participant of incomingParticipants) {
    if (existingRegNumbers.has(participant.registerNumber.toUpperCase())) {
      throw new DuplicateRegistrationError(
        `${participant.role}'s register number (${participant.registerNumber}) is already registered in another team.`
      );
    }
    if (existingEmails.has(participant.email.toLowerCase())) {
      throw new DuplicateRegistrationError(
        `${participant.role}'s email (${participant.email}) is already registered in another team.`
      );
    }
  }
}

function parseAppendedRowIndex(updatedRange?: string | null): number | null {
  if (!updatedRange) return null;
  const match = updatedRange.match(/![A-Z]+(\d+)(?::[A-Z]+\d+)?$/);
  if (!match) return null;
  const rowNumber = Number(match[1]);
  return Number.isInteger(rowNumber) && rowNumber >= 2 ? rowNumber : null;
}

export async function appendTeamRecord(
  rowValues: (string | number)[],
  tableStartRow = 2
): Promise<{ updatedRowNumber: number | null }> {
  const { sheets, spreadsheetId } = getSheetsClient();

  const response = await withSheetsRetry(() =>
    sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${TEAMS_SHEET_NAME}!A${tableStartRow}:O`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [rowValues],
      },
    })
  );

  return {
    updatedRowNumber: parseAppendedRowIndex(
      response.data.updates?.updatedRange
    ),
  };
}

export async function appendParticipantRecords(
  rows: string[][],
  tableStartRow = 2
): Promise<void> {
  const { sheets, spreadsheetId } = getSheetsClient();

  await withSheetsRetry(() =>
    sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${TEAM_MEMBERS_SHEET_NAME}!A${tableStartRow}:F`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: rows,
      },
    })
  );
}

async function rollbackTeamRow(
  teamsSheetId: number,
  rowNumber: number,
  expectedRegistrationId: string
): Promise<boolean> {
  const { sheets, spreadsheetId } = getSheetsClient();

  const checkRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${TEAMS_SHEET_NAME}!A${rowNumber}`,
  });

  const cellValue = String(checkRes.data.values?.[0]?.[0] ?? "").trim();
  if (cellValue !== expectedRegistrationId) {
    return false;
  }

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: teamsSheetId,
              dimension: "ROWS",
              startIndex: rowNumber - 1,
              endIndex: rowNumber,
            },
          },
        },
      ],
    },
  });

  return true;
}

const globalForSheetsLock = globalThis as typeof globalThis & {
  __cloudathonRegistrationLockChain?: Promise<void>;
};

async function withRegistrationLock<T>(task: () => Promise<T>): Promise<T> {
  const previous =
    globalForSheetsLock.__cloudathonRegistrationLockChain ?? Promise.resolve();
  let releaseLock!: () => void;
  globalForSheetsLock.__cloudathonRegistrationLockChain = new Promise<void>(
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

function findConcurrentWinnerConflict(
  data: TeamRegistrationFormData,
  ourRegistrationId: string,
  ourTeamRowNumber: number | null,
  allTeams: TeamSheetRecord[],
  allMembers: TeamMemberSheetRecord[]
): string | null {
  const normTeamName = data.teamInfo.teamName.trim().toLowerCase();
  const ourTeamIdUpper = ourRegistrationId.toUpperCase();

  for (const team of allTeams) {
    if (team.registrationId.toUpperCase() === ourTeamIdUpper) continue;
    const isEarlier =
      ourTeamRowNumber === null || team.rowNumber < ourTeamRowNumber;
    if (!isEarlier) continue;

    if (team.teamName.toLowerCase() === normTeamName) {
      return `Team name "${data.teamInfo.teamName.trim()}" was already registered.`;
    }
  }

  const incomingParticipants = [
    {
      role: "Team Leader",
      reg: data.leader.registerNumber.trim().toUpperCase(),
      email: data.leader.email.trim().toLowerCase(),
    },
    ...data.members.map((m, idx) => ({
      role: `Member ${idx + 2}`,
      reg: m.registerNumber.trim().toUpperCase(),
      email: m.email.trim().toLowerCase(),
    })),
  ];

  for (const team of allTeams) {
    if (team.registrationId.toUpperCase() === ourTeamIdUpper) continue;
    const isEarlier =
      ourTeamRowNumber === null || team.rowNumber < ourTeamRowNumber;
    if (!isEarlier) continue;

    for (const participant of incomingParticipants) {
      if (team.registerNumber.toUpperCase() === participant.reg) {
        return `${participant.role}'s register number is already registered in another team.`;
      }
      if (team.leaderEmail.toLowerCase() === participant.email) {
        return `${participant.role}'s email is already registered in another team.`;
      }
    }
  }

  for (const member of allMembers) {
    if (member.registrationId.toUpperCase() === ourTeamIdUpper) continue;
    for (const participant of incomingParticipants) {
      if (member.registerNumber.toUpperCase() === participant.reg) {
        return `${participant.role}'s register number is already registered in another team.`;
      }
      if (member.email.toLowerCase() === participant.email) {
        return `${participant.role}'s email is already registered in another team.`;
      }
    }
  }

  return null;
}

/**
 * Registers a validated team atomically across Teams and TeamMembers tabs,
 * serializing local requests, checking post-append concurrency across instances,
 * and rolling back the Teams row if a conflict occurs or TeamMembers write fails.
 */
export async function registerTeamInGoogleSheets(
  data: TeamRegistrationFormData
): Promise<CreateRegistrationResult> {
  return withRegistrationLock(async () => {
    const {
      teamsSheetId,
      teamsDataStartRow,
      teamMembersDataStartRow,
    } = await verifySpreadsheetSetup();
    const [existingTeams, existingMembers] = await Promise.all([
      readTeamRegistrations(teamsDataStartRow),
      readTeamMemberRegistrations(teamMembersDataStartRow),
    ]);

    assertNoDuplicates(data, existingTeams, existingMembers);

    const existingIds = new Set<string>();
    for (const team of existingTeams) {
      if (team.registrationId) {
        existingIds.add(team.registrationId.toUpperCase());
      }
    }
    for (const member of existingMembers) {
      if (member.registrationId) {
        existingIds.add(member.registrationId.toUpperCase());
      }
    }

    const registrationId = generateUniqueRegistrationId(existingIds);
    const registeredAt = new Date().toISOString();
    const status = "Registered" as const;
    const teamSize = 1 + data.members.length;

    // Exact Teams column order (1–15)
    const teamRow: (string | number)[] = [
      registrationId,
      data.teamInfo.teamName.trim(),
      data.teamInfo.projectTitle.trim(),
      data.teamInfo.problemStatement.trim(),
      data.teamInfo.projectDomain.trim(),
      data.leader.fullName.trim(),
      data.leader.email.trim(),
      data.leader.mobileNumber.trim(),
      data.leader.collegeName.trim(),
      data.leader.department.trim(),
      data.leader.yearOfStudy.trim(),
      data.leader.registerNumber.trim(),
      teamSize,
      registeredAt,
      status,
    ];

    // Exact TeamMembers column order (1–6), including Team Leader first
    const participantRows: string[][] = [
      [
        registrationId,
        data.leader.fullName.trim(),
        data.leader.registerNumber.trim(),
        data.leader.department.trim(),
        data.leader.yearOfStudy.trim(),
        data.leader.email.trim(),
      ],
      ...data.members.map((member) => [
        registrationId,
        member.fullName.trim(),
        member.registerNumber.trim(),
        member.department.trim(),
        member.yearOfStudy.trim(),
        member.email.trim(),
      ]),
    ];

    const { updatedRowNumber } = await appendTeamRecord(
      teamRow,
      teamsDataStartRow
    );

    // Post-append verification to catch cross-instance concurrent registrations
    try {
      const [postTeams, postMembers] = await Promise.all([
        readTeamRegistrations(teamsDataStartRow),
        readTeamMemberRegistrations(teamMembersDataStartRow),
      ]);
      const conflictMessage = findConcurrentWinnerConflict(
        data,
        registrationId,
        updatedRowNumber,
        postTeams,
        postMembers
      );
      if (conflictMessage) {
        if (updatedRowNumber !== null) {
          await rollbackTeamRow(
            teamsSheetId,
            updatedRowNumber,
            registrationId
          ).catch(() => false);
        }
        throw new DuplicateRegistrationError(conflictMessage);
      }
    } catch (verificationError) {
      if (verificationError instanceof DuplicateRegistrationError) {
        throw verificationError;
      }
      if (updatedRowNumber !== null) {
        await rollbackTeamRow(
          teamsSheetId,
          updatedRowNumber,
          registrationId
        ).catch(() => false);
      }
      throw new SheetsPersistenceError(
        "Unable to verify registration uniqueness. No partial record was kept; please retry.",
        true
      );
    }

    try {
      await appendParticipantRecords(participantRows, teamMembersDataStartRow);
    } catch (memberWriteError) {
      let rolledBack = false;
      if (updatedRowNumber !== null) {
        try {
          rolledBack = await rollbackTeamRow(
            teamsSheetId,
            updatedRowNumber,
            registrationId
          );
        } catch (rollbackError) {
          console.error(
            `[Registrations] Rollback failed for ${registrationId}:`,
            rollbackError instanceof Error
              ? rollbackError.message
              : "Unknown error"
          );
        }
      }

      console.error(
        `[Registrations] TeamMembers write failed for ${registrationId} (rolledBack=${rolledBack}):`,
        memberWriteError instanceof Error
          ? memberWriteError.message
          : "Unknown error"
      );

      throw new SheetsPersistenceError(
        rolledBack
          ? "Registration could not be completed due to a temporary storage error. No partial record was saved; please try again."
          : "Registration encountered a partial write failure. Please contact the organizing committee before retrying.",
        rolledBack
      );
    }

    return {
      registrationId,
      registeredAt,
      status,
      teamSize,
    };
  });
}

/**
 * Reads Teams and TeamMembers, joins participant lists, and computes admin KPI metrics.
 */
export async function getAdminRegistrationsDashboardData(): Promise<AdminRegistrationsResponse> {
  const {
    teamsDataStartRow,
    teamMembersDataStartRow,
    pptUrlColIndex,
  } = await verifySpreadsheetSetup();

  const [teamRows, memberRows] = await Promise.all([
    readTeamRegistrations(teamsDataStartRow, pptUrlColIndex),
    readTeamMemberRegistrations(teamMembersDataStartRow),
  ]);

  const membersByRegId = new Map<string, TeamMemberSheetRecord[]>();
  for (const member of memberRows) {
    const key = member.registrationId.toUpperCase();
    if (!key) continue;
    const list = membersByRegId.get(key) ?? [];
    list.push(member);
    membersByRegId.set(key, list);
  }

  const teams: AdminTeamRecord[] = teamRows.map((team) => {
    const members = membersByRegId.get(team.registrationId.toUpperCase()) ?? [];
    return {
      registrationId: team.registrationId,
      teamName: team.teamName,
      projectTitle: team.projectTitle,
      problemStatement: team.problemStatement,
      projectDomain: team.projectDomain,
      leaderName: team.leaderName,
      leaderEmail: team.leaderEmail,
      leaderPhone: team.leaderPhone,
      college: team.college,
      department: team.department,
      year: team.year,
      registerNumber: team.registerNumber,
      teamSize: team.teamSize,
      registeredAt: team.registeredAt,
      status: team.status || "Registered",
      pptUrl: team.pptUrl,
      members,
    };
  });

  // Sort newest registrations first while keeping deterministic fallback order
  teams.sort((a, b) => {
    const timeA = Date.parse(a.registeredAt);
    const timeB = Date.parse(b.registeredAt);
    if (Number.isNaN(timeA) && Number.isNaN(timeB)) return 0;
    if (Number.isNaN(timeA)) return 1;
    if (Number.isNaN(timeB)) return -1;
    return timeB - timeA;
  });

  const kpis: AdminKpiSummary = {
    totalTeams: teams.length,
    totalParticipants: teams.reduce(
      (sum, team) =>
        sum + (team.members.length > 0 ? team.members.length : team.teamSize),
      0
    ),
    shortlistedTeams: 0,
    pendingReviewTeams: 0,
    rejectedTeams: 0,
    registeredTeams: 0,
  };

  for (const team of teams) {
    const normalized = team.status.trim().toLowerCase();
    if (normalized === "shortlisted") {
      kpis.shortlistedTeams += 1;
    } else if (normalized === "pending review") {
      kpis.pendingReviewTeams += 1;
    } else if (normalized === "rejected") {
      kpis.rejectedTeams += 1;
    } else if (normalized === "registered") {
      kpis.registeredTeams += 1;
    }
  }

  return { kpis, teams };
}

/**
 * Updates the Status cell (column O) in the Teams sheet for a given Registration ID.
 */
export async function updateTeamRegistrationStatus(
  registrationId: string,
  newStatus: RegistrationStatus
): Promise<{ registrationId: string; status: RegistrationStatus }> {
  const { teamsDataStartRow } = await verifySpreadsheetSetup();
  const teams = await readTeamRegistrations(teamsDataStartRow);
  const target = teams.find(
    (team) =>
      team.registrationId.toUpperCase() === registrationId.trim().toUpperCase()
  );

  if (!target) {
    throw new RegistrationNotFoundError(
      `No team found with Registration ID "${registrationId}".`
    );
  }

  const { sheets, spreadsheetId } = getSheetsClient();

  // Re-verify cell A at target.rowNumber before updating column O
  const verifyCell = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${TEAMS_SHEET_NAME}!A${target.rowNumber}`,
  });
  const actualId = String(verifyCell.data.values?.[0]?.[0] ?? "").trim();

  if (actualId.toUpperCase() !== target.registrationId.toUpperCase()) {
    throw new SheetsPersistenceError(
      "Spreadsheet row shifted during update. Please refresh and try again."
    );
  }

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${TEAMS_SHEET_NAME}!O${target.rowNumber}`,
    valueInputOption: "RAW",
    requestBody: {
      values: [[newStatus]],
    },
  });

  return {
    registrationId: target.registrationId,
    status: newStatus,
  };
}
