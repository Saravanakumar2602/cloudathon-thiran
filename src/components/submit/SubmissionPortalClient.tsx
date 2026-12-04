"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  HelpCircle,
  Loader2,
  LogOut,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import {
  ALLOWED_PPTX_MIME_TYPE,
  type PptReviewStatus,
  type StudentSubmissionMetadata,
  type SubmissionRulesSummary,
} from "@/types/submission";

interface VerifiedTeamInfo {
  teamId: string;
  teamName: string;
  projectTitle: string;
}

const REVIEW_BADGE_STYLES: Record<PptReviewStatus, string> = {
  Submitted: "border-sky-500/35 bg-sky-500/10 text-sky-300",
  "Under Review": "border-amber-500/35 bg-amber-500/10 text-amber-300",
  Accepted: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  Rejected: "border-rose-500/35 bg-rose-500/10 text-rose-300",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / (1024 * 1024)).toFixed(2)} MB`;
}

function formatInTimezone(iso: string, timezone: string): string {
  if (!iso) return "—";
  try {
    return (
      new Intl.DateTimeFormat("en-IN", {
        timeZone: timezone,
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(iso)) + ` (${timezone})`
    );
  } catch {
    return iso;
  }
}

async function readFileHeaderHex(file: File): Promise<string> {
  const slice = file.slice(0, 16);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function uploadFileDirectWithProgress(
  uploadUrl: string,
  file: File,
  onProgress: (percent: number) => void
): Promise<{ fileId: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.setRequestHeader(
      "Content-Type",
      file.type || ALLOWED_PPTX_MIME_TYPE
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(
          99,
          Math.round((event.loaded / event.total) * 100)
        );
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as { id?: string };
          if (!parsed.id) {
            reject(
              new Error("Storage did not return an uploaded file identifier.")
            );
            return;
          }
          onProgress(100);
          resolve({ fileId: parsed.id });
        } catch {
          reject(new Error("Invalid response received from storage provider."));
        }
      } else {
        reject(
          new Error(`Direct upload failed with HTTP status ${xhr.status}.`)
        );
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error during direct file upload."));
    };

    xhr.send(file);
  });
}

interface SubmissionPortalClientProps {
  initialRules: SubmissionRulesSummary;
  initialTeam: VerifiedTeamInfo | null;
  initialSubmission: StudentSubmissionMetadata | null;
}

export default function SubmissionPortalClient({
  initialRules,
  initialTeam,
  initialSubmission,
}: SubmissionPortalClientProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const leaderEmailInputRef = useRef<HTMLInputElement | null>(null);

  const [team, setTeam] = useState<VerifiedTeamInfo | null>(initialTeam);
  const [submission, setSubmission] = useState<StudentSubmissionMetadata | null>(
    initialSubmission
  );
  const [rules, setRules] = useState<SubmissionRulesSummary>(initialRules);

  // Team verification inputs
  const [leaderEmail, setLeaderEmail] = useState("");
  const [leaderRegisterNumber, setLeaderRegisterNumber] = useState("");
  const [showForgotTeamIdHelp, setShowForgotTeamIdHelp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Upload workflow state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedHeaderHex, setSelectedHeaderHex] = useState<string | null>(
    null
  );
  const [dragActive, setDragActive] = useState(false);
  const [confirmReady, setConfirmReady] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<
    string | null
  >(null);

  async function handleVerifyTeam(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setVerifying(true);
    setVerifyError(null);

    try {
      const response = await fetch("/api/submissions/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaderEmail,
          leaderRegisterNumber,
        }),
      });

      const body = (await response.json().catch(() => null)) as {
        error?: string;
        team?: VerifiedTeamInfo;
        submission?: StudentSubmissionMetadata | null;
        rules?: SubmissionRulesSummary;
      } | null;

      if (!response.ok || !body?.team) {
        setVerifyError(
          body?.error || "Unable to verify team details. Please try again."
        );
        return;
      }

      setTeam(body.team);
      setSubmission(body.submission ?? null);
      if (body.rules) setRules(body.rules);
      setUploadSuccessMessage(null);
    } catch {
      setVerifyError("Network error during team verification.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleSwitchTeam() {
    await fetch("/api/submissions/logout", { method: "POST" }).catch(
      () => undefined
    );
    setTeam(null);
    setSubmission(null);
    setVerifyError(null);
    setShowForgotTeamIdHelp(false);
    setSelectedFile(null);
    setSelectedHeaderHex(null);
    setConfirmReady(false);
    setFileError(null);
    setUploadSuccessMessage(null);
  }

  async function validateAndSelectFile(file: File | undefined | null) {
    setFileError(null);
    setUploadSuccessMessage(null);
    setConfirmReady(false);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pptx")) {
      setSelectedFile(null);
      setFileError(
        "Unsupported file extension. Only .pptx presentation files are allowed."
      );
      return;
    }

    if (file.type && file.type !== ALLOWED_PPTX_MIME_TYPE) {
      setSelectedFile(null);
      setFileError(
        "Unsupported file format. Please upload a valid PowerPoint (.pptx) file."
      );
      return;
    }

    if (file.size <= 0) {
      setSelectedFile(null);
      setFileError("Selected file is empty.");
      return;
    }

    if (file.size > rules.maxFileSizeBytes) {
      setSelectedFile(null);
      setFileError(
        `File size (${formatBytes(file.size)}) exceeds the ${rules.maxFileSizeMb} MB limit.`
      );
      return;
    }

    const headerHex = await readFileHeaderHex(file);
    if (!headerHex.startsWith("504b0304")) {
      setSelectedFile(null);
      setFileError(
        "Invalid file signature. The selected file is not a valid .pptx presentation."
      );
      return;
    }

    setSelectedFile(file);
    setSelectedHeaderHex(headerHex);
  }

  async function handleConfirmUpload() {
    if (!selectedFile || !selectedHeaderHex || !confirmReady) return;

    setUploading(true);
    setFileError(null);
    setUploadSuccessMessage(null);
    setUploadProgress(0);
    setUploadStage("Initializing secure upload session...");

    try {
      const sessionRes = await fetch("/api/submissions/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: selectedFile.name,
          mimeType: selectedFile.type || ALLOWED_PPTX_MIME_TYPE,
          fileSizeBytes: selectedFile.size,
          headerHex: selectedHeaderHex,
        }),
      });

      const sessionBody = (await sessionRes.json().catch(() => null)) as {
        uploadUrl?: string;
        error?: string;
      } | null;

      if (!sessionRes.ok || !sessionBody?.uploadUrl) {
        setFileError(
          sessionBody?.error || "Unable to create secure upload session."
        );
        return;
      }

      setUploadStage("Uploading presentation to private storage...");
      const { fileId } = await uploadFileDirectWithProgress(
        sessionBody.uploadUrl,
        selectedFile,
        (pct) => setUploadProgress(pct)
      );

      setUploadStage("Verifying file integrity & recording submission...");
      const completeRes = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storageFileId: fileId,
          originalFilename: selectedFile.name,
        }),
      });

      const completeBody = (await completeRes.json().catch(() => null)) as {
        submission?: StudentSubmissionMetadata;
        error?: string;
      } | null;

      if (!completeRes.ok || !completeBody?.submission) {
        setFileError(
          completeBody?.error || "Unable to finalize presentation submission."
        );
        return;
      }

      setSubmission(completeBody.submission);
      setSelectedFile(null);
      setSelectedHeaderHex(null);
      setConfirmReady(false);
      setUploadSuccessMessage(
        `Presentation uploaded successfully (Submission ID: ${completeBody.submission.submissionId}, Version ${completeBody.submission.version}).`
      );
    } catch (err) {
      setFileError(
        err instanceof Error
          ? err.message
          : "Upload failed due to a network or storage error."
      );
    } finally {
      setUploading(false);
      setUploadStage(null);
    }
  }

  const canUpload =
    rules.isOpen && (!submission || rules.allowResubmission);

  return (
    <div className="space-y-8">
      {/* Submission Rules & Deadline Status Bar */}
      <div className="grid gap-4 rounded-xl border border-slate-800 bg-[#0b1120]/90 p-5 sm:grid-cols-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Submission Deadline
          </p>
          <p className="mt-1 text-sm font-semibold text-white">
            {rules.deadlineFormatted ?? "Not announced / closed"}
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Portal Status
          </p>
          <p className="mt-1">
            {rules.isOpen ? (
              <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Open for Submissions
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded border border-rose-500/35 bg-rose-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-300">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Submissions Closed
              </span>
            )}
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Accepted Format &amp; Limit
          </p>
          <p className="mt-1 text-sm text-slate-200">
            .PPTX only • Max {rules.maxFileSizeMb} MB • Max 10 Slides
          </p>
        </div>
      </div>

      {!team ? (
        /* Step 1: Simplified Team Verification */
        <form
          onSubmit={handleVerifyTeam}
          className="rounded-xl border border-slate-800 bg-[#0b1120]/95 p-6 shadow-xl sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-sky-400">
                  Step 1 — Verify Registered Team
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  PPT Submission Portal
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Enter the email address and register number provided during
                  team registration.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !showForgotTeamIdHelp;
                setShowForgotTeamIdHelp(next);
                if (next) {
                  leaderEmailInputRef.current?.focus();
                }
              }}
              aria-expanded={showForgotTeamIdHelp}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:border-sky-500/50 hover:bg-slate-900"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Forgot Team ID?</span>
            </button>
          </div>

          {showForgotTeamIdHelp && (
            <div
              role="note"
              className="mt-5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs leading-relaxed text-sky-100"
            >
              <p className="font-semibold text-sky-200">
                No Team Registration ID needed
              </p>
              <p className="mt-1 text-sky-100/90">
                You do not need your Team Registration ID to access submissions
                or recover your team details. Simply verify below using the
                registered Team Leader Email and Team Leader Register Number
                — we will automatically look up your team and display your Team
                Registration ID on the next screen.
              </p>
            </div>
          )}

          {verifyError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{verifyError}</span>
            </div>
          )}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="verify-leader-email"
                className="block text-sm font-medium text-slate-200"
              >
                Team Leader Email
              </label>
              <input
                ref={leaderEmailInputRef}
                id="verify-leader-email"
                type="email"
                required
                value={leaderEmail}
                onChange={(e) => setLeaderEmail(e.target.value)}
                placeholder="leader@college.edu"
                className="w-full rounded-lg border border-slate-700/90 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="verify-leader-regno"
                className="block text-sm font-medium text-slate-200"
              >
                Team Leader Register Number
              </label>
              <input
                id="verify-leader-regno"
                type="text"
                required
                value={leaderRegisterNumber}
                onChange={(e) => setLeaderRegisterNumber(e.target.value)}
                placeholder="e.g., 722823104001"
                className="w-full rounded-lg border border-slate-700/90 bg-[#060913] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-5">
            <p className="text-xs text-slate-400">
              Haven&apos;t registered your team yet?{" "}
              <Link href="/register" className="text-sky-400 hover:underline">
                Register here
              </Link>
              .
            </p>
            <button
              type="submit"
              disabled={verifying}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Team...</span>
                </>
              ) : (
                <span>Verify Team &amp; Continue</span>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* Verified Team Workspace */
        <div className="space-y-6">
          {/* Verified Team Summary */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#0b1120] p-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                  Verified Team
                </span>
                <span className="rounded border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-sky-300">
                  Team Registration ID: {team.teamId}
                </span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-white">
                {team.teamName}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Project: <strong className="text-white">{team.projectTitle}</strong>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Submission Status:{" "}
                <strong className="text-slate-200">
                  {submission
                    ? `${submission.reviewStatus} (Version ${submission.version})`
                    : "Not submitted yet"}
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleSwitchTeam}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-900 sm:self-auto"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Switch Team</span>
            </button>
          </div>

          {/* Current Submission Metadata */}
          {submission && (
            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <FileCheck2
                    className="h-5 w-5 text-sky-400"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-base font-semibold text-white">
                    Active Presentation Submission (Version {submission.version})
                  </h3>
                </div>
                <span
                  className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    REVIEW_BADGE_STYLES[submission.reviewStatus] ??
                    REVIEW_BADGE_STYLES.Submitted
                  }`}
                >
                  {submission.reviewStatus}
                </span>
              </div>

              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Submission ID
                  </dt>
                  <dd className="mt-1 font-mono text-sky-300">
                    {submission.submissionId}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Uploaded Filename
                  </dt>
                  <dd className="mt-1 break-all font-medium text-white">
                    {submission.originalFilename}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    File Size
                  </dt>
                  <dd className="mt-1 font-mono text-slate-200">
                    {formatBytes(submission.fileSizeBytes)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Last Updated
                  </dt>
                  <dd className="mt-1 text-xs text-slate-200">
                    {formatInTimezone(submission.lastUpdated, rules.timezone)}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {uploadSuccessMessage && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <span>{uploadSuccessMessage}</span>
            </div>
          )}

          {/* Upload Area */}
          <div className="rounded-xl border border-slate-800 bg-[#0b1120]/95 p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-white">
              {submission
                ? "Replace Presentation (.pptx)"
                : "Upload Final Presentation (.pptx)"}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Prepare your deck using the official Cloudathon 2027 PPT template
              (maximum 10 slides). Files are stored privately and accessible only
              to the evaluation committee.
            </p>

            {!canUpload ? (
              <div className="mt-5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-200">
                {!rules.isOpen
                  ? "The PPT submission deadline has passed. New uploads are disabled."
                  : "Resubmission is disabled once a presentation has been submitted."}
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {fileError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{fileError}</span>
                  </div>
                )}

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    validateAndSelectFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                    dragActive
                      ? "border-sky-400 bg-sky-500/10"
                      : "border-slate-700 bg-[#060913]/80 hover:border-slate-600"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
                    <UploadCloud className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-white">
                    Drag and drop your <code className="text-sky-300">.pptx</code>{" "}
                    file here
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Maximum size: {rules.maxFileSizeMb} MB • Only .pptx accepted
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                    onChange={(e) =>
                      validateAndSelectFile(e.target.files?.[0])
                    }
                    className="sr-only"
                    aria-label="Browse PPTX file"
                  />

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white disabled:opacity-50"
                  >
                    Browse Files
                  </button>
                </div>

                {selectedFile && (
                  <div className="space-y-4 rounded-xl border border-slate-800 bg-[#060913] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs uppercase tracking-wider text-sky-400">
                          Selected File Ready for Upload
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          Size: {formatBytes(selectedFile.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => {
                          setSelectedFile(null);
                          setSelectedHeaderHex(null);
                          setConfirmReady(false);
                        }}
                        className="text-xs text-slate-400 hover:text-rose-300 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>

                    <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-300">
                      <input
                        type="checkbox"
                        checked={confirmReady}
                        disabled={uploading}
                        onChange={(e) => setConfirmReady(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-sky-500"
                      />
                      <span>
                        {submission
                          ? "I confirm this file replaces our previous active presentation (previous version will be preserved in history) and follows the maximum 10-slide guideline."
                          : "I confirm this is our team's official Cloudathon 2027 presentation and adheres to the maximum 10-slide guideline."}
                      </span>
                    </label>

                    {uploading && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-300">
                          <span>{uploadStage ?? "Uploading..."}</span>
                          <span className="font-mono">{uploadProgress}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-500 transition-all duration-200"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!confirmReady || uploading}
                        onClick={handleConfirmUpload}
                        className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="h-4 w-4" />
                            <span>Confirm &amp; Submit PPT</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                  <span>
                    Need the official deck format?{" "}
                    <Link
                      href="/guidelines#official-presentation-template"
                      className="text-sky-400 hover:underline"
                    >
                      Download Official PPT Template
                    </Link>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
