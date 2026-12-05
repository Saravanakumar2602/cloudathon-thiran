import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AwardsShowcase from "@/components/AwardsShowcase";
import SectionHeading from "@/components/SectionHeading";

export default function AwardsSection() {
  return (
    <section
      id="awards"
      className="border-b border-glacier-mist/70 bg-canvas py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Awards & Recognition"
            title="Six Official Award Categories"
          />
          <Link
            href="/guidelines#awards-recognition"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-hover"
          >
            <span>View award details</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          <AwardsShowcase />
        </div>
      </div>
    </section>
  );
}
