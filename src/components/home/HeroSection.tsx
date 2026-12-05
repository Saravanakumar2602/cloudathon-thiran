import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Ticket } from "lucide-react";
import { EVENT_TICKETS_URL } from "@/data/event";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[540px] items-center overflow-hidden border-b border-glacier-teal/25 bg-[#061d26] text-glacier-ice sm:min-h-[580px] lg:min-h-[calc(100svh-4rem)] lg:max-h-[760px]">
      {/* Full-bleed background visual from public/images/Bg image.png */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/Bg image.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] lg:object-center"
        />
        {/* Left-side dark gradient scrim for crisp typography contrast */}
        <div className="absolute inset-0 bg-[#051a22]/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#051a22]/90 lg:via-[#061d26]/65 lg:via-45% lg:to-transparent" />
        {/* Subtle vertical edge fade */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#051a22]/35 via-transparent to-[#051a22]/55" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-16">
        <div className="animate-fade-up max-w-2xl space-y-6">
          <div className="space-y-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-glacier-sky sm:text-sm">
              Sri Eshwar - Thiran
            </p>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              CLOUDATHON <span className="text-glacier-sky">2027</span>
            </h1>

            <p className="flex flex-wrap items-center gap-x-6 gap-y-1 font-display text-xl font-semibold leading-snug text-glacier-sky sm:text-2xl">
              <span>Code</span>
              <span>Connect</span>
              <span>Conquer the Cloud</span>
            </p>

            <p className="max-w-xl text-sm leading-[1.7] text-glacier-ice/90 sm:text-base sm:leading-[1.75]">
              A competitive cloud computing hackathon where participants
              design, develop and deploy innovative cloud-based solutions,
              leveraging modern cloud technologies, scalable architectures and
              DevOps practices to solve real-world challenges.
            </p>
          </div>

          <div className="space-y-3 pt-2">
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
      </div>
    </section>
  );
}
