import SectionHeading from "@/components/SectionHeading";
import { PARTICIPATION_HIGHLIGHTS } from "@/data/event";

export default function HighlightsSection() {
  return (
    <section
      id="highlights"
      className="border-b border-slate-800/80 bg-[#070b17] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Participation Highlights"
          title="Built for Collaborative Engineering Execution"
          description="Core participation parameters defining team structure, problem focus, and prototype expectations for Cloudathon 2027."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PARTICIPATION_HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0b1120] p-5 transition-colors hover:border-violet-500/40"
            >
              <div>
                <p className="inline-block rounded border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-violet-300">
                  {item.metric}
                </p>
                <h3 className="mt-4 font-display text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
