import Link from "next/link";
import { Phone } from "lucide-react";
import BrandLogos from "@/components/BrandLogos";
import { EVENT_BRANDING, EVENT_TICKETS_URL, NAV_LINKS } from "@/data/event";

const FACULTY_COORDINATORS = [
  { name: "Ms. E. Saranya", displayPhone: "97152 24000", tel: "+919715224000" },
  {
    name: "Mr. C. Vasanthakumar",
    displayPhone: "84892 68333",
    tel: "+918489268333",
  },
] as const;

const STUDENT_COORDINATORS = [
  { name: "SARAVANAKUMAR G", displayPhone: "9600274526", tel: "+919600274526" },
  { name: "KISHORE M", displayPhone: "9344834407", tel: "+919344834407" },
  { name: "SRINIDHI R S", displayPhone: "7904925064", tel: "+917904925064" },
  { name: "SANTHOSH A P", displayPhone: "9092843881", tel: "+919092843881" },
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-glacier-mist/70 bg-canvas-muted">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Row: Identity, Navigation, Framework */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Institutional & Event Identity */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-5">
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
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Quick Navigation
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm">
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

          {/* Event Framework */}
          <div className="lg:col-span-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Event Framework
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-ink-body">
              <li>{EVENT_BRANDING.durationLabel}</li>
              <li>{EVENT_BRANDING.teamSizeLabel}</li>
              <li>AWS • Azure • GCP • OCI</li>
              <li>Aligned with 17 UN SDGs</li>
            </ul>
          </div>
        </div>

        {/* Middle Strip: Coordinators & Enquiries */}
        <div className="mt-8 grid gap-6 border-t border-glacier-mist/60 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Faculty Coordinators
            </h3>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {FACULTY_COORDINATORS.map((contact) => (
                <li key={contact.tel} className="text-xs">
                  <p className="font-semibold text-ink">{contact.name}</p>
                  <a
                    href={`tel:${contact.tel}`}
                    className="mt-0.5 inline-flex items-center gap-1 font-mono font-medium text-royal transition-colors hover:text-royal-hover"
                  >
                    <Phone className="h-3 w-3" aria-hidden="true" />
                    <span>{contact.displayPhone}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Queries &amp; Enquiries (Student Coordinators)
            </h3>
            <ul className="mt-2.5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {STUDENT_COORDINATORS.map((contact) => (
                <li
                  key={contact.tel}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-semibold text-ink">{contact.name}</span>
                  <a
                    href={`tel:${contact.tel}`}
                    className="inline-flex shrink-0 items-center gap-1 font-mono font-medium text-royal transition-colors hover:text-royal-hover"
                  >
                    <Phone className="h-3 w-3" aria-hidden="true" />
                    <span>{contact.displayPhone}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright / Credits Bar */}
        <div className="mt-8 flex flex-col gap-2 border-t border-glacier-mist/60 pt-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:pr-14">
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
