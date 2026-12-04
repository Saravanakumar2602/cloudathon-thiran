"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
} from "lucide-react";
import AdminKpiCards from "@/components/admin/AdminKpiCards";
import AdminSubmissionsPanel from "@/components/admin/AdminSubmissionsPanel";
import StatusBadge from "@/components/admin/StatusBadge";
import TeamDetailModal from "@/components/admin/TeamDetailModal";
import { PROJECT_DOMAINS } from "@/data/event";
import {
  REGISTRATION_STATUS_OPTIONS,
  type AdminKpiSummary,
  type AdminRegistrationsResponse,
  type AdminTeamRecord,
  type RegistrationStatus,
} from "@/types/admin";

interface AdminDashboardClientProps {
  adminUsername: string;
}

const EMPTY_KPIS: AdminKpiSummary = {
  totalTeams: 0,
  totalParticipants: 0,
  shortlistedTeams: 0,
  pendingReviewTeams: 0,
  rejectedTeams: 0,
  registeredTeams: 0,
};

function computeKpis(teams: AdminTeamRecord[]): AdminKpiSummary {
  const summary: AdminKpiSummary = {
    totalTeams: teams.length,
    totalParticipants: teams.reduce(
      (sum, t) => sum + (t.members.length > 0 ? t.members.length : t.teamSize),
      0
    ),
    shortlistedTeams: 0,
    pendingReviewTeams: 0,
    rejectedTeams: 0,
    registeredTeams: 0,
  };

  for (const team of teams) {
    const norm = team.status.trim().toLowerCase();
    if (norm === "shortlisted") summary.shortlistedTeams += 1;
    else if (norm === "pending review") summary.pendingReviewTeams += 1;
    else if (norm === "rejected") summary.rejectedTeams += 1;
    else if (norm === "registered") summary.registeredTeams += 1;
  }

  return summary;
}

export default function AdminDashboardClient({
  adminUsername,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [teams, setTeams] = useState<AdminTeamRecord[]>([]);
  const [kpis, setKpis] = useState<AdminKpiSummary>(EMPTY_KPIS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [domainFilter, setDomainFilter] = useState("all");
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"registrations" | "submissions">(
    "registrations"
  );

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/registrations", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const body = (await response.json().catch(() => null)) as
        | (AdminRegistrationsResponse & { error?: string })
        | { error?: string }
        | null;

      if (!response.ok || !body || !("teams" in body)) {
        setError(body?.error || "Failed to load registrations.");
        return;
      }

      setTeams(body.teams);
      setKpis(body.kpis);
    } catch {
      setError("Network error while fetching registrations.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teams.filter((team) => {
      if (
        statusFilter !== "all" &&
        team.status.trim().toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        domainFilter !== "all" &&
        team.projectDomain.trim().toLowerCase() !== domainFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          team.registrationId,
          team.teamName,
          team.projectTitle,
          team.projectDomain,
          team.leaderName,
          team.leaderEmail,
          team.registerNumber,
          team.college,
          ...team.members.flatMap((m) => [
            m.memberName,
            m.registerNumber,
            m.email,
          ]),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [teams, searchQuery, statusFilter, domainFilter]);

  const selectedTeam = useMemo(
    () => teams.find((t) => t.registrationId === selectedTeamId) ?? null,
    [teams, selectedTeamId]
  );

  function handleStatusUpdated(
    registrationId: string,
    newStatus: RegistrationStatus
  ) {
    setTeams((prev) => {
      const updated = prev.map((t) =>
        t.registrationId === registrationId ? { ...t, status: newStatus } : t
      );
      setKpis(computeKpis(updated));
      return updated;
    });
  }

  function buildExportUrl(): string {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (domainFilter !== "all") params.set("domain", domainFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    const qs = params.toString();
    return qs
      ? `/api/admin/registrations/export?${qs}`
      : "/api/admin/registrations/export";
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-glacier-teal/30 bg-gradient-to-br from-[#0b2a33] via-[#11414d] to-[#165969] p-6 text-glacier-ice shadow-md sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-glacier-sky">
            Admin Control Panel
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Team Registrations Dashboard
          </h1>
          <p className="mt-1 text-xs text-glacier-ice/80">
            Signed in as{" "}
            <span className="font-mono font-semibold text-white">{adminUsername}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === "registrations" && (
            <>
              <button
                type="button"
                onClick={fetchRegistrations}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border border-glacier-ice/30 bg-white/10 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>

              <a
                href={buildExportUrl()}
                download="cloudathon-2027-registrations.csv"
                className="inline-flex items-center gap-2 rounded-lg bg-glacier-sky px-3.5 py-2 text-xs font-semibold text-glacier-ink shadow-sm transition-colors hover:bg-glacier-ice"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </a>
            </>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-lg bg-crimson px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-crimson-dark disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Admin dashboard sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "registrations"}
          onClick={() => setActiveTab("registrations")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "registrations"
              ? "bg-royal text-white shadow-sm"
              : "border border-slate-200 bg-white text-ink-body hover:border-slate-300 hover:text-ink"
          }`}
        >
          Team Registrations
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "submissions"}
          onClick={() => setActiveTab("submissions")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "submissions"
              ? "bg-royal text-white shadow-sm"
              : "border border-slate-200 bg-white text-ink-body hover:border-slate-300 hover:text-ink"
          }`}
        >
          PPT Submissions
        </button>
      </div>

      {activeTab === "submissions" ? (
        <AdminSubmissionsPanel />
      ) : (
        <>

      {/* KPI Summary Cards */}
      <AdminKpiCards kpis={kpis} />

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID, team, project, leader, register no, college..."
            aria-label="Search registrations"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder-slate-400 focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
          >
            <option value="all">All Statuses</option>
            {REGISTRATION_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter by project domain"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
          >
            <option value="all">All 12 Domains</option>
            {PROJECT_DOMAINS.map((domain) => (
              <option key={domain.code} value={domain.title}>
                {domain.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {/* Registrations Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 text-xs text-ink-muted">
          <span>
            Showing <strong className="text-ink">{filteredTeams.length}</strong>{" "}
            of <strong className="text-ink">{teams.length}</strong> teams
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-ink-body">
            <Loader2 className="h-5 w-5 animate-spin text-royal" />
            <span>Loading registrations from Google Sheets...</span>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="py-14 text-center text-sm text-ink-muted">
            No matching team registrations found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-canvas-soft font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Reg ID</th>
                  <th className="px-4 py-3">Team &amp; Project</th>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Leader</th>
                  <th className="px-4 py-3 text-center">Size</th>
                  <th className="px-4 py-3">PPT</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTeams.map((team) => (
                  <tr
                    key={team.registrationId}
                    className="transition-colors hover:bg-canvas-soft"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-royal">
                      {team.registrationId}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink">
                        {team.teamName}
                      </p>
                      <p className="mt-0.5 max-w-xs truncate text-xs text-ink-muted">
                        {team.projectTitle}
                      </p>
                    </td>
                    <td className="max-w-[210px] px-4 py-3.5 text-xs text-ink-body">
                      {team.projectDomain}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-ink">
                        {team.leaderName}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {team.registerNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono text-xs text-ink-body">
                      {team.members.length > 0
                        ? team.members.length
                        : team.teamSize}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                      {team.pptUrl ? (
                        <a
                          href={team.pptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-royal hover:underline"
                        >
                          <span>PPT</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={team.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTeamId(team.registrationId)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-royal hover:bg-royal-soft hover:text-royal"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedTeam && (
        <TeamDetailModal
          team={selectedTeam}
          onClose={() => setSelectedTeamId(null)}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
        </>
      )}
    </div>
  );
}
