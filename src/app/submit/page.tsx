import type { Metadata } from "next";
import { ShieldCheck, UploadCloud } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import SubmissionPortalClient from "@/components/submit/SubmissionPortalClient";
import { EVENT_BRANDING, EVENT_WHATSAPP_URL } from "@/data/event";
import { getSubmissionSession } from "@/lib/auth/submission-session";
import {
  getEffectiveSubmissionRulesConfig,
  getStudentSubmissionByTeamId,
} from "@/lib/google/submissions";
import type { StudentSubmissionMetadata } from "@/types/submission";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit PPT",
  description: `Official presentation (.pptx) submission portal for ${EVENT_BRANDING.fullTitle} at ${EVENT_BRANDING.institution}.`,
};

export default async function SubmitPage() {
  const rules = await getEffectiveSubmissionRulesConfig();
  const session = await getSubmissionSession();

  let initialTeam: {
    teamId: string;
    teamName: string;
    projectTitle: string;
  } | null = null;
  let initialSubmission: StudentSubmissionMetadata | null = null;

  if (session) {
    initialTeam = {
      teamId: session.teamId,
      teamName: session.teamName,
      projectTitle: session.projectTitle,
    };
    try {
      initialSubmission = await getStudentSubmissionByTeamId(session.teamId);
    } catch {
      initialSubmission = null;
    }
  }

  return (
    <div className="bg-canvas-soft">
      {/* Unified Page Header */}
      <PageHeader
        eyebrow="Submission Portal"
        title="Presentation & Deliverable Submission"
        description={
          <>
            Enter your registered Team Leader Email and Register Number to
            verify your team and upload your official presentation deck (
            <code className="rounded bg-canvas-muted px-1.5 py-0.5 font-mono text-xs text-ink">
              .pptx
            </code>
            , maximum 10 slides).
          </>
        }
        maxWidth="4xl"
        compact
        badges={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-mist/80 bg-canvas-soft px-3 py-1.5 font-medium text-ink">
              <UploadCloud
                className="h-3.5 w-3.5 text-royal"
                aria-hidden="true"
              />
              .PPTX Format Only (Max {rules.maxFileSizeMb} MB)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-700"
                aria-hidden="true"
              />
              Private Team-Verified Upload
            </span>
          </>
        }
      />

      <section className="py-6 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
          <SubmissionPortalClient
            initialRules={rules}
            initialTeam={initialTeam}
            initialSubmission={initialSubmission}
          />

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                Official Participant Updates
              </p>
              <h2 className="font-display text-base font-semibold text-ink">
                Join the Official Cloudathon 2027 WhatsApp Group
              </h2>
              <p className="text-xs leading-relaxed text-ink-body">
                Receive Round 1 &amp; Round 2 Google Meet schedules, announcements,
                and submission updates directly.
              </p>
            </div>
            <a
              href={EVENT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803d] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Join WhatsApp Group</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
