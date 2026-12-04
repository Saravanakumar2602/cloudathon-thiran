import { Award, Trophy } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { AWARDS_LIST } from "@/data/event";

export default function AwardsSection() {
  return (
    <section
      id="awards"
      className="border-b border-slate-800/80 bg-[#070b17] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Awards & Recognition"
          title="Official Award Categories"
          description="Top-performing teams and standout technical solutions are recognized across six official Cloudathon 2027 categories."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AWARDS_LIST.map((award) => {
            const isTopHonor = award.tier === "Top Honors";
            const Icon = isTopHonor ? Trophy : Award;

            return (
              <article
                key={award.title}
                className="rounded-xl border border-slate-800/90 bg-[#0b1120] p-6 transition-colors hover:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${
                      isTopHonor
                        ? "border-sky-500/30 bg-sky-500/10 text-sky-400"
                        : "border-violet-500/30 bg-violet-500/10 text-violet-300"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                      isTopHonor
                        ? "bg-sky-500/10 text-sky-300"
                        : "bg-violet-500/10 text-violet-300"
                    }`}
                  >
                    {award.tier}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {award.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {award.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
