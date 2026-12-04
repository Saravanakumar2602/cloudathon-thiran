import type { Metadata } from "next";
import { ShieldCheck, Users } from "lucide-react";
import TeamRegistrationWizard from "@/components/register/TeamRegistrationWizard";
import { EVENT_BRANDING } from "@/data/event";

export const metadata: Metadata = {
  title: "Team Registration",
  description: `Team registration portal for ${EVENT_BRANDING.fullTitle} organized by ${EVENT_BRANDING.department} at ${EVENT_BRANDING.institution}.`,
};

export default function RegisterPage() {
  return (
    <div className="bg-[#060913]">
      {/* Page Header */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-[#070b17] py-10 sm:py-14">
        <div
          aria-hidden="true"
          className="bg-tech-grid pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
              {EVENT_BRANDING.fullTitle}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              •
            </span>
            <span className="text-xs text-slate-300">
              {EVENT_BRANDING.institution}
            </span>
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Team Registration
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Complete the four-step registration form below for your 4–6 member
            engineering team. All member register numbers and email addresses
            must be unique within the team.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b1120] px-3 py-1.5 text-slate-300">
              <Users className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              4–6 Members (1 Leader + 3–5 Members)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-300"
                aria-hidden="true"
              />
              Official Team Registration Portal
            </span>
          </div>
        </div>
      </section>

      {/* Multi-step Form */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <TeamRegistrationWizard />
        </div>
      </section>
    </div>
  );
}
