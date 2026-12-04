import Link from "next/link";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import { EVENT_BRANDING } from "@/data/event";

interface PlaceholderPortalPageProps {
  badge: string;
  title: string;
  description: string;
  checklistTitle: string;
  checklist: string[];
}

export default function PlaceholderPortalPage({
  badge,
  title,
  description,
  checklistTitle,
  checklist,
}: PlaceholderPortalPageProps) {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-800 bg-[#0b1120]/90 p-6 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-md border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-xs font-medium text-violet-300">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{badge}</span>
          </div>

          <p className="mt-5 font-mono text-xs uppercase tracking-[0.16em] text-sky-400">
            {EVENT_BRANDING.fullTitle} • {EVENT_BRANDING.institution}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            {description}
          </p>

          <div className="mt-8 rounded-lg border border-slate-800 bg-[#060913]/80 p-5">
            <h2 className="text-sm font-semibold text-white">
              {checklistTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              {checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/guidelines"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Review Official Guidelines</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-900"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
