import Link from "next/link";
import BrandLogos from "@/components/BrandLogos";
import { EVENT_BRANDING, EVENT_TICKETS_URL, NAV_LINKS } from "@/data/event";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#050811]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Institutional & Event Identity */}
          <div className="space-y-4 md:col-span-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-sky-400">
                {EVENT_BRANDING.fullTitle}
              </p>
              <h2 className="mt-1.5 font-display text-lg font-semibold text-white">
                {EVENT_BRANDING.institution}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Organized by the{" "}
                <span className="font-medium text-slate-100">
                  {EVENT_BRANDING.department}
                </span>
              </p>
              <p className="mt-0.5 text-sm text-slate-400">
                {EVENT_BRANDING.location}
              </p>
            </div>

            <BrandLogos compact />
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 transition-colors hover:text-sky-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={EVENT_TICKETS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-300 transition-colors hover:text-emerald-200"
                >
                  Get Tickets
                </a>
              </li>
            </ul>
          </div>

          {/* Portal Overview */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Event Framework
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>{EVENT_BRANDING.durationLabel}</li>
              <li>{EVENT_BRANDING.teamSizeLabel}</li>
              <li>AWS • Azure • GCP • OCI</li>
              <li>Aligned with 17 UN SDGs</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-800/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {EVENT_BRANDING.fullTitle} — {EVENT_BRANDING.institution}
          </p>
          <p>{EVENT_BRANDING.department}</p>
        </div>
      </div>
    </footer>
  );
}
