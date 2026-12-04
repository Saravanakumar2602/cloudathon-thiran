export const ALLOWED_PPTX_EXTENSION = ".pptx";
export const ALLOWED_PPTX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.presentationml.presentation";

export const PPT_REVIEW_STATUS_OPTIONS = [
  "Submitted",
  "Under Review",
  "Accepted",
  "Rejected",
] as const;

export type PptReviewStatus = (typeof PPT_REVIEW_STATUS_OPTIONS)[number];

export interface SubmissionRulesSummary {
  deadlineIso: string | null;
  deadlineFormatted: string | null;
  deadlineSource?: "admin" | "env" | "unset";
  timezone: string;
  isOpen: boolean;
  allowResubmission: boolean;
  maxFileSizeMb: number;
  maxFileSizeBytes: number;
}

export interface StudentSubmissionMetadata {
  submissionId: string;
  teamId: string;
  teamName: string;
  projectTitle: string;
  originalFilename: string;
  fileSizeBytes: number;
  submittedAt: string;
  lastUpdated: string;
  version: number;
  reviewStatus: PptReviewStatus;
}

export interface SubmissionHistoryRecord {
  historyId: string;
  submissionId: string;
  teamId: string;
  version: number;
  originalFilename: string;
  storageReference: string;
  fileSizeBytes: number;
  submittedAt: string;
  replacedAt: string;
}

export interface AdminSubmissionRecord extends StudentSubmissionMetadata {
  storageReference: string;
  adminRemarks: string;
  history: SubmissionHistoryRecord[];
}

export interface AdminSubmissionKpis {
  totalRegisteredTeams: number;
  totalPptSubmissions: number;
  pendingSubmissions: number;
  submittedTeams: number;
  rejectedSubmissions: number;
}

export interface AdminSubmissionsResponse {
  kpis: AdminSubmissionKpis;
  submissions: AdminSubmissionRecord[];
  rules: SubmissionRulesSummary;
}
