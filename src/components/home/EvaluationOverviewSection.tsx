import Link from "next/link";
import { ArrowRight, CalendarClock, Globe, MapPin } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { EVALUATION_STAGES } from "@/data/event";

const STAGE_ACCENTS = [
  "border-royal/25 bg-royal-soft text-royal",
  "border-glacier-teal/30 bg-glacier-ice text-glacier-navy",
  "border-emerald-200 bg-emerald-50 text-emerald-700",
] as const;

export default function EvaluationOverviewSection() {
  return (
    <section
      id="evaluation"
      className="border-b border-glacier-mist/70 bg-canvas-soft py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Evaluation Overview"
            title="Three-Stage Technical Evaluation"
            description="Online registration and Google Meet review followed by the offline on-campus hackathon finale."
          />
          <Link
            href="/guidelines#evaluation-stages"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-hover"
          >
            <span>View evaluation guidelines</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {EVALUATION_STAGES.map((stage, index) => {
            const isOffline = stage.mode === "Offline (On-Campus)";
            const ModeIcon = isOffline ? MapPin : Globe;
            return (
              <article
                key={stage.round}
                className="flex h-full flex-col justify-between rounded-2xl border border-glacier-mist/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-royal/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-glacier-mist/60 pb-3.5">
                    <span
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${STAGE_ACCENTS[index % STAGE_ACCENTS.length]}`}
                    >
                      {stage.round}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                        isOffline
                          ? "border-crimson/20 bg-crimson-soft text-crimson"
                          : "border-royal/20 bg-royal-soft/70 text-glacier-navy"
                      }`}
                    >
                      <ModeIcon className="h-3 w-3" aria-hidden="true" />
                      <span>{stage.mode}</span>
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-semibold leading-snug text-ink sm:text-lg">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-body">
                    {stage.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 border-t border-glacier-mist/50 pt-3 font-mono text-xs font-medium text-ink-muted">
                  <CalendarClock className="h-3.5 w-3.5 text-royal" aria-hidden="true" />
                  <span>{stage.dateLabel}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
