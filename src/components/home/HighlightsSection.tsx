import SectionHeading from "@/components/SectionHeading";
import { PARTICIPATION_HIGHLIGHTS } from "@/data/event";

const HIGHLIGHT_BADGES = [
  "border-blue-200 bg-blue-50 text-blue-700",
  "border-rose-200 bg-rose-50 text-crimson",
  "border-amber-200 bg-amber-50 text-amber-800",
  "border-emerald-200 bg-emerald-50 text-emerald-700",
  "border-indigo-200 bg-indigo-50 text-indigo-700",
] as const;

export default function HighlightsSection() {
  return (
    <section
      id="highlights"
      className="border-b border-slate-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Participation Highlights"
          title="Built for Collaborative Engineering Execution"
          description="Core participation parameters defining team structure, problem focus, and prototype expectations for Cloudathon 2027."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PARTICIPATION_HIGHLIGHTS.map((item, index) => (
            <article
              key={item.title}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-canvas-soft p-5 shadow-sm transition-colors hover:border-slate-300"
            >
              <div>
                <p
                  className={`inline-block rounded border px-2.5 py-1 font-mono text-xs font-semibold ${HIGHLIGHT_BADGES[index % HIGHLIGHT_BADGES.length]}`}
                >
                  {item.metric}
                </p>
                <h3 className="mt-4 font-display text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-body">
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
