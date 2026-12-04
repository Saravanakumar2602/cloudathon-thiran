import Link from "next/link";
import { ArrowRight, Award, Trophy } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { AWARDS_LIST } from "@/data/event";

export default function AwardsSection() {
  return (
    <section
      id="awards"
      className="border-b border-glacier-mist/70 bg-canvas py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Awards & Recognition"
            title="Six Official Award Categories"
            description="Honoring top overall teams alongside standout cloud architecture, AI/ML, and social impact."
          />
          <Link
            href="/guidelines#awards-recognition"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-hover"
          >
            <span>View award details</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AWARDS_LIST.map((award) => {
            const isTopHonor = award.tier === "Top Honors";
            const Icon = isTopHonor ? Trophy : Award;

            return (
              <div
                key={award.title}
                className="flex h-full items-start gap-4 rounded-2xl border border-glacier-mist/80 bg-canvas-soft p-5 shadow-sm transition-all hover:border-royal/40 hover:bg-white hover:shadow-md"
              >
                <div
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    isTopHonor
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-royal/25 bg-royal-soft text-royal"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span
                    className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isTopHonor
                        ? "border-amber-200 bg-amber-50 text-amber-800"
                        : "border-crimson/20 bg-crimson-soft text-crimson"
                    }`}
                  >
                    {award.tier}
                  </span>
                  <h3 className="mt-2 font-display text-base font-semibold text-ink">
                    {award.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {award.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
