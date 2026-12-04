import Link from "next/link";
import { ArrowRight, BookOpen, Ticket } from "lucide-react";
import { EVENT_BRANDING, EVENT_TICKETS_URL } from "@/data/event";

export default function CallToActionSection() {
  return (
    <section className="bg-[#060913] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-gradient-to-br from-[#0d1528] via-[#0b1120] to-[#11102a] p-8 sm:p-12">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
              {EVENT_BRANDING.fullTitle}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Assemble Your 4–6 Member Engineering Team
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Review the complete technical expectations, cloud deployment
              standards, and evaluation rubric before preparing your team&apos;s
              problem statement and prototype plan for {EVENT_BRANDING.eventName}{" "}
              at {EVENT_BRANDING.institution}.
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <span>Proceed to Registration</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/guidelines"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Read Complete Guidelines</span>
              </Link>
              <a
                href={EVENT_TICKETS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Ticket className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>Get Tickets</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
