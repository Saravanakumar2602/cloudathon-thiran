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
      accent: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    },
    {
      label: "Total Participants",
      value: kpis.totalParticipants,
      icon: Users,
      accent: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    },
    {
      label: "Shortlisted Teams",
      value: kpis.shortlistedTeams,
      icon: CheckCircle2,
      accent: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    },
    {
      label: "Pending Review",
      value: kpis.pendingReviewTeams,
      icon: Clock,
      accent: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    },
    {
      label: "Rejected Teams",
      value: kpis.rejectedTeams,
      icon: XCircle,
      accent: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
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
  );
}
