import Link from "next/link";
import { ArrowRight, BookOpen, Ticket } from "lucide-react";
import { EVENT_BRANDING, EVENT_TICKETS_URL } from "@/data/event";

export default function CallToActionSection() {
  return (
    <section className="bg-canvas-soft py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-glacier-teal/30 bg-gradient-to-br from-[#0b2a33] via-[#11414d] to-[#165969] p-6 text-glacier-ice shadow-lg sm:p-10">
          {/* Subtle architectural grid & radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(155, 227, 239, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(155, 227, 239, 0.14) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-glacier-sky/20 blur-3xl"
          />

          <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-glacier-sky">
                {EVENT_BRANDING.fullTitle}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ready to Register Your Team?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-glacier-ice/90 sm:text-base">
                Submit your team details on the portal and grab individual event
                tickets on Ticket9 for all participating members.
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-glacier-sky">
                <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Note: Each member in a team is required to purchase an individual ticket.
                </span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-6 lg:flex lg:flex-nowrap lg:items-center lg:justify-end">
              <Link
                href="/guidelines"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-glacier-ice/35 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition-colors hover:border-glacier-sky hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Read Guidelines</span>
              </Link>
              <a
                href={EVENT_TICKETS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-crimson-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Get Tickets</span>
              </a>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-glacier-sky px-4 py-2.5 text-sm font-semibold text-glacier-ink shadow-sm transition-colors hover:bg-glacier-ice focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <span>Register Team</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
