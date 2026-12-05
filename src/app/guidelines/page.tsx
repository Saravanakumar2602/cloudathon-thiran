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
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import DomainIcon from "@/components/DomainIcon";
import OfficialPptTemplateCard from "@/components/OfficialPptTemplateCard";
import PageHeader from "@/components/PageHeader";
import BulletListCard from "@/components/guidelines/BulletListCard";
import GuidelineAccordion from "@/components/guidelines/GuidelineAccordion";
import GuidelinesToc from "@/components/guidelines/GuidelinesToc";
import { getPptTemplateStatus } from "@/lib/resources";
import {
  AWARDS_LIST,
  CLOUD_PLATFORMS,
  EVALUATION_STAGES,
  EVENT_BRANDING,
  EVENT_TICKETS_URL,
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
    <div className="mb-5 border-b border-glacier-mist/80 pb-4">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-crimson">
        {eyebrow ?? `Section ${number}`}
      </p>
      <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
      )}
    </div>
  );
}

export default function GuidelinesPage() {
  const pptTemplate = getPptTemplateStatus();

  return (
    <div className="bg-canvas-soft">
      {/* Unified Page Header */}
      <PageHeader
        eyebrow={EVENT_BRANDING.fullTitle}
        eyebrowSecondary="Official Rulebook"
        title="Hackathon Guidelines & Technical Specifications"
        description={
          <>
            Official participation framework, cloud engineering standards,
            deliverables, rules, and evaluation rubric for{" "}
            <span className="font-semibold text-white">
              {EVENT_BRANDING.eventName}
            </span>{" "}
            at{" "}
            <span className="font-semibold text-white">
              {EVENT_BRANDING.institution}
            </span>{" "}
            ({EVENT_BRANDING.department}).
          </>
        }
        badges={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-ice/25 bg-white/10 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-glacier-sky" aria-hidden="true" />
              {EVENT_BRANDING.teamSizeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-ice/25 bg-white/10 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
              <Cloud className="h-3.5 w-3.5 text-glacier-sky" aria-hidden="true" />
              AWS • Azure • GCP • OCI
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-ice/25 bg-white/10 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
              <Scale className="h-3.5 w-3.5 text-glacier-sky" aria-hidden="true" />
              {TOTAL_EVALUATION_MARKS}-Mark Rubric
            </span>
          </>
        }
      />

      {/* Main Content + Sticky TOC */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="lg:grid lg:grid-cols-12 lg:gap-10">
          <GuidelinesToc />

          <div className="space-y-12 lg:col-span-9">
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
              <div className="space-y-4 rounded-2xl border border-glacier-mist/80 bg-white p-6 text-sm leading-relaxed text-ink-body shadow-sm">
                <p>
                  <strong className="text-ink">
                    {EVENT_BRANDING.fullTitle}
                  </strong>{" "}
                  is an official on-campus cloud innovation hackathon organized
                  by the{" "}
                  <strong className="text-ink">
                    {EVENT_BRANDING.department}
                  </strong>{" "}
                  at{" "}
                  <strong className="text-ink">
                    {EVENT_BRANDING.institution}
                  </strong>
                  , {EVENT_BRANDING.location}.
                </p>
                <p>
                  During the{" "}
                  <strong className="text-ink">
                    8-hour on-campus hackathon
                  </strong>
                  , student teams conceptualize, engineer, deploy, and
                  demonstrate scalable cloud-based working prototypes addressing
                  real-world problem statements aligned with the{" "}
                  <strong className="text-ink">
                    17 United Nations Sustainable Development Goals (UN SDGs)
                  </strong>
                  .
                </p>
                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-royal/20 bg-royal-soft/70 p-4">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-royal">
                      Core Mandate
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-body">
                      Working cloud-deployed MVP utilizing AWS, Microsoft Azure,
                      GCP, or OCI with clear architecture and live demo.
                    </p>
                  </div>
                  <div className="rounded-xl border border-crimson/20 bg-crimson-soft/70 p-4">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-crimson">
                      Branding Hierarchy
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-body">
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
              <div className="rounded-2xl border border-glacier-mist/80 bg-white p-5 shadow-sm sm:p-6">
                <BulletListCard items={ELIGIBILITY_RULES} numbered columns={2} />
              </div>
            </section>

            {/* 3. Project Domains */}
            <section id="project-domains">
              <GuidelineSectionHeader
                number="03"
                title="Project Domains"
                subtitle="All 12 official technology and application domains eligible for Cloudathon 2027."
              />
              <GuidelineAccordion
                title="All 12 Official Project Domains"
                subtitle="Choose one primary domain or combine tracks"
                defaultOpenMobile
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  {PROJECT_DOMAINS.map((domain) => (
                    <div
                      key={domain.code}
                      className="flex items-start gap-3 rounded-xl border border-glacier-mist/70 bg-canvas-soft p-3.5"
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-royal/25 bg-royal-soft text-royal">
                        <DomainIcon name={domain.iconName} className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-crimson">
                          {domain.code}
                        </p>
                        <h4 className="text-sm font-semibold text-ink">
                          {domain.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-ink-body">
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
              <div className="space-y-4 rounded-2xl border border-glacier-mist/80 bg-white p-5 shadow-sm sm:p-6">
                <BulletListCard items={GENERAL_PARTICIPATION_RULES} />
                <div className="border-t border-glacier-mist/60 pt-4">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-royal">
                    Approved Cloud Platforms
                  </p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {CLOUD_PLATFORMS.map((platform) => (
                      <div
                        key={platform}
                        className="rounded-xl border border-glacier-mist/70 bg-canvas-soft px-3.5 py-2.5 font-mono text-xs font-medium text-ink"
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
              <div className="rounded-2xl border border-glacier-mist/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-royal">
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
                title="Official Rules & Compliance Policy (11 Rules)"
                subtitle="Applies to all registered teams throughout the 8-hour hackathon"
                defaultOpenMobile
              >
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                  <span>
                    Plagiarism, duplicate submissions, unauthorized project
                    reuse, or cloud resource misuse will result in immediate
                    disqualification.
                  </span>
                </div>
                <BulletListCard items={EVENT_RULES} numbered columns={2} />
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
                {EVALUATION_STAGES.map((stage, index) => (
                  <article
                    key={stage.round}
                    className="rounded-2xl border border-glacier-mist/80 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-glacier-mist/60 pb-3.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-lg border border-royal/25 bg-royal-soft px-2.5 py-1 font-mono text-xs font-semibold text-royal">
                          {stage.round}
                        </span>
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {stage.title}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <span
                          className={`rounded-md border px-2 py-0.5 font-semibold ${
                            stage.mode === "Offline (On-Campus)"
                              ? "border-crimson/20 bg-crimson-soft text-crimson"
                              : "border-royal/20 bg-royal-soft/70 text-glacier-navy"
                          }`}
                        >
                          {stage.mode}
                        </span>
                        <span className="text-ink-muted">
                          {stage.dateLabel}
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-body">
                      {stage.summary}
                    </p>
                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {stage.focusAreas.map((focus) => (
                        <div
                          key={focus}
                          className="flex items-start gap-2 rounded-xl border border-glacier-mist/70 bg-canvas-soft px-3.5 py-2.5 text-xs text-ink-body"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-royal"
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

              <div className="overflow-hidden rounded-2xl border border-glacier-mist/80 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-glacier-mist/80 bg-canvas-soft">
                        <th
                          scope="col"
                          className="px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                        >
                          Evaluation Parameter
                        </th>
                        <th
                          scope="col"
                          className="hidden px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted sm:table-cell"
                        >
                          Weightage
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-right font-mono text-xs font-semibold uppercase tracking-wider text-ink"
                        >
                          Marks
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-glacier-mist/60">
                      {EVALUATION_CRITERIA.map((criterion) => (
                        <tr
                          key={criterion.parameter}
                          className="transition-colors hover:bg-canvas-soft/70"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-ink">
                              {criterion.parameter}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-body">
                              {criterion.summary}
                            </p>
                          </td>
                          <td className="hidden w-44 px-5 py-4 align-middle sm:table-cell">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-glacier-mist/50">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-royal to-crimson"
                                style={{ width: `${criterion.marks}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-sm font-semibold text-royal">
                            {criterion.marks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-glacier-mist bg-canvas-soft">
                        <td className="px-5 py-4 font-display text-base font-bold text-ink">
                          Total
                        </td>
                        <td className="hidden px-5 py-4 font-mono text-xs text-ink-muted sm:table-cell">
                          100% Score Allocation
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-base font-bold text-ink">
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
                      className="flex items-start gap-3.5 rounded-2xl border border-glacier-mist/80 bg-white p-5 shadow-sm"
                    >
                      <div
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                          isTopHonor
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : "border-crimson/20 bg-crimson-soft text-crimson"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                            isTopHonor
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-crimson/20 bg-crimson-soft text-crimson"
                          }`}
                        >
                          {award.tier}
                        </span>
                        <h3 className="mt-1.5 font-display text-base font-semibold text-ink">
                          {award.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-ink-body">
                          {award.description}
                        </p>
                      </div>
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
              <div className="rounded-2xl border border-glacier-mist/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-crimson">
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
                  columns={2}
                />
              </div>

              {/* Unified Deep Glacier CTA Card */}
              <div className="mt-8 relative overflow-hidden rounded-2xl border border-glacier-teal/30 bg-gradient-to-br from-[#0b2a33] via-[#11414d] to-[#165969] p-6 text-glacier-ice shadow-md sm:p-8">
                <div className="grid gap-5 lg:grid-cols-12 lg:items-center lg:gap-6">
                  <div className="lg:col-span-5">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-glacier-sky">
                      Next Steps
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      Ready to participate in {EVENT_BRANDING.eventName}?
                    </h3>
                    <p className="mt-1 text-sm text-glacier-ice/85">
                      Proceed to the team registration or PPT submission portal
                      pages.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center lg:col-span-7 lg:flex-nowrap lg:justify-end">
                    <a
                      href={EVENT_TICKETS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-crimson px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-crimson-dark"
                    >
                      <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Get Tickets</span>
                    </a>
                    <Link
                      href="/register"
                      className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-glacier-sky px-3.5 py-2.5 text-sm font-semibold text-glacier-ink shadow-sm transition-colors hover:bg-glacier-ice"
                    >
                      <span>Register Team</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/submit"
                      className="col-span-2 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-glacier-ice/35 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-glacier-sky hover:bg-white/15 sm:col-auto"
                    >
                      <span>Submit PPT</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
