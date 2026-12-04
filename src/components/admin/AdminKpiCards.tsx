import {
  CheckCircle2,
  Clock,
  Layers,
  Users,
  XCircle,
} from "lucide-react";
import type { AdminKpiSummary } from "@/types/admin";

interface AdminKpiCardsProps {
  kpis: AdminKpiSummary;
}

export default function AdminKpiCards({ kpis }: AdminKpiCardsProps) {
  const cards = [
    {
      label: "Total Teams",
      value: kpis.totalTeams,
      icon: Layers,
      accent: "border-blue-200 bg-blue-50 text-royal",
    },
    {
      label: "Total Participants",
      value: kpis.totalParticipants,
      icon: Users,
      accent: "border-rose-200 bg-rose-50 text-crimson",
    },
    {
      label: "Shortlisted Teams",
      value: kpis.shortlistedTeams,
      icon: CheckCircle2,
      accent: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending Review",
      value: kpis.pendingReviewTeams,
      icon: Clock,
      accent: "border-amber-200 bg-amber-50 text-amber-700",
    },
    {
      label: "Rejected Teams",
      value: kpis.rejectedTeams,
      icon: XCircle,
      accent: "border-rose-200 bg-rose-50 text-rose-700",
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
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
  );
}
