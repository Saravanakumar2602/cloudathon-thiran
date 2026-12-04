export const YEAR_OF_STUDY_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "PG / Other",
] as const;

export type YearOfStudy = (typeof YEAR_OF_STUDY_OPTIONS)[number];

export interface TeamInformationData {
  teamName: string;
  projectTitle: string;
  problemStatement: string;
  projectDomain: string;
}

export interface TeamLeaderData {
  fullName: string;
  collegeName: string;
  department: string;
  yearOfStudy: string;
  registerNumber: string;
  email: string;
  mobileNumber: string;
}

export interface TeamMemberData {
  fullName: string;
  registerNumber: string;
  department: string;
  yearOfStudy: string;
  email: string;
}

export interface TeamRegistrationFormData {
  teamInfo: TeamInformationData;
  leader: TeamLeaderData;
  members: TeamMemberData[];
  confirmationAccepted: boolean;
}

/**
 * Structured payload ready for future Google Sheets / backend API integration.
 */
export interface RegistrationSubmissionPayload {
  event: string;
  submittedAtIso: string;
  teamSize: number;
  teamInfo: TeamInformationData;
  leader: TeamLeaderData;
  members: TeamMemberData[];
  confirmationAccepted: boolean;
}

export interface RegistrationApiSuccess {
  success: true;
  registrationId: string;
  registeredAt: string;
  status: string;
  teamSize: number;
}

export type RegistrationStep = 1 | 2 | 3 | 4;
