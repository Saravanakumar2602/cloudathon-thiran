import OfficialPptTemplateCard from "@/components/OfficialPptTemplateCard";
import SectionHeading from "@/components/SectionHeading";
import type { PptTemplateStatus } from "@/lib/resources";

interface PptTemplateSectionProps {
  template: PptTemplateStatus;
}

export default function PptTemplateSection({
  template,
}: PptTemplateSectionProps) {
  return (
    <section
      id="presentation-template"
      className="border-b border-slate-800/80 bg-[#060913] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Official Resources"
          title="Official Presentation Template"
          description="Download the standardized Cloudathon 2027 slide deck template prepared by the organizing committee for your team's presentation."
        />

        <div className="mt-8">
          <OfficialPptTemplateCard template={template} />
        </div>
      </div>
    </section>
  );
}
