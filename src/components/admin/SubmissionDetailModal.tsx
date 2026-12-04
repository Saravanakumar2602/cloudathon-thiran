"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  History,
  Loader2,
  X,
} from "lucide-react";
import {
  PPT_REVIEW_STATUS_OPTIONS,
  type AdminSubmissionRecord,
  type PptReviewStatus,
} from "@/types/submission";

const REVIEW_BADGE_STYLES: Record<string, string> = {
  submitted: "border-sky-500/35 bg-sky-500/10 text-sky-300",
  "under review": "border-amber-500/35 bg-amber-500/10 text-amber-300",
  accepted: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  rejected: "border-rose-500/35 bg-rose-500/10 text-rose-300",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / (1024 * 1024)).toFixed(2)} MB`;
}

interface SubmissionDetailModalProps {
  submission: AdminSubmissionRecord;
  timezone: string;
  onClose: () => void;
  onUpdated: (
    submissionId: string,
    reviewStatus: PptReviewStatus,
    adminRemarks: string,
    lastUpdated: string
  ) => void;
}

export default function SubmissionDetailModal({
  submission,
  timezone,
  onClose,
  onUpdated,
}: SubmissionDetailModalProps) {
  const initialStatus = PPT_REVIEW_STATUS_OPTIONS.includes(
    submission.reviewStatus
  )
    ? submission.reviewStatus
    : "Submitted";

  const [reviewStatus, setReviewStatus] =
    useState<PptReviewStatus>(initialStatus);
  const [adminRemarks, setAdminRemarks] = useState(
    submission.adminRemarks ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function formatTime(iso: string) {
    if (!iso) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: timezone,
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  async function handleSaveReview() {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const response = await fetch(
        `/api/admin/submissions/${encodeURIComponent(
          submission.submissionId
        )}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reviewStatus, adminRemarks }),
        }
      );

      const body = (await response.json().catch(() => null)) as {
        error?: string;
        reviewStatus?: PptReviewStatus;
        adminRemarks?: string;
        lastUpdated?: string;
      } | null;

      if (!response.ok || !body?.reviewStatus) {
        setSaveError(body?.error || "Failed to update submission review.");
        return;
      }

      onUpdated(
        submission.submissionId,
        body.reviewStatus,
        body.adminRemarks ?? "",
        body.lastUpdated ?? new Date().toISOString()
      );
      setSaveSuccess(`Saved review status "${body.reviewStatus}".`);
    } catch {
      setSaveError("Network error while updating review status.");
    } finally {
      setSaving(false);
    }
  }

  const badgeStyle =
    REVIEW_BADGE_STYLES[submission.reviewStatus.toLowerCase()] ??
    REVIEW_BADGE_STYLES.submitted;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-slate-700 bg-[#0b1120] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-800 bg-[#070b17] px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-sky-400">
                {submission.submissionId}
              </span>
              <span className="font-mono text-xs text-slate-400">
                Team {submission.teamId}
              </span>
              <span
                className={`inline-flex rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeStyle}`}
              >
                {submission.reviewStatus}
              </span>
            </div>
            <h2
              id="submission-detail-title"
              className="mt-1 font-display text-xl font-bold text-white"
            >
              {submission.teamName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Active File & Secure Download */}
          <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#060913]/90 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-sky-400">
                Active Presentation (Version {submission.version})
              </p>
              <p className="text-sm font-semibold text-white">
                {submission.originalFilename}
              </p>
              <p className="text-xs text-slate-400">
                {formatBytes(submission.fileSizeBytes)} • Updated{" "}
                {formatTime(submission.lastUpdated)}
              </p>
            </div>

            <a
              href={`/api/admin/submissions/${encodeURIComponent(
                submission.submissionId
              )}/download`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PPT (.pptx)</span>
            </a>
          </section>

          {/* Review Status & Remarks */}
          <section className="space-y-4 rounded-xl border border-slate-800 bg-[#060913]/85 p-5">
            <h3 className="font-display text-sm font-semibold text-white">
              PPT Review Status &amp; Remarks
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="submission-review-status"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
                >
                  Review Status
                </label>
                <select
                  id="submission-review-status"
                  value={reviewStatus}
                  onChange={(e) =>
                    setReviewStatus(e.target.value as PptReviewStatus)
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  {PPT_REVIEW_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="submission-admin-remarks"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
                >
                  Internal Remarks (Optional)
                </label>
                <textarea
                  id="submission-admin-remarks"
                  rows={3}
                  maxLength={500}
                  value={adminRemarks}
                  onChange={(e) => setAdminRemarks(e.target.value)}
                  placeholder="Optional internal evaluation notes..."
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            {saveError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{saveError}</span>
              </div>
            )}

            {saveSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{saveSuccess}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveReview}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving Review...</span>
                  </>
                ) : (
                  <span>Save Review Status</span>
                )}
              </button>
            </div>
          </section>

          {/* Submission Version History */}
          <section className="rounded-xl border border-slate-800 bg-[#060913]/75 p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h3 className="font-display text-sm font-semibold text-white">
                Submission History ({submission.history.length})
              </h3>
            </div>

            {submission.history.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                No version history recorded.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-4 font-mono uppercase">Ver</th>
                      <th className="py-2 pr-4 font-mono uppercase">Filename</th>
                      <th className="py-2 pr-4 font-mono uppercase">Size</th>
                      <th className="py-2 pr-4 font-mono uppercase">
                        Submitted
                      </th>
                      <th className="py-2 pr-4 font-mono uppercase">
                        Replaced
                      </th>
                      <th className="py-2 text-right font-mono uppercase">
                        Download
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {submission.history.map((item) => (
                      <tr key={item.historyId}>
                        <td className="py-2.5 pr-4 font-mono text-sky-300">
                          v{item.version}
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-white">
                          {item.originalFilename}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-slate-300">
                          {formatBytes(item.fileSizeBytes)}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-300">
                          {formatTime(item.submittedAt)}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-400">
                          {item.replacedAt ? formatTime(item.replacedAt) : "Active"}
                        </td>
                        <td className="py-2.5 text-right">
                          <a
                            href={`/api/admin/submissions/${encodeURIComponent(
                              submission.submissionId
                            )}/download?version=${item.version}`}
                            className="inline-flex items-center gap-1 font-medium text-sky-400 hover:underline"
                          >
                            <Download className="h-3 w-3" aria-hidden="true" />
                            <span>v{item.version}</span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
