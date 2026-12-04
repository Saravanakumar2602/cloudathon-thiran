"use client";

import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import { GUIDELINES_TOC } from "@/data/guidelines";

export default function GuidelinesToc() {
  const [activeId, setActiveId] = useState<string>(GUIDELINES_TOC[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    const elements = GUIDELINES_TOC.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -68% 0px",
        threshold: 0.01,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Mobile Jump Menu */}
      <div className="mb-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex w-full items-center justify-between rounded-2xl border border-glacier-mist/80 bg-white px-4 py-3 text-left text-sm font-medium text-ink shadow-sm transition-colors hover:border-royal/40"
        >
          <span className="flex items-center gap-2">
            <List className="h-4 w-4 text-royal" aria-hidden="true" />
            <span>Jump to Guideline Section</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-ink-muted transition-transform ${
              mobileTocOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {mobileTocOpen && (
          <nav
            aria-label="Guidelines mobile table of contents"
            className="mt-2 rounded-2xl border border-glacier-mist/80 bg-white p-3 shadow-sm"
          >
            <ul className="grid gap-1 sm:grid-cols-2">
              {GUIDELINES_TOC.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={() => setMobileTocOpen(false)}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${
                        isActive
                          ? "bg-royal-soft font-semibold text-royal"
                          : "text-ink-body hover:bg-canvas-soft hover:text-ink"
                      }`}
                    >
                      <span className="font-mono text-[11px] text-ink-muted">
                        {item.number}
                      </span>
                      <span>{item.title}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>

      {/* Desktop Sticky Sidebar TOC */}
      <aside className="hidden lg:col-span-3 lg:block">
        <nav
          aria-label="Guidelines table of contents"
          className="sticky top-24 rounded-2xl border border-glacier-mist/80 bg-white p-4 shadow-sm"
        >
          <p className="px-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-ink-muted">
            Contents
          </p>
          <ul className="mt-3 space-y-1 border-l border-glacier-mist/80">
            {GUIDELINES_TOC.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`-ml-px flex items-start gap-2.5 border-l-2 py-1.5 pl-3 pr-2 text-xs leading-snug transition-colors ${
                      isActive
                        ? "border-royal font-semibold text-royal"
                        : "border-transparent text-ink-body hover:border-glacier-mist hover:text-ink"
                    }`}
                  >
                    <span className="font-mono text-[11px] text-ink-muted">
                      {item.number}
                    </span>
                    <span>{item.title}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
