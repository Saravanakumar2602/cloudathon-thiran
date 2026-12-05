import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Cloud,
  Download,
  FileText,
  Layers,
  Ticket,
  Users,
} from "lucide-react";
import { EVENT_BRANDING, EVENT_TICKETS_URL } from "@/data/event";
import type { PptTemplateStatus } from "@/lib/resources";

const HERO_METRICS = [
  {
    value: "8 Hours",
    label: "On-Campus Hackathon",
    icon: Clock,
    accent: "text-royal bg-royal-soft border-royal/25",
  },
  {
    value: "5–6 Members",
    label: "Per Student Team",
    icon: Users,
    accent: "text-crimson bg-crimson-soft border-crimson/25",
  },
  {
    value: "AWS · Azure · GCP · OCI",
    label: "Approved Cloud Platforms",
    icon: Cloud,
    accent: "text-glacier-navy bg-glacier-ice border-glacier-teal/30",
  },
  {
    value: "13 Domains",
    label: "17 UN SDG Aligned",
    icon: Layers,
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
] as const;

interface HeroSectionProps {
  pptTemplate: PptTemplateStatus;
}

export default function HeroSection({ pptTemplate }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-glacier-teal/25 bg-[#061d26] text-glacier-ice">
      {/* Full-bleed atmospheric cloud infrastructure backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/Bg image.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] lg:object-center"
        />
        <div className="absolute inset-0 bg-[#051a22]/72 lg:bg-gradient-to-r lg:from-[#051a22]/92 lg:via-[#061d26]/70 lg:to-[#051a22]/45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#051a22]/35 via-transparent to-[#051a22]/60" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Left Column: Thiran Logo Lockup, Title & Primary Actions */}
          <div className="animate-fade-up flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex justify-center sm:justify-start">
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-glacier-sky/30 bg-[#051a22]/70 px-3.5 py-1.5 text-xs shadow-sm backdrop-blur-md sm:justify-start">
                  <span className="font-mono font-semibold uppercase tracking-[0.14em] text-glacier-sky">
                    {EVENT_BRANDING.department}
                  </span>
                  <span className="text-glacier-ice/40" aria-hidden="true">
                    •
                  </span>
                  <span className="font-medium text-white">
                    {EVENT_BRANDING.institution}
                  </span>
                </div>
              </div>

              <div>
                <div className="mb-3 flex justify-center sm:justify-start">
                  <Image
                    src={EVENT_BRANDING.logos.event.src}
                    alt={EVENT_BRANDING.logos.event.alt}
                    width={EVENT_BRANDING.logos.event.width}
                    height={EVENT_BRANDING.logos.event.height}
                    priority
                    unoptimized
                    className="h-16 w-auto sm:h-20 [filter:drop-shadow(0_4px_14px_rgba(5,26,34,0.65))]"
                  />
                </div>

                <h1 className="text-center font-display text-3xl font-bold tracking-tight text-white sm:text-left sm:text-4xl lg:text-[3.1rem] lg:leading-[1.08]">
                  <span className="sr-only">{EVENT_BRANDING.parentEvent} – </span>
                  CLOUDATHON <span className="text-glacier-sky">2027</span>
                </h1>

                <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-display text-lg font-semibold text-glacier-sky sm:justify-start sm:text-xl">
                  <span>Code</span>
                  <span className="text-glacier-ice/40" aria-hidden="true">•</span>
                  <span>Connect</span>
                  <span className="text-glacier-ice/40" aria-hidden="true">•</span>
                  <span>Conquer the Cloud</span>
                </p>

                <p className="mt-3 max-w-xl text-center text-sm leading-relaxed text-glacier-ice/90 sm:text-left sm:text-base">
                  A competitive cloud computing hackathon where participants
                  design, develop and deploy innovative cloud-based solutions,
                  leveraging modern cloud technologies, scalable architectures and
                  DevOps practices to solve real-world challenges.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                <Link
                  href="/guidelines"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-glacier-ice/35 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition-colors hover:border-glacier-sky hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
                >
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Explore Guidelines</span>
                </Link>
                <a
                  href={EVENT_TICKETS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-crimson-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
                >
                  <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Get Tickets</span>
                </a>
                <Link
                  href="/register"
                  className="col-span-2 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-glacier-sky px-4 py-2.5 text-sm font-semibold text-glacier-ink shadow-sm transition-colors hover:bg-glacier-ice focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky sm:col-auto"
                >
                  <span>Register Your Team</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-glacier-sky/95 sm:items-center">
                <Ticket
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-glacier-sky sm:mt-0"
                  aria-hidden="true"
                />
                <span>
                  Note: Each member in a team is required to purchase an
                  individual ticket.
                </span>
              </p>
            </div>
          </div>

          {/* Right Column: White Frosted-Glass Event Snapshot & Official PPT Template */}
          <div className="flex lg:col-span-5">
            <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-white/60 bg-white/80 p-5 text-ink shadow-[0_24px_60px_-15px_rgba(5,26,34,0.55),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-glacier-ink/10 pb-3.5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-crimson">
                  Event Snapshot
                </p>
                <span className="rounded-full border border-emerald-300/70 bg-emerald-50/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                  28 Jan 2027 • Finale
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {HERO_METRICS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex flex-col justify-between rounded-xl border border-white/90 bg-white/80 p-3.5 shadow-sm backdrop-blur-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${item.accent}`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <p className="font-mono text-xs font-bold leading-snug tracking-tight text-ink">
                          {item.value}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                          {item.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Integrated Official PPT Template Action */}
              <div className="mt-4 rounded-xl border border-white/90 bg-white/80 p-4 shadow-sm backdrop-blur-md">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-royal/25 bg-royal-soft text-royal">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink">
                      Official Presentation Deck
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Max {pptTemplate.maxSlides} slides • Required for Round 1 &amp; Final
                    </p>
                  </div>
                </div>

                {pptTemplate.available && pptTemplate.href ? (
                  <a
                    href={pptTemplate.href}
                    download={pptTemplate.downloadFilename}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-glacier-ink px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-glacier-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-royal"
                  >
                    <Download className="h-3.5 w-3.5 text-glacier-sky" aria-hidden="true" />
                    <span>Download PPT Template</span>
                    {pptTemplate.fileSizeLabel && (
                      <span className="font-mono text-[11px] text-glacier-sky">
                        ({pptTemplate.fileSizeLabel})
                      </span>
                    )}
                  </a>
                ) : (
                  <div className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-glacier-mist bg-white/80 px-4 py-2 text-xs font-medium text-ink-muted">
                    <Clock className="h-3.5 w-3.5 text-royal" aria-hidden="true" />
                    <span>Official PPT Template: Coming Soon</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
