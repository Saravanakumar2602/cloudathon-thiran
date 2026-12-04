"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Ticket, X } from "lucide-react";
import { EVENT_BRANDING, EVENT_TICKETS_URL, NAV_LINKS } from "@/data/event";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActiveRoute(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Branding hierarchy: THIRAN 2027 -> CLOUDATHON -> Sri Eshwar College of Engineering */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <Image
              src={EVENT_BRANDING.logos.institution.src}
              alt={EVENT_BRANDING.logos.institution.alt}
              width={112}
              height={34}
              unoptimized
              className="h-8 w-auto rounded border border-slate-800/80 bg-slate-900/60"
            />
            <Image
              src={EVENT_BRANDING.logos.event.src}
              alt={EVENT_BRANDING.logos.event.alt}
              width={112}
              height={34}
              unoptimized
              className="h-8 w-auto rounded border border-slate-800/80 bg-slate-900/60"
            />
          </div>

          <div className="min-w-0 border-slate-800 sm:border-l sm:pl-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
              <span>{EVENT_BRANDING.parentEvent}</span>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="text-violet-300">CLOUDATHON</span>
            </div>
            <p className="truncate text-xs font-medium text-slate-300 transition-colors group-hover:text-white">
              {EVENT_BRANDING.institution}
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = isActiveRoute(item.href);
            const isRegister = item.href === "/register";

            if (isRegister) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`ml-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-sky-500/40 bg-sky-500/10 text-sky-300 hover:border-sky-400/70 hover:bg-sky-500/20 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? "bg-slate-800/80 text-white ring-1 ring-slate-700/80"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <a
            href={EVENT_TICKETS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 py-2 text-sm font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            <span>Get Tickets</span>
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-200 transition-colors hover:border-slate-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-slate-800/80 bg-[#070b17] px-4 py-4 md:hidden"
        >
          <div className="mb-3 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Image
              src={EVENT_BRANDING.logos.institution.src}
              alt={EVENT_BRANDING.logos.institution.alt}
              width={112}
              height={34}
              unoptimized
              className="h-7 w-auto rounded border border-slate-800 bg-slate-900/60"
            />
            <Image
              src={EVENT_BRANDING.logos.event.src}
              alt={EVENT_BRANDING.logos.event.alt}
              width={112}
              height={34}
              unoptimized
              className="h-7 w-auto rounded border border-slate-800 bg-slate-900/60"
            />
          </div>
          <ul className="space-y-1.5">
            {NAV_LINKS.map((item) => {
              const active = isActiveRoute(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30"
                        : "text-slate-300 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-1">
              <a
                href={EVENT_TICKETS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Get Tickets</span>
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
