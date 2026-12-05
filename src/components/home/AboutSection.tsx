import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { CLOUD_PLATFORMS, EVENT_BRANDING } from "@/data/event";

const QUICK_REQUIREMENTS = [
  "Open to engineering students in teams of 5–6 members",
  "Unique problem statement with working cloud MVP",
  "Meaningful integration of at least one cloud platform",
  "Aligned with the 17 UN Sustainable Development Goals",
] as const;

export default function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-glacier-mist/70 bg-canvas-soft py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <SectionHeading
              eyebrow="About Cloudathon 2027"
              title="Architect, Build & Ship Live on the Cloud"
              description={`Hosted under ${EVENT_BRANDING.parentEvent} by the ${EVENT_BRANDING.department}, teams sprint from raw idea to a live, production-ready cloud MVP—combining Cloud DevOps, AI/ML, IoT, Cybersecurity, and Big Data in an intense 8-hour on-campus build.`}
            />

            <div>
              <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Supported Cloud Platforms
              </p>
              <div className="flex flex-wrap gap-2">
                {CLOUD_PLATFORMS.map((platform) => (
                  <span
                    key={platform}
                    className="rounded-lg border border-glacier-mist/80 bg-white px-3.5 py-2 font-mono text-xs font-medium text-glacier-navy shadow-sm"
                  >
                    {platform}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-glacier-mist/80 bg-white p-6 shadow-sm lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-crimson">
              Participation At A Glance
            </p>
            <ul className="mt-4 space-y-3">
              {QUICK_REQUIREMENTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-body"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-royal"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-glacier-mist/60 pt-4">
              <Link
                href="/guidelines"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-hover"
              >
                <span>Read full rules &amp; deliverables</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
