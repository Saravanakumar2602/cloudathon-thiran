import Link from "next/link";
import { ArrowRight, BookOpen, Ticket } from "lucide-react";
import { EVENT_BRANDING, EVENT_TICKETS_URL } from "@/data/event";

export default function CallToActionSection() {
  return (
    <section className="bg-canvas-soft py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-glacier-teal/30 bg-gradient-to-br from-[#0b2a33] via-[#11414d] to-[#165969] p-7 text-glacier-ice shadow-lg sm:p-10">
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

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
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
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-glacier-sky px-5 py-3 text-sm font-semibold text-glacier-ink shadow-sm transition-colors hover:bg-glacier-ice focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <span>Proceed to Registration</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/guidelines"
                className="inline-flex items-center gap-2 rounded-lg border border-glacier-ice/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition-colors hover:border-glacier-sky hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Read Complete Guidelines</span>
              </Link>
              <a
                href={EVENT_TICKETS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-crimson px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-crimson-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Get Tickets</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
