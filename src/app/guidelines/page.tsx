import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  FileText,
  Scale,
  ShieldAlert,
  Trophy,
  Users,
} from "lucide-react";
import DomainIcon from "@/components/DomainIcon";
import OfficialPptTemplateCard from "@/components/OfficialPptTemplateCard";
import BulletListCard from "@/components/guidelines/BulletListCard";
import GuidelineAccordion from "@/components/guidelines/GuidelineAccordion";
import GuidelinesToc from "@/components/guidelines/GuidelinesToc";
import { getPptTemplateStatus } from "@/lib/resources";
import {
  AWARDS_LIST,
  CLOUD_PLATFORMS,
  EVALUATION_STAGES,
  EVENT_BRANDING,
  PROJECT_DOMAINS,
} from "@/data/event";
import {
  ADVANCED_TECHNICAL_EXPECTATIONS,
  CLOUD_RESOURCE_MANAGEMENT,
  ELIGIBILITY_RULES,
  EVALUATION_CRITERIA,
  EVENT_RULES,
  GENERAL_PARTICIPATION_RULES,
  IMPORTANT_INSTRUCTIONS,
  SUBMISSION_REQUIREMENTS,
  TECHNICAL_REQUIREMENTS,
  TOTAL_EVALUATION_MARKS,
} from "@/data/guidelines";

export const metadata: Metadata = {
  title: "Official Guidelines",
  description:
    "Complete official guidelines, technical requirements, submission deliverables, rules, evaluation stages, and 100-mark rubric for THIRAN 2027 – CLOUDATHON.",
};

