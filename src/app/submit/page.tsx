import type { Metadata } from "next";
import { ShieldCheck, UploadCloud } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SubmissionPortalClient from "@/components/submit/SubmissionPortalClient";
import { EVENT_BRANDING } from "@/data/event";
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
        eyebrow={EVENT_BRANDING.fullTitle}
        eyebrowSecondary={EVENT_BRANDING.institution}
        title="Presentation & Deliverable Submission"
        description={
          <>
            Enter your registered Team Leader Email and Register Number to
            verify your team and upload your official Cloudathon 2027
            presentation deck (
            <code className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-xs text-glacier-sky">
              .pptx
            </code>
            , maximum 10 slides).
          </>
        }
        maxWidth="4xl"
        compact
        badges={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-ice/25 bg-white/10 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
              <UploadCloud
                className="h-3.5 w-3.5 text-glacier-sky"
                aria-hidden="true"
              />
              .PPTX Format Only (Max {rules.maxFileSizeMb} MB)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/35 bg-emerald-500/15 px-3 py-1.5 font-medium text-emerald-100 backdrop-blur-sm">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-300"
                aria-hidden="true"
              />
              Private Team-Verified Upload
            </span>
          </>
        }
      />

      <section className="py-6 sm:py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SubmissionPortalClient
            initialRules={rules}
            initialTeam={initialTeam}
            initialSubmission={initialSubmission}
          />
        </div>
      </section>
    </div>
  );
}
