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
        eyebrow="Registration"
        title="Team Registration"
        description="Complete the four-step registration form below for your 5–6 member engineering team. All member register numbers and email addresses must be unique within the team."
        maxWidth="4xl"
        compact
        badges={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-mist/80 bg-canvas-soft px-3 py-1.5 font-medium text-ink">
              <Users className="h-3.5 w-3.5 text-royal" aria-hidden="true" />
              5–6 Members (1 Leader + 4–5 Members)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-700"
                aria-hidden="true"
              />
              Official Team Registration Portal
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-crimson/20 bg-crimson-soft px-3 py-1.5 font-medium text-crimson">
              <Ticket
                className="h-3.5 w-3.5 text-crimson"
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
