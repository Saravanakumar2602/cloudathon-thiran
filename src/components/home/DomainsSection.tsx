import DomainIcon from "@/components/DomainIcon";
import SectionHeading from "@/components/SectionHeading";
import { PROJECT_DOMAINS } from "@/data/event";

export default function DomainsSection() {
  return (
    <section
      id="domains"
      className="border-b border-slate-800/80 bg-[#060913] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Technology Domains"
          title="12 Official Project Domains"
          description="Teams must align their unique problem statement and cloud implementation with one of the twelve official Cloudathon 2027 domains."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECT_DOMAINS.map((domain) => (
            <article
              key={domain.code}
              className="group rounded-xl border border-slate-800/90 bg-[#0b1120]/75 p-5 transition-all duration-200 hover:border-sky-500/40 hover:bg-[#0d1528]"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-sky-400 transition-colors group-hover:border-sky-500/30 group-hover:bg-sky-500/10">
                  <DomainIcon name={domain.iconName} className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-medium text-slate-500 transition-colors group-hover:text-sky-400">
                  {domain.code}
                </span>
              </div>

              <h3 className="mt-4 font-display text-base font-semibold leading-snug text-white">
                {domain.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {domain.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
