import { Cloud, Compass, Layers, ShieldCheck } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { CLOUD_PLATFORMS, EVENT_BRANDING } from "@/data/event";

const ABOUT_PILLARS = [
  {
    icon: Cloud,
    title: "Cloud-First Engineering",
    description:
      "Every participating team designs and deploys its prototype using industry-standard cloud infrastructure and managed services.",
  },
  {
    icon: Layers,
    title: "Scalable Architecture",
    description:
      "Solutions emphasize clean API design, modular services, reliability, observability, and cloud-native storage patterns.",
  },
  {
    icon: Compass,
    title: "Real-World Impact & UN SDGs",
    description:
      "Projects address validated practical challenges aligned with at least one of the 17 United Nations Sustainable Development Goals.",
  },
  {
    icon: ShieldCheck,
    title: "Security & Responsible Tech",
    description:
      "Participants apply authentication, data encryption, ethical AI standards, and proper attribution across datasets and libraries.",
  },
] as const;

export default function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-slate-800/80 bg-[#070b17] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-5">
            <SectionHeading
              eyebrow="About Cloudathon"
              title="Engineering Scalable Cloud Solutions for Real-World Challenges"
              description={`Organized as part of ${EVENT_BRANDING.parentEvent} by the ${EVENT_BRANDING.department} at ${EVENT_BRANDING.institution}, Cloudathon 2027 challenges engineering students to move beyond slideware and deploy working cloud prototypes under an intensive 8-hour on-campus format.`}
            />

            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-violet-300">
                Eligible Cloud Platforms
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Every project must meaningfully utilize at least one of the
                following cloud ecosystems:
              </p>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CLOUD_PLATFORMS.map((platform) => (
                  <li
                    key={platform}
                    className="rounded-lg border border-slate-800/90 bg-[#060913] px-3 py-2 text-xs font-medium text-slate-200"
                  >
                    {platform}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {ABOUT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="rounded-xl border border-slate-800/90 bg-[#0b1120]/85 p-6 transition-colors hover:border-slate-700"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
