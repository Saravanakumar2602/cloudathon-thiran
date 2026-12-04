import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DomainIcon from "@/components/DomainIcon";
import SectionHeading from "@/components/SectionHeading";
import { PROJECT_DOMAINS } from "@/data/event";

const DOMAIN_ACCENTS = [
  "border-royal/25 bg-royal-soft text-royal",
  "border-crimson/20 bg-crimson-soft text-crimson",
  "border-glacier-teal/25 bg-glacier-ice text-glacier-navy",
  "border-emerald-200 bg-emerald-50 text-emerald-700",
] as const;

export default function DomainsSection() {
  return (
    <section
      id="domains"
      className="border-b border-glacier-mist/70 bg-canvas py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Technology Domains"
            title="12 Official Project Domains"
            description="Choose one primary domain or combine multiple tracks for integrated solutions."
          />
          <Link
            href="/guidelines#project-domains"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-hover"
          >
            <span>Explore domain details</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {PROJECT_DOMAINS.map((domain, index) => {
            const accentClass = DOMAIN_ACCENTS[index % DOMAIN_ACCENTS.length];
            return (
              <div
                key={domain.code}
                className="flex h-full items-start gap-3.5 rounded-2xl border border-glacier-mist/80 bg-canvas-soft p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-royal/40 hover:bg-white hover:shadow-md"
              >
                <div
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accentClass}`}
                >
                  <DomainIcon name={domain.iconName} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-crimson">
                    {domain.code}
                  </p>
                  <h3 className="mt-0.5 font-display text-sm font-semibold leading-snug text-ink">
                    {domain.title}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
