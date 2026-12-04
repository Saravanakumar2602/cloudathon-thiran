import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Clock,
  Download,
  GitBranch,
  Layers,
  Lock,
  Server,
  Ticket,
} from "lucide-react";
import BrandLogos from "@/components/BrandLogos";
import { EVENT_BRANDING, EVENT_TICKETS_URL } from "@/data/event";
import type { PptTemplateStatus } from "@/lib/resources";

const CLOUD_NODES = [
  { label: "AWS", role: "Cloud Provider" },
  { label: "Azure", role: "Cloud Provider" },
  { label: "GCP", role: "Cloud Provider" },
  { label: "OCI", role: "Cloud Provider" },
] as const;

const ARCHITECTURE_LAYERS = [
  {
    icon: Layers,
    title: "API & Microservices Layer",
    detail: "Serverless, containers, API-driven services",
  },
  {
    icon: Server,
    title: "AI/ML, IoT & Data Pipelines",
    detail: "Streaming, inference, cloud-native databases",
  },
  {
    icon: Lock,
    title: "Security & Observability",
    detail: "Auth, encryption, logging, monitoring",
  },
  {
    icon: GitBranch,
    title: "Versioned Cloud MVP",
    detail: "GitHub repository + live deployed endpoint",
  },
] as const;

interface HeroSectionProps {
  pptTemplate: PptTemplateStatus;
}

export default function HeroSection({ pptTemplate }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 bg-[#060913]">
      {/* Subtle ambient lighting + grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-1/5 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Primary Hero Copy */}
          <div className="animate-fade-up space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-[#0b1120]/90 px-3.5 py-2 text-xs text-slate-300">
              <span className="font-mono font-semibold uppercase tracking-[0.14em] text-sky-400">
                {EVENT_BRANDING.parentEvent}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <span className="font-medium text-white">
                {EVENT_BRANDING.institution}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <span className="text-slate-400">{EVENT_BRANDING.department}</span>
            </div>

            <BrandLogos />

            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                {EVENT_BRANDING.fullTitle}
              </h1>
              <p className="mt-3 font-display text-lg font-medium tracking-wide text-sky-300 sm:text-xl">
                {EVENT_BRANDING.tagline}
              </p>
            </div>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              Official cloud technology hackathon hosted by the{" "}
              <span className="font-medium text-slate-100">
                {EVENT_BRANDING.department}
              </span>{" "}
              at{" "}
              <span className="font-medium text-slate-100">
                {EVENT_BRANDING.institution}
              </span>
              , {EVENT_BRANDING.location}. Student teams architect, secure, and
              deploy working cloud-native prototypes that solve real-world
              challenges aligned with the UN Sustainable Development Goals.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/guidelines"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Explore Guidelines</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-violet-400/60 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span>Register Your Team</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={EVENT_TICKETS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Ticket className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>Get Tickets</span>
              </a>
            </div>

            {/* Above-the-fold Official PPT Template Quick Download */}
            <div className="pt-1">
              {pptTemplate.available && pptTemplate.href ? (
                <a
                  href={pptTemplate.href}
                  download={pptTemplate.downloadFilename}
                  className="inline-flex flex-wrap items-center gap-2.5 rounded-lg border border-orange-500/35 bg-orange-500/10 px-4 py-2.5 text-xs font-medium text-orange-200 transition-colors hover:border-orange-400/60 hover:bg-orange-500/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                >
                  <Download className="h-4 w-4 text-orange-300" aria-hidden="true" />
                  <span className="font-semibold text-white">
                    Download PPT Template
                  </span>
                  <span className="text-orange-200/80">
                    • Official Deck (Max {pptTemplate.maxSlides} Slides)
                  </span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>Official PPT Template: Coming Soon</span>
                </span>
              )}
            </div>
          </div>

          {/* Structured Cloud-Technology Blueprint Visual */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-800 bg-[#0b1120]/95 p-5 shadow-2xl sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
                    <Cloud className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                      Cloud Deployment Blueprint
                    </p>
                    <p className="text-xs text-slate-400">
                      {EVENT_BRANDING.eventName} Reference Stack
                    </p>
                  </div>
                </div>
                <span className="rounded border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                  MVP Ready
                </span>
              </div>

              {/* Supported Cloud Layer */}
              <div className="mt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                  Target Cloud Platforms
                </p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {CLOUD_NODES.map((node) => (
                    <div
                      key={node.label}
                      className="rounded-lg border border-slate-800 bg-[#060913] px-2.5 py-2 text-center"
                    >
                      <p className="font-mono text-xs font-semibold text-sky-300">
                        {node.label}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">Cloud</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Architecture Stack Nodes */}
              <div className="mt-4 space-y-2.5">
                {ARCHITECTURE_LAYERS.map((layer) => {
                  const Icon = layer.icon;
                  return (
                    <div
                      key={layer.title}
                      className="flex items-start gap-3 rounded-lg border border-slate-800/90 bg-[#060913]/80 p-3"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900 text-sky-400">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-100">
                          {layer.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {layer.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Key Structural Parameters */}
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-4 text-center">
                <div>
                  <p className="font-mono text-sm font-bold text-white">8 Hrs</p>
                  <p className="text-[11px] text-slate-400">On-Campus</p>
                </div>
                <div className="border-x border-slate-800/80">
                  <p className="font-mono text-sm font-bold text-white">4–6</p>
                  <p className="text-[11px] text-slate-400">Team Size</p>
                </div>
                <div>
                  <p className="font-mono text-sm font-bold text-white">12</p>
                  <p className="text-[11px] text-slate-400">Domains</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
