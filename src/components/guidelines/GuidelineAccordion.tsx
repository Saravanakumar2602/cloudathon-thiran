"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface GuidelineAccordionProps {
  title: string;
  subtitle?: string;
  defaultOpenMobile?: boolean;
  children: React.ReactNode;
}

/**
 * Collapsible accordion on mobile screens while staying expanded on tablet/desktop
 * so sticky table-of-contents anchors always reveal full content on larger viewports.
 */
export default function GuidelineAccordion({
  title,
  subtitle,
  defaultOpenMobile = false,
  children,
}: GuidelineAccordionProps) {
  const [openMobile, setOpenMobile] = useState(defaultOpenMobile);

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0b1120]/80">
      <button
        type="button"
        onClick={() => setOpenMobile((prev) => !prev)}
        aria-expanded={openMobile}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:hidden"
      >
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            openMobile ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Desktop static subsection header */}
      <div className="hidden border-b border-slate-800/80 px-6 py-4 md:block">
        <h3 className="font-display text-base font-semibold text-white">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        )}
      </div>

      <div
        className={`${
          openMobile ? "block border-t border-slate-800/80" : "hidden"
        } px-5 py-4 md:block md:border-t-0 md:px-6 md:py-5`}
      >
        {children}
      </div>
    </div>
  );
}