interface GuidelineSectionHeaderProps {
  number?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

function GuidelineSectionHeader({
  number,
  eyebrow,
  title,
  subtitle,
}: GuidelineSectionHeaderProps) {
  return (
    <div className="mb-5 border-b border-slate-800/80 pb-4">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-sky-400">
        {eyebrow ?? `Section ${number}`}
      </p>
      <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}

export default function GuidelinesPage() {
  const pptTemplate = getPptTemplateStatus();

  return (
    <div className="bg-[#060913]">
      {/* Guidelines Header */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-[#070b17] py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="bg-tech-grid pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
              {EVENT_BRANDING.fullTitle} • Official Rulebook
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Hackathon Guidelines &amp; Technical Specifications
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Official participation framework, cloud engineering standards,
              deliverables, rules, and evaluation rubric for{" "}
              <span className="font-medium text-white">
                {EVENT_BRANDING.eventName}
              </span>{" "}
              at{" "}
              <span className="font-medium text-white">
                {EVENT_BRANDING.institution}
              </span>{" "}
              ({EVENT_BRANDING.department}).
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b1120] px-3 py-1.5 text-slate-300">
                <Users className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                {EVENT_BRANDING.teamSizeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b1120] px-3 py-1.5 text-slate-300">
                <Cloud className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                AWS • Azure • GCP • OCI
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b1120] px-3 py-1.5 text-slate-300">
                <Scale className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                {TOTAL_EVALUATION_MARKS}-Mark Rubric
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky TOC */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="lg:grid lg:grid-cols-12 lg:gap-10">
          <GuidelinesToc />

          <div className="space-y-14 lg:col-span-9">
            {/* Official Presentation Template */}
            <section id="official-presentation-template">
              <GuidelineSectionHeader
                eyebrow="Official Resource"
                title="Official Presentation Template"
                subtitle="Official Cloudathon 2027 slide deck template (maximum 10 slides)."
              />
              <OfficialPptTemplateCard template={pptTemplate} />
            </section>

            {/* 1. Event Overview */}
            <section id="event-overview">
              <GuidelineSectionHeader
                number="01"
                title="Event Overview"
                subtitle={`${EVENT_BRANDING.fullTitle} — ${EVENT_BRANDING.institution}`}
              />
              <div className="space-y-4 rounded-xl border border-slate-800/90 bg-[#0b1120]/80 p-6 text-sm leading-relaxed text-slate-300">
                <p>
                  <strong className="text-white">
                    {EVENT_BRANDING.fullTitle}
                  </strong>{" "}
                  is an official on-campus cloud innovation hackathon organized
                  by the{" "}
                  <strong className="text-slate-100">
                    {EVENT_BRANDING.department}
                  </strong>{" "}
                  at{" "}
                  <strong className="text-slate-100">
                    {EVENT_BRANDING.institution}
                  </strong>
                  , {EVENT_BRANDING.location}.
                </p>
                <p>
                  During the{" "}
                  <strong className="text-slate-100">
                    8-hour on-campus hackathon
                  </strong>
                  , student teams conceptualize, engineer, deploy, and
                  demonstrate scalable cloud-based working prototypes addressing
                  real-world problem statements aligned with the{" "}
                  <strong className="text-slate-100">
                    17 United Nations Sustainable Development Goals (UN SDGs)
                  </strong>
                  .
                </p>
                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-800 bg-[#060913] p-4">
                    <p className="font-mono text-xs font-semibold text-sky-400">
                      Core Mandate
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Working cloud-deployed MVP utilizing AWS, Microsoft Azure,
                      GCP, or OCI with clear architecture and live demo.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#060913] p-4">
                    <p className="font-mono text-xs font-semibold text-violet-300">
                      Branding Hierarchy
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {EVENT_BRANDING.parentEvent} →{" "}
                      {EVENT_BRANDING.eventName} → {EVENT_BRANDING.institution}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Eligibility and Team Formation */}
            <section id="eligibility">
              <GuidelineSectionHeader
                number="02"
                title="Eligibility and Team Formation"
                subtitle="Official requirements governing student participation and team composition."
              />
              <BulletListCard items={ELIGIBILITY_RULES} numbered />
            </section>

            {/* 3. Project Domains */}
            <section id="project-domains">
              <GuidelineSectionHeader
                number="03"
                title="Project Domains"
                subtitle="All 12 official technology and application domains eligible for Cloudathon 2027."
              />
              <GuidelineAccordion
                title="View All 12 Official Project Domains"
                subtitle="Tap to expand or collapse domain list on mobile"
                defaultOpenMobile
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  {PROJECT_DOMAINS.map((domain) => (
                    <div
                      key={domain.code}
                      className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#060913]/80 p-3.5"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-sky-400">
                        <DomainIcon name={domain.iconName} className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-[11px] text-slate-500">
                          {domain.code}
                        </p>
                        <h4 className="text-sm font-semibold text-white">
                          {domain.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {domain.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </GuidelineAccordion>
            </section>

            {/* 4. General Participation Guidelines */}
            <section id="general-participation">
              <GuidelineSectionHeader
                number="04"
                title="General Participation Guidelines"
                subtitle="Mandatory cloud platform usage, UN SDG alignment, and originality standards."
              />
              <div className="space-y-4">
                <BulletListCard items={GENERAL_PARTICIPATION_RULES} />
                <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-sky-400">
                    Approved Cloud Platforms
                  </p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {CLOUD_PLATFORMS.map((platform) => (
                      <div
                        key={platform}
                        className="rounded-lg border border-slate-800 bg-[#060913] px-3.5 py-2.5 text-xs font-medium text-slate-200"
                      >
                        {platform}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Technical Guidelines */}
            <section id="technical-guidelines">
              <GuidelineSectionHeader
                number="05"
                title="Technical Guidelines"
                subtitle="Baseline engineering requirements, advanced cloud-native expectations, and resource governance."
              />
              <div className="space-y-4">
                <GuidelineAccordion
                  title="5.1 Technical Requirements"
                  subtitle="Mandatory baseline capabilities expected in every submission"
                  defaultOpenMobile
                >
                  <BulletListCard items={TECHNICAL_REQUIREMENTS} columns={2} />
                </GuidelineAccordion>

                <GuidelineAccordion
                  title="5.2 Advanced Technical Expectations"
                  subtitle="Recommended emerging technology and cloud-native patterns"
                >
                  <BulletListCard
                    items={ADVANCED_TECHNICAL_EXPECTATIONS}
                    accent="violet"
                    columns={2}
                  />
                </GuidelineAccordion>

                <GuidelineAccordion
                  title="5.3 Cloud Resource Management"
                  subtitle="Responsible cloud provisioning, secret hygiene, and quota governance"
                >
                  <BulletListCard items={CLOUD_RESOURCE_MANAGEMENT} />
                </GuidelineAccordion>
              </div>
            </section>

            {/* 6. Submission Requirements */}
            <section id="submission-requirements">
              <GuidelineSectionHeader
                number="06"
                title="Submission Requirements"
                subtitle="Required artifacts and deliverables for final evaluation."
              />
              <div className="rounded-xl border border-slate-800/90 bg-[#0b1120]/80 p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2 text-xs font-medium text-sky-300">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>
                    All deliverables must be submitted before the announced
                    deadline.
                  </span>
                </div>
                <BulletListCard
                  items={SUBMISSION_REQUIREMENTS}
                  numbered
                  columns={2}
                />
              </div>
            </section>

            {/* 7. Event Rules and Regulations */}
            <section id="event-rules">
              <GuidelineSectionHeader
                number="07"
                title="Event Rules and Regulations"
                subtitle="Binding code of conduct, originality policy, and operational rules."
              />
              <GuidelineAccordion
                title="Official Rules &amp; Compliance Policy (11 Rules)"
                subtitle="Applies to all registered teams throughout the 8-hour hackathon"
                defaultOpenMobile
              >
                <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>
                    Plagiarism, duplicate submissions, unauthorized project
                    reuse, or cloud resource misuse will result in immediate
                    disqualification.
                  </span>
                </div>
                <BulletListCard items={EVENT_RULES} numbered />
              </GuidelineAccordion>
            </section>

            {/* 8. Evaluation Stages */}
            <section id="evaluation-stages">
              <GuidelineSectionHeader
                number="08"
                title="Evaluation Stages"
                subtitle="Three progressive rounds assessing idea validation, prototype build, and live demonstration."
              />
              <div className="space-y-4">
                {EVALUATION_STAGES.map((stage) => (
                  <article
                    key={stage.round}
                    className="rounded-xl border border-slate-800/90 bg-[#0b1120]/90 p-6"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-sky-300">
                        {stage.round}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {stage.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {stage.summary}
                    </p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {stage.focusAreas.map((focus) => (
                        <div
                          key={focus}
                          className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-[#060913]/75 px-3 py-2 text-xs text-slate-300"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400"
                            aria-hidden="true"
                          />
                          <span>{focus}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 9. Evaluation Criteria */}
            <section id="evaluation-criteria">
              <GuidelineSectionHeader
                number="09"
                title="Evaluation Criteria"
                subtitle="Official 100-mark scoring rubric used by the evaluation committee."
              />

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1120]">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 bg-[#070b17]">
                        <th
                          scope="col"
                          className="px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                        >
                          Evaluation Parameter
                        </th>
                        <th
                          scope="col"
                          className="hidden px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400 sm:table-cell"
                        >
                          Weightage
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                        >
                          Marks
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {EVALUATION_CRITERIA.map((criterion) => (
                        <tr
                          key={criterion.parameter}
                          className="transition-colors hover:bg-slate-900/50"
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-white">
                              {criterion.parameter}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {criterion.summary}
                            </p>
                          </td>
                          <td className="hidden w-44 px-5 py-4 align-middle sm:table-cell">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-500"
                                style={{ width: `${criterion.marks}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-sm font-semibold text-sky-300">
                            {criterion.marks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-slate-700 bg-[#070b17]">
                        <td className="px-5 py-4 font-display text-base font-bold text-white">
                          Total
                        </td>
                        <td className="hidden px-5 py-4 font-mono text-xs text-slate-400 sm:table-cell">
                          100% Score Allocation
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-base font-bold text-white">
                          {TOTAL_EVALUATION_MARKS}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </section>

            {/* 10. Awards and Recognition */}
            <section id="awards-recognition">
              <GuidelineSectionHeader
                number="10"
                title="Awards and Recognition"
                subtitle="Six official recognition categories for outstanding teams and technical excellence."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {AWARDS_LIST.map((award) => {
                  const isTopHonor = award.tier === "Top Honors";
                  const Icon = isTopHonor ? Trophy : Award;
                  return (
                    <div
                      key={award.title}
                      className="rounded-xl border border-slate-800/90 bg-[#0b1120] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 ${
                              isTopHonor ? "text-sky-400" : "text-violet-300"
                            }`}
                            aria-hidden="true"
                          />
                          <h3 className="font-display text-base font-semibold text-white">
                            {award.title}
                          </h3>
                        </div>
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium ${
                            isTopHonor
                              ? "bg-sky-500/10 text-sky-300"
                              : "bg-violet-500/10 text-violet-300"
                          }`}
                        >
                          {award.tier}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {award.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 11. Important Instructions */}
            <section id="important-instructions">
              <GuidelineSectionHeader
                number="11"
                title="Important Instructions"
                subtitle="Operational checklist and compliance reminders for all participants."
              />
              <div className="rounded-xl border border-slate-800/90 bg-[#0b1120]/90 p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2 text-xs font-medium text-violet-300">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Please review all instructions carefully prior to arriving
                    on campus.
                  </span>
                </div>
                <BulletListCard
                  items={IMPORTANT_INSTRUCTIONS}
                  accent="violet"
                  numbered
                />
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-gradient-to-r from-[#0b1120] to-[#11102a] p-6">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Ready to participate in {EVENT_BRANDING.eventName}?
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Proceed to the team registration or PPT submission portal
                    pages.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
                  >
                    <span>Register Team</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/submit"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-900"
                  >
                    <span>Submit PPT</span>
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
