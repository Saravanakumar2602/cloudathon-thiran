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
  submitted: "border-sky-500/35 bg-sky-500/10 text-sky-300",
  "under review": "border-amber-500/35 bg-amber-500/10 text-amber-300",
  accepted: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  rejected: "border-rose-500/35 bg-rose-500/10 text-rose-300",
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
      accent: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    },
    {
      label: "Total PPT Submissions",
      value: kpis.totalPptSubmissions,
      icon: FileText,
      accent: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    },
    {
      label: "Pending Submissions",
      value: kpis.pendingSubmissions,
      icon: Clock,
      accent: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    },
    {
      label: "Submitted Teams",
      value: kpis.submittedTeams,
      icon: CheckCircle2,
      accent: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    },
    {
      label: "Rejected Submissions",
      value: kpis.rejectedSubmissions,
      icon: XCircle,
      accent: "border-rose-500/30 bg-rose-500/10 text-rose-300",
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
              className="rounded-xl border border-slate-800/90 bg-[#0b1120] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {card.label}
                </p>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.accent}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Submission Deadline Control */}
      <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CalendarClock
                className="h-4 w-4 text-sky-400"
                aria-hidden="true"
              />
              <h2 className="font-display text-base font-bold text-white">
                PPT Submission Deadline
              </h2>
              {rules && (
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    rules.isOpen
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {rules.isOpen ? "Portal Open" : "Portal Closed"}
                </span>
              )}
              {rules?.deadlineSource === "admin" && (
                <span className="rounded border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                  Admin Override
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Current effective deadline:{" "}
              <strong className="text-slate-200">
                {rules?.deadlineFormatted ?? "Not configured / closed"}
              </strong>
              . Changes take effect immediately on{" "}
              <code className="text-sky-300">/submit</code> and submission APIs.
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
                className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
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
                className="mt-1 rounded-lg border border-slate-700/90 bg-[#060913] px-3 py-2 font-mono text-xs text-white focus:border-sky-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={savingDeadline || !deadlineInput}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-60"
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
            className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span>{deadlineError}</span>
          </div>
        )}

        {deadlineMessage && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>{deadlineMessage}</span>
          </div>
        )}
      </div>

      {/* Search & Filter */}
      <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#0b1120] p-4 md:grid-cols-12">
        <div className="relative md:col-span-7">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Team ID, team name, project title, filename..."
            aria-label="Search PPT submissions"
            className="w-full rounded-lg border border-slate-700/90 bg-[#060913] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter submissions by review status"
            className="w-full rounded-lg border border-slate-700/90 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 disabled:opacity-60"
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
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Submissions Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1120]">
        <div className="border-b border-slate-800/80 px-5 py-3.5 text-xs text-slate-400">
          Showing{" "}
          <strong className="text-white">{filteredSubmissions.length}</strong> of{" "}
          <strong className="text-white">{submissions.length}</strong> PPT
          submissions
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-sky-400" />
            <span>Loading PPT submissions from Google Sheets...</span>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-400">
            No PPT submissions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-[#070b17] font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Team ID</th>
                  <th className="px-4 py-3">Team Name</th>
                  <th className="px-4 py-3">Project Title</th>
                  <th className="px-4 py-3">Submission Filename</th>
                  <th className="px-4 py-3">Submission Time</th>
                  <th className="px-4 py-3">Submission Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredSubmissions.map((sub) => {
                  const badgeStyle =
                    REVIEW_BADGE_STYLES[sub.reviewStatus.toLowerCase()] ??
                    REVIEW_BADGE_STYLES.submitted;

                  return (
                    <tr
                      key={sub.submissionId}
                      className="transition-colors hover:bg-slate-900/50"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-sky-300">
                        {sub.teamId}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-white">
                        {sub.teamName}
                      </td>
                      <td className="max-w-xs truncate px-4 py-3.5 text-xs text-slate-300">
                        {sub.projectTitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[200px] truncate text-xs font-medium text-slate-200">
                          {sub.originalFilename}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">
                          v{sub.version}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-300">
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
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/20"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedSubmissionId(sub.submissionId)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white"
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
