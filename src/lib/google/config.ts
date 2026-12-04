export const TEAMS_SHEET_NAME = "Teams";
export const TEAM_MEMBERS_SHEET_NAME = "TeamMembers";

export const TEAMS_HEADERS = [
  "Registration ID",
  "Team Name",
  "Project Title",
  "Problem Statement",
  "Project Domain",
  "Leader Name",
  "Leader Email",
  "Leader Phone",
  "College",
  "Department",
  "Year",
  "Register Number",
  "Team Size",
  "Registered At",
  "Status",
] as const;

export const TEAM_MEMBERS_HEADERS = [
  "Registration ID",
  "Member Name",
  "Register Number",
  "Department",
  "Year of Study",
  "Email",
] as const;

export interface GoogleSheetsEnvConfig {
  serviceAccountEmail: string;
  privateKey: string;
  spreadsheetId: string;
}

export class GoogleConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleConfigError";
  }
}

function normalizePrivateKey(rawKey: string): string {
  const trimmed = rawKey.trim().replace(/^"(.*)"$/, "$1");
  return trimmed.replace(/\\n/g, "\n");
}

/**
 * Reads and validates server-only Google Sheets service account configuration.
 * Never logs or exposes secret values.
 */
export function getGoogleSheetsConfig(): GoogleSheetsEnvConfig {
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawPrivateKey = process.env.GOOGLE_PRIVATE_KEY;
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();

  const missing: string[] = [];
  if (!serviceAccountEmail) missing.push("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  if (!rawPrivateKey?.trim()) missing.push("GOOGLE_PRIVATE_KEY");
  if (!spreadsheetId) missing.push("GOOGLE_SHEETS_SPREADSHEET_ID");

  if (missing.length > 0) {
    throw new GoogleConfigError(
      `Missing required Google Sheets environment configuration: ${missing.join(", ")}.`
    );
  }

  const privateKey = normalizePrivateKey(rawPrivateKey!);
  if (
    !privateKey.includes("-----BEGIN PRIVATE KEY-----") ||
    !privateKey.includes("-----END PRIVATE KEY-----")
  ) {
    throw new GoogleConfigError(
      "GOOGLE_PRIVATE_KEY is not formatted as a valid PEM private key."
    );
  }

  return {
    serviceAccountEmail: serviceAccountEmail!,
    privateKey,
    spreadsheetId: spreadsheetId!,
  };
}
