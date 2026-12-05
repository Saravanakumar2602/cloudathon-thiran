import type { Metadata } from "next";
import { ShieldCheck, Ticket, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import TeamRegistrationWizard from "@/components/register/TeamRegistrationWizard";
import { EVENT_BRANDING } from "@/data/event";

export const metadata: Metadata = {
  title: "Team Registration",
  description: `Team registration portal for ${EVENT_BRANDING.fullTitle} organized by ${EVENT_BRANDING.department} at ${EVENT_BRANDING.institution}.`,
};

export default function RegisterPage() {
  return (
    <div className="bg-canvas-soft">
      {/* Unified Page Header */}
      <PageHeader
        eyebrow={EVENT_BRANDING.fullTitle}
        eyebrowSecondary={EVENT_BRANDING.institution}
        title="Team Registration"
        description="Complete the four-step registration form below for your 4–6 member engineering team. All member register numbers and email addresses must be unique within the team."
        maxWidth="4xl"
        compact
        badges={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-ice/25 bg-white/10 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-glacier-sky" aria-hidden="true" />
              4–6 Members (1 Leader + 3–5 Members)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/35 bg-emerald-500/15 px-3 py-1.5 font-medium text-emerald-100 backdrop-blur-sm">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-300"
                aria-hidden="true"
              />
              Official Team Registration Portal
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/40 bg-crimson/20 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
              <Ticket
                className="h-3.5 w-3.5 text-glacier-sky"
                aria-hidden="true"
              />
              Each team member must purchase an individual ticket
            </span>
          </>
        }
      />

      {/* Multi-step Form */}
      <section className="py-6 sm:py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <TeamRegistrationWizard />
        </div>
      </section>
    </div>
  );
}
