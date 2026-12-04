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
    <div className="rounded-2xl border border-glacier-mist/80 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpenMobile((prev) => !prev)}
        aria-expanded={openMobile}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:hidden"
      >
        <div>
          <h3 className="font-display text-base font-semibold text-ink">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform ${
            openMobile ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Desktop static subsection header */}
      <div className="hidden border-b border-glacier-mist/70 px-6 py-4 md:block">
        <h3 className="font-display text-base font-semibold text-ink">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
        )}
      </div>

      <div
        className={`${
          openMobile ? "block border-t border-glacier-mist/70" : "hidden"
        } px-5 py-4 md:block md:border-t-0 md:px-6 md:py-5`}
      >
        {children}
      </div>
    </div>
  );
}
