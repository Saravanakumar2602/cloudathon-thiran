import type { Metadata } from "next";
import PlaceholderPortalPage from "@/components/PlaceholderPortalPage";
import { EVENT_BRANDING } from "@/data/event";

export const metadata: Metadata = {
  title: "Submit PPT",
  description: `Idea presentation and PPT submission portal placeholder for ${EVENT_BRANDING.fullTitle}.`,
};

export default function SubmitPage() {
  return (
    <PlaceholderPortalPage
      badge="Phase 2 — Submission Portal Opening Soon"
      title="Presentation & Deliverable Submission"
      description={`The Round 1 presentation upload and project deliverable submission workflow for ${EVENT_BRANDING.fullTitle} will be activated in the next phase. Teams should prepare their slide deck and technical artifacts according to the official submission requirements.`}
      checklistTitle="Submission Readiness Checklist:"
      checklist={[
        "Final presentation deck adhering to the maximum 10-slide limit.",
        "Cloud architecture diagram specifying AWS, Microsoft Azure, GCP, or OCI services.",
        "GitHub repository structure with README, deployment guide, and test evidence.",
        "Explicit acknowledgement of third-party libraries, APIs, datasets, and AI models.",
      ]}
    />
  );
}
