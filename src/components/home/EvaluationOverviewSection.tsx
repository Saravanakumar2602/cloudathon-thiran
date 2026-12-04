import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { EVALUATION_STAGES } from "@/data/event";

export default function EvaluationOverviewSection() {
  return (
    <section
      id="evaluation"
      className="border-b border-slate-800/80 bg-[#060913] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Evaluation Overview"
            title="Three-Stage Technical Evaluation"
            description="Every team progresses through structured assessment stages covering problem validation, active prototype review, and final live demonstration."
          />
          <Link
            href="/guidelines#evaluation-criteria"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-sky-400 transition-colors hover:text-sky-300"
          >
            <span>View 100-mark evaluation rubric</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {EVALUATION_STAGES.map((stage, index) => (
            <article
              key={stage.round}
              className="relative flex flex-col rounded-xl border border-slate-800/90 bg-[#0b1120]/90 p-6 transition-colors hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-sky-300">
                  {stage.round}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  Stage 0{index + 1}
                </span>
              </div>

              <h3 className="mt-4 font-display text-lg font-semibold text-white">
                {stage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {stage.summary}
              </p>

              <ul className="mt-5 space-y-2 border-t border-slate-800/80 pt-4">
                {stage.focusAreas.map((focus) => (
                  <li
                    key={focus}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-400"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400"
                      aria-hidden="true"
                    />
                    <span>{focus}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
