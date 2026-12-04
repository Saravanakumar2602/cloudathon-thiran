"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import {
  REGISTRATION_STATUS_OPTIONS,
  type AdminTeamRecord,
  type RegistrationStatus,
} from "@/types/admin";

interface TeamDetailModalProps {
  team: AdminTeamRecord;
  onClose: () => void;
  onStatusUpdated: (registrationId: string, status: RegistrationStatus) => void;
}

export default function TeamDetailModal({
  team,
  onClose,
  onStatusUpdated,
}: TeamDetailModalProps) {
  const initialStatus = REGISTRATION_STATUS_OPTIONS.includes(
    team.status as RegistrationStatus
  )
    ? (team.status as RegistrationStatus)
    : "Registered";

  const [selectedStatus, setSelectedStatus] =
    useState<RegistrationStatus>(initialStatus);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSaveStatus() {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const response = await fetch(
        `/api/admin/registrations/${encodeURIComponent(
          team.registrationId
        )}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: selectedStatus }),
        }
      );

      const body = (await response.json().catch(() => null)) as {
        error?: string;
        status?: RegistrationStatus;
      } | null;

      if (!response.ok || !body?.status) {
        setSaveError(body?.error || "Failed to update registration status.");
        return;
      }

      onStatusUpdated(team.registrationId, body.status);
      setSaveSuccess(`Status updated to "${body.status}" in Google Sheets.`);
    } catch {
      setSaveError("Network error while updating status.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-canvas-soft px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-royal">
                {team.registrationId}
              </span>
              <StatusBadge status={team.status} />
            </div>
            <h2
              id="team-detail-title"
              className="mt-1 font-display text-xl font-bold text-ink"
            >
              {team.teamName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close team details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-ink-body hover:border-slate-400 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Status Update Controls */}
          <section className="rounded-xl border border-slate-200 bg-canvas-soft p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1 space-y-1.5">
                <label
                  htmlFor="modal-status-select"
                  className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                >
                  Update Registration Status
                </label>
                <select
                  id="modal-status-select"
                  value={selectedStatus}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value as RegistrationStatus)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal sm:max-w-xs"
                >
                  {REGISTRATION_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSaveStatus}
                disabled={saving || selectedStatus === team.status}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-royal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-royal-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Status</span>
                )}
              </button>
            </div>

            {saveError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{saveError}</span>
              </div>
            )}

            {saveSuccess && (
              <div
                role="status"
                className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>{saveSuccess}</span>
              </div>
            )}
          </section>

          {/* Project & PPT Details */}
          <section className="rounded-xl border border-slate-200 bg-canvas-soft p-5">
            <h3 className="font-display text-sm font-semibold text-ink">
              Project Information
            </h3>
            <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Project Title
                </dt>
                <dd className="mt-1 font-medium text-ink">
                  {team.projectTitle}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Project Domain
                </dt>
                <dd className="mt-1 font-medium text-royal">{team.projectDomain}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Registered At
                </dt>
                <dd className="mt-1 font-mono text-xs text-ink-body">
                  {team.registeredAt || "—"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  PPT Submission Link
                </dt>
                <dd className="mt-1">
                  {team.pptUrl ? (
                    <a
                      href={team.pptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-royal hover:underline"
                    >
                      <span>Open Submitted PPT</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-xs text-ink-muted">
                      Not submitted yet
                    </span>
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Problem Statement
                </dt>
                <dd className="mt-1 whitespace-pre-line text-ink-body">
                  {team.problemStatement}
                </dd>
              </div>
            </dl>
          </section>

          {/* Leader Information */}
          <section className="rounded-xl border border-slate-200 bg-canvas-soft p-5">
            <h3 className="font-display text-sm font-semibold text-ink">
              Team Leader
            </h3>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Name
                </dt>
                <dd className="mt-1 font-medium text-ink">
                  {team.leaderName}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Register Number
                </dt>
                <dd className="mt-1 font-mono text-ink-body">
                  {team.registerNumber}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Phone
                </dt>
                <dd className="mt-1 font-mono text-ink-body">
                  {team.leaderPhone}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Email
                </dt>
                <dd className="mt-1 break-all text-ink-body">
                  {team.leaderEmail}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  College
                </dt>
                <dd className="mt-1 text-ink-body">{team.college}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Department &amp; Year
                </dt>
                <dd className="mt-1 text-ink-body">
                  {team.department} • {team.year}
                </dd>
              </div>
            </dl>
          </section>

          {/* All Team Members */}
          <section className="rounded-xl border border-slate-200 bg-canvas-soft p-5">
            <h3 className="font-display text-sm font-semibold text-ink">
              All Participants ({team.members.length || team.teamSize})
            </h3>
            {team.members.length === 0 ? (
              <p className="mt-2 text-xs text-ink-muted">
                No participant rows found in the TeamMembers tab for this team.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-ink-muted">
                      <th className="py-2 pr-4 font-mono uppercase">Name</th>
                      <th className="py-2 pr-4 font-mono uppercase">
                        Register No
                      </th>
                      <th className="py-2 pr-4 font-mono uppercase">Dept</th>
                      <th className="py-2 pr-4 font-mono uppercase">Year</th>
                      <th className="py-2 font-mono uppercase">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {team.members.map((member, idx) => (
                      <tr key={`${member.registerNumber}-${idx}`}>
                        <td className="py-2.5 pr-4 font-medium text-ink">
                          {member.memberName}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-ink-body">
                          {member.registerNumber}
                        </td>
                        <td className="py-2.5 pr-4 text-ink-body">
                          {member.department}
                        </td>
                        <td className="py-2.5 pr-4 text-ink-body">
                          {member.yearOfStudy}
                        </td>
                        <td className="py-2.5 break-all text-ink-body">
                          {member.email}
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
