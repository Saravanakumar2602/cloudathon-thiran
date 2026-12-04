import type { Metadata } from "next";
import { ShieldCheck, UploadCloud } from "lucide-react";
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
    <div className="bg-[#060913]">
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
            Presentation &amp; Deliverable Submission
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Enter your registered Team Leader Email and Register Number to
            verify your team and upload your official Cloudathon 2027
            presentation deck (`.pptx`, maximum 10 slides).
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b1120] px-3 py-1.5 text-slate-300">
              <UploadCloud
                className="h-3.5 w-3.5 text-sky-400"
                aria-hidden="true"
              />
              .PPTX Format Only (Max {rules.maxFileSizeMb} MB)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-300"
                aria-hidden="true"
              />
              Private Team-Verified Upload
            </span>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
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
