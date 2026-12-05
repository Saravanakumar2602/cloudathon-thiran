"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Layers } from "lucide-react";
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
  const [open, setOpen] = useState(false);

  return (
    <section
      id="domains"
      className="border-b border-glacier-mist/70 bg-canvas py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Technology Domains"
            title="13 Official Project Domains"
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

        {/* Single Accordion Button for All 12 Domains */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-glacier-mist/80 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="domains-accordion-panel"
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-canvas-soft/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal sm:px-6 sm:py-5"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-royal/25 bg-royal-soft text-royal">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-semibold text-ink sm:text-lg">
                    All 13 Official Project Domains
                  </span>
                  <span className="rounded-md border border-crimson/20 bg-crimson-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-crimson">
                    D01 – D13
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {open
                    ? "Click to collapse the project domain list"
                    : "Click to view all 13 eligible hackathon domains"}
                </p>
              </div>
            </div>

            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-glacier-mist/80 bg-canvas-soft text-ink">
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  open ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </span>
          </button>

          {open && (
            <div
              id="domains-accordion-panel"
              className="border-t border-glacier-mist/70 bg-canvas-soft/50 p-4 sm:p-6"
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {PROJECT_DOMAINS.map((domain, index) => {
                  const accentClass =
                    DOMAIN_ACCENTS[index % DOMAIN_ACCENTS.length];
                  return (
                    <div
                      key={domain.code}
                      className="flex items-center gap-3 rounded-xl border border-glacier-mist/80 bg-white p-3.5 shadow-sm"
                    >
                      <div
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${accentClass}`}
                      >
                        <DomainIcon name={domain.iconName} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-crimson">
                          {domain.code}
                        </p>
                        <h3 className="font-display text-xs font-semibold leading-snug text-ink sm:text-sm">
                          {domain.title}
                        </h3>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
