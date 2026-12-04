import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
            description="Structured reviews across problem validation, prototype progress, and final live demo."
          />
          <Link
            href="/guidelines#evaluation-criteria"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-hover"
          >
            <span>View 100-mark evaluation rubric</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {EVALUATION_STAGES.map((stage, index) => (
            <article
              key={stage.round}
              className="flex h-full flex-col rounded-2xl border border-glacier-mist/80 bg-white p-6 shadow-sm transition-all hover:border-royal/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between border-b border-glacier-mist/60 pb-3.5">
                <span
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${STAGE_ACCENTS[index % STAGE_ACCENTS.length]}`}
                >
                  {stage.round}
                </span>
                <span className="font-mono text-xs font-medium text-ink-muted">
                  Stage 0{index + 1}
                </span>
              </div>

              <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-ink">
                {stage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-body">
                {stage.summary}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
