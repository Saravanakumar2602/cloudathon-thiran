export const REGISTRATION_STATUS_OPTIONS = [
  "Registered",
  "Pending Review",
  "Shortlisted",
  "Rejected",
] as const;

export type RegistrationStatus = (typeof REGISTRATION_STATUS_OPTIONS)[number];

export interface AdminParticipantRecord {
  registrationId: string;
  memberName: string;
  registerNumber: string;
  department: string;
  yearOfStudy: string;
  email: string;
}

export interface AdminTeamRecord {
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
  members: AdminParticipantRecord[];
}

export interface AdminKpiSummary {
  totalTeams: number;
  totalParticipants: number;
  shortlistedTeams: number;
  pendingReviewTeams: number;
  rejectedTeams: number;
  registeredTeams: number;
}

export interface AdminRegistrationsResponse {
  kpis: AdminKpiSummary;
  teams: AdminTeamRecord[];
}
