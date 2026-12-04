"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Layers,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  XCircle,
} from "lucide-react";
import SubmissionDetailModal from "@/components/admin/SubmissionDetailModal";
import {
  PPT_REVIEW_STATUS_OPTIONS,
  type AdminSubmissionKpis,
  type AdminSubmissionRecord,
  type AdminSubmissionsResponse,
  type PptReviewStatus,
  type SubmissionRulesSummary,
} from "@/types/submission";

const EMPTY_SUBMISSION_KPIS: AdminSubmissionKpis = {
  totalRegisteredTeams: 0,
  totalPptSubmissions: 0,
  pendingSubmissions: 0,
  submittedTeams: 0,
  rejectedSubmissions: 0,
};

const REVIEW_BADGE_STYLES: Record<string, string> = {
  submitted: "border-blue-200 bg-blue-50 text-blue-800",
  "under review": "border-amber-200 bg-amber-50 text-amber-800",
  accepted: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

function formatIsoToLocalInput(
  deadlineIso: string | null,
  timezone: string
): string {
  if (!deadlineIso) return "";
  const date = new Date(deadlineIso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value ?? "";
    const hour = get("hour") === "24" ? "00" : get("hour");
    return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
  } catch {
    return "";
  }
}

export default function AdminSubmissionsPanel() {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<AdminSubmissionRecord[]>([]);
  const [kpis, setKpis] = useState<AdminSubmissionKpis>(EMPTY_SUBMISSION_KPIS);
  const [rules, setRules] = useState<SubmissionRulesSummary | null>(null);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [deadlineInput, setDeadlineInput] = useState("");
  const [savingDeadline, setSavingDeadline] = useState(false);
  const [deadlineMessage, setDeadlineMessage] = useState<string | null>(null);
  const [deadlineError, setDeadlineError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null);

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/submissions", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const body = (await response.json().catch(() => null)) as
        | (AdminSubmissionsResponse & { error?: string })
        | { error?: string }
        | null;

      if (!response.ok || !body || !("submissions" in body)) {
        setError(body?.error || "Failed to load PPT submissions.");
        return;
      }

      setSubmissions(body.submissions);
      setKpis(body.kpis);
      if (body.rules) {
        setRules(body.rules);
        const tz = body.rules.timezone || "Asia/Kolkata";
        setTimezone(tz);
        setDeadlineInput(formatIsoToLocalInput(body.rules.deadlineIso, tz));
      }
    } catch {
      setError("Network error while fetching PPT submissions.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((item) => {
      if (
        statusFilter !== "all" &&
        item.reviewStatus.trim().toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          item.submissionId,
          item.teamId,
          item.teamName,
          item.projectTitle,
          item.originalFilename,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [submissions, searchQuery, statusFilter]);

  const selectedSubmission = useMemo(
    () =>
      submissions.find((s) => s.submissionId === selectedSubmissionId) ?? null,
    [submissions, selectedSubmissionId]
  );

  async function handleUpdateDeadline(resetToDefault: boolean) {
    setSavingDeadline(true);
    setDeadlineError(null);
    setDeadlineMessage(null);

    try {
      const response = await fetch("/api/admin/submissions/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          resetToDefault
            ? { resetToDefault: true }
            : { deadlineLocal: deadlineInput }
        ),
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const body = (await response.json().catch(() => null)) as {
        rules?: SubmissionRulesSummary;
        error?: string;
      } | null;

      if (!response.ok || !body?.rules) {
        setDeadlineError(
          body?.error || "Unable to update submission deadline."
        );
        return;
      }

      setRules(body.rules);
      const tz = body.rules.timezone || timezone;
      setTimezone(tz);
      setDeadlineInput(formatIsoToLocalInput(body.rules.deadlineIso, tz));
      setDeadlineMessage(
        resetToDefault
          ? "Submission deadline reset to the environment default."
          : `Submission deadline updated to ${body.rules.deadlineFormatted ?? "closed"}.`
      );
    } catch {
      setDeadlineError("Network error while saving submission deadline.");
    } finally {
      setSavingDeadline(false);
    }
  }

  function handleSubmissionUpdated(
    submissionId: string,
    reviewStatus: PptReviewStatus,
    adminRemarks: string,
    lastUpdated: string
  ) {
    setSubmissions((prev) => {
      const next = prev.map((item) =>
        item.submissionId === submissionId
          ? { ...item, reviewStatus, adminRemarks, lastUpdated }
          : item
      );
      const rejectedCount = next.filter(
        (s) => s.reviewStatus.toLowerCase() === "rejected"
      ).length;
      setKpis((old) => ({ ...old, rejectedSubmissions: rejectedCount }));
      return next;
    });
  }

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

  const kpiCards = [
    {
      label: "Total Registered Teams",
      value: kpis.totalRegisteredTeams,
      icon: Layers,
      accent: "border-blue-200 bg-blue-50 text-royal",
    },
    {
      label: "Total PPT Submissions",
      value: kpis.totalPptSubmissions,
      icon: FileText,
      accent: "border-rose-200 bg-rose-50 text-crimson",
    },
    {
      label: "Pending Submissions",
      value: kpis.pendingSubmissions,
      icon: Clock,
      accent: "border-amber-200 bg-amber-50 text-amber-700",
    },
    {
      label: "Submitted Teams",
      value: kpis.submittedTeams,
      icon: CheckCircle2,
      accent: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    {
      label: "Rejected Submissions",
      value: kpis.rejectedSubmissions,
      icon: XCircle,
      accent: "border-rose-200 bg-rose-50 text-rose-700",
    },
  ] as const;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {card.label}
                </p>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.accent}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-ink">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Submission Deadline Control */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CalendarClock
                className="h-4 w-4 text-royal"
                aria-hidden="true"
              />
              <h2 className="font-display text-base font-bold text-ink">
                PPT Submission Deadline
              </h2>
              {rules && (
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    rules.isOpen
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {rules.isOpen ? "Portal Open" : "Portal Closed"}
                </span>
              )}
              {rules?.deadlineSource === "admin" && (
                <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-royal">
                  Admin Override
                </span>
              )}
            </div>
            <p className="text-xs text-ink-muted">
              Current effective deadline:{" "}
              <strong className="text-ink">
                {rules?.deadlineFormatted ?? "Not configured / closed"}
              </strong>
              . Changes take effect immediately on{" "}
              <code className="font-semibold text-royal">/submit</code> and submission APIs.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleUpdateDeadline(false);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <div>
              <label
                htmlFor="admin-submission-deadline"
                className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted"
              >
                Deadline ({timezone})
              </label>
              <input
                id="admin-submission-deadline"
                type="datetime-local"
                required
                value={deadlineInput}
                onChange={(e) => setDeadlineInput(e.target.value)}
                disabled={savingDeadline}
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-ink focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={savingDeadline || !deadlineInput}
              className="inline-flex items-center gap-1.5 rounded-lg bg-royal px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-royal-hover disabled:opacity-60"
            >
              {savingDeadline ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Save Deadline</span>
            </button>

            {rules?.deadlineSource === "admin" && (
              <button
                type="button"
                disabled={savingDeadline}
                onClick={() => void handleUpdateDeadline(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-ink-body transition-colors hover:border-slate-400 hover:bg-canvas-soft hover:text-ink disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset to Default</span>
              </button>
            )}
          </form>
        </div>

        {deadlineError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
            <span>{deadlineError}</span>
          </div>
        )}

        {deadlineMessage && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
            <span>{deadlineMessage}</span>
          </div>
        )}
      </div>

      {/* Search & Filter */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative md:col-span-7">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Team ID, team name, project title, filename..."
            aria-label="Search PPT submissions"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder-slate-400 focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter submissions by review status"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
          >
            <option value="all">All Review Statuses</option>
            {PPT_REVIEW_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={fetchSubmissions}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-ink shadow-sm transition-colors hover:border-slate-400 hover:bg-canvas-soft disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Submissions Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5 text-xs text-ink-muted">
          Showing{" "}
          <strong className="text-ink">{filteredSubmissions.length}</strong> of{" "}
          <strong className="text-ink">{submissions.length}</strong> PPT
          submissions
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-ink-body">
            <Loader2 className="h-5 w-5 animate-spin text-royal" />
            <span>Loading PPT submissions from Google Sheets...</span>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="py-14 text-center text-sm text-ink-muted">
            No PPT submissions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-canvas-soft font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Team ID</th>
                  <th className="px-4 py-3">Team Name</th>
                  <th className="px-4 py-3">Project Title</th>
                  <th className="px-4 py-3">Submission Filename</th>
                  <th className="px-4 py-3">Submission Time</th>
                  <th className="px-4 py-3">Submission Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSubmissions.map((sub) => {
                  const badgeStyle =
                    REVIEW_BADGE_STYLES[sub.reviewStatus.toLowerCase()] ??
                    REVIEW_BADGE_STYLES.submitted;

                  return (
                    <tr
                      key={sub.submissionId}
                      className="transition-colors hover:bg-canvas-soft"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-royal">
                        {sub.teamId}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {sub.teamName}
                      </td>
                      <td className="max-w-xs truncate px-4 py-3.5 text-xs text-ink-body">
                        {sub.projectTitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[200px] truncate text-xs font-medium text-ink">
                          {sub.originalFilename}
                        </p>
                        <p className="font-mono text-[10px] text-ink-muted">
                          v{sub.version}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-body">
                        {formatTime(sub.lastUpdated || sub.submittedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeStyle}`}
                        >
                          {sub.reviewStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={`/api/admin/submissions/${encodeURIComponent(
                              sub.submissionId
                            )}/download`}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-royal transition-colors hover:bg-royal hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedSubmissionId(sub.submissionId)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-royal hover:bg-royal-soft hover:text-royal"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Details</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedSubmission && (
        <SubmissionDetailModal
          submission={selectedSubmission}
          timezone={timezone}
          onClose={() => setSelectedSubmissionId(null)}
          onUpdated={handleSubmissionUpdated}
        />
      )}
    </div>
  );
}
