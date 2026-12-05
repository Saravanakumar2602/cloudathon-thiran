import Link from "next/link";
import BrandLogos from "@/components/BrandLogos";
import { EVENT_BRANDING, EVENT_TICKETS_URL, NAV_LINKS } from "@/data/event";

export default function Footer() {
  return (
    <footer className="border-t border-glacier-mist/70 bg-canvas-muted">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Institutional & Event Identity */}
          <div className="space-y-4 md:col-span-6">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-crimson">
                {EVENT_BRANDING.fullTitle}
              </p>
              <h2 className="mt-1.5 font-display text-lg font-semibold text-ink">
                {EVENT_BRANDING.institution}
              </h2>
              <p className="mt-1 text-sm text-ink-body">
                Organized by{" "}
                <span className="font-medium text-ink">
                  Department of IT and CSBS
                </span>
              </p>
              <p className="mt-0.5 text-sm text-ink-muted">
                {EVENT_BRANDING.location}
              </p>
            </div>

            <BrandLogos compact />
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-body transition-colors hover:text-royal"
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
                  className="font-semibold text-crimson transition-colors hover:text-crimson-dark"
                >
                  Get Tickets
                </a>
              </li>
            </ul>
          </div>

          {/* Portal Overview */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Event Framework
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-body">
              <li>{EVENT_BRANDING.durationLabel}</li>
              <li>{EVENT_BRANDING.teamSizeLabel}</li>
              <li>AWS • Azure • GCP • OCI</li>
              <li>Aligned with 17 UN SDGs</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-glacier-mist/60 pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:pr-14">
          <p>
            {EVENT_BRANDING.fullTitle} — {EVENT_BRANDING.institution}
          </p>
          <p className="font-medium text-ink-body">
            Developed and managed by IT Department
          </p>
        </div>
      </div>
    </footer>
  );
}
