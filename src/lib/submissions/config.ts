import {
  ALLOWED_PPTX_EXTENSION,
  ALLOWED_PPTX_MIME_TYPE,
  type SubmissionRulesSummary,
} from "@/types/submission";

export { ALLOWED_PPTX_EXTENSION, ALLOWED_PPTX_MIME_TYPE };

export class SubmissionConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SubmissionConfigError";
  }
}

function formatDeadlineInTimezone(
  date: Date,
  timezone: string
): string | null {
  try {
    return (
      new Intl.DateTimeFormat("en-IN", {
        timeZone: timezone,
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date) + ` (${timezone})`
    );
  } catch {
    return date.toISOString();
  }
}

export function getSubmissionTimezone(): string {
  return process.env.PPT_SUBMISSION_TIMEZONE?.trim() || "Asia/Kolkata";
}

function getTimezoneOffsetMinutes(timezone: string, referenceDate: Date): number {
  if (timezone === "Asia/Kolkata" || timezone === "Asia/Calcutta") {
    return 330;
  }

  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "longOffset",
    });
    const parts = formatter.formatToParts(referenceDate);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    const match = /^GMT([+-])(\d{2}):(\d{2})$/.exec(tzPart);
    if (!match) return 0;
    const sign = match[1] === "-" ? -1 : 1;
    return sign * (Number(match[2]) * 60 + Number(match[3]));
  } catch {
    return 0;
  }
}

/**
 * Parses a `datetime-local` string (`YYYY-MM-DDTHH:mm` or `YYYY-MM-DDTHH:mm:ss`)
 * interpreted in the event timezone (default `Asia/Kolkata`) into a UTC ISO string.
 */
export function parseLocalDeadlineToIso(
  localDateTime: string,
  timezone = getSubmissionTimezone()
): string {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(
      localDateTime.trim()
    );
  if (!match) {
    throw new SubmissionConfigError("Invalid deadline date and time format.");
  }

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr, secondStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const second = Number(secondStr ?? "0");

  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, second);
  const check = new Date(utcGuess);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day ||
    check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute ||
    check.getUTCSeconds() !== second
  ) {
    throw new SubmissionConfigError("Invalid calendar date or time.");
  }

  const offsetMinutes = getTimezoneOffsetMinutes(timezone, check);
  const targetMs = utcGuess - offsetMinutes * 60 * 1000;
  return new Date(targetMs).toISOString();
}

const DEFAULT_PPT_SUBMISSION_DEADLINE = "2026-12-31T23:59:00+05:30";

export function getSubmissionRulesConfig(override?: {
  deadlineIso?: string | null;
}): SubmissionRulesSummary {
  const timezone = getSubmissionTimezone();
  const hasAdminOverride = Boolean(override?.deadlineIso?.trim());
  const rawDeadline = hasAdminOverride
    ? override!.deadlineIso!.trim()
    : process.env.PPT_SUBMISSION_DEADLINE?.trim() ||
      DEFAULT_PPT_SUBMISSION_DEADLINE;
  const deadlineSource: SubmissionRulesSummary["deadlineSource"] =
    hasAdminOverride ? "admin" : rawDeadline ? "env" : "unset";
  const allowResubmission =
    (process.env.PPT_ALLOW_RESUBMISSION?.trim().toLowerCase() ?? "true") !==
    "false";

  const parsedSizeMb = Number(process.env.PPT_MAX_FILE_SIZE_MB ?? "20");
  const maxFileSizeMb =
    Number.isFinite(parsedSizeMb) && parsedSizeMb > 0 && parsedSizeMb <= 100
      ? parsedSizeMb
      : 20;
  const maxFileSizeBytes = Math.floor(maxFileSizeMb * 1024 * 1024);

  if (!rawDeadline) {
    return {
      deadlineIso: null,
      deadlineFormatted: null,
      deadlineSource,
      timezone,
      isOpen: false,
      allowResubmission,
      maxFileSizeMb,
      maxFileSizeBytes,
    };
  }

  const deadlineDate = new Date(rawDeadline);
  if (Number.isNaN(deadlineDate.getTime())) {
    throw new SubmissionConfigError(
      "PPT_SUBMISSION_DEADLINE is not a valid ISO timestamp."
    );
  }

  const isOpen = Date.now() <= deadlineDate.getTime();

  return {
    deadlineIso: deadlineDate.toISOString(),
    deadlineFormatted: formatDeadlineInTimezone(deadlineDate, timezone),
    deadlineSource,
    timezone,
    isOpen,
    allowResubmission,
    maxFileSizeMb,
    maxFileSizeBytes,
  };
}

export interface GoogleDriveOAuthConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  folderId: string;
}

export function getGoogleDriveOAuthConfig(): GoogleDriveOAuthConfig {
  const clientId = process.env.GOOGLE_DRIVE_OAUTH_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_DRIVE_OAUTH_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_DRIVE_OAUTH_REFRESH_TOKEN?.trim();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();

  const missing: string[] = [];
  if (!clientId) missing.push("GOOGLE_DRIVE_OAUTH_CLIENT_ID");
  if (!clientSecret) missing.push("GOOGLE_DRIVE_OAUTH_CLIENT_SECRET");
  if (!refreshToken) missing.push("GOOGLE_DRIVE_OAUTH_REFRESH_TOKEN");
  if (!folderId) missing.push("GOOGLE_DRIVE_FOLDER_ID");

  if (missing.length > 0) {
    throw new SubmissionConfigError(
      `Google Drive OAuth2 storage is not configured. Missing: ${missing.join(", ")}.`
    );
  }

  return {
    clientId: clientId!,
    clientSecret: clientSecret!,
    refreshToken: refreshToken!,
    folderId: folderId!,
  };
}
