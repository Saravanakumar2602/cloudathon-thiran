"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Ticket, X } from "lucide-react";
import { EVENT_BRANDING, EVENT_TICKETS_URL, NAV_LINKS } from "@/data/event";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-glacier-teal/25 bg-[#0b2a33]/95 text-glacier-ice shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Event Name */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-lg py-1 pr-2 transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
        >
          <Image
            src={EVENT_BRANDING.logos.event.src}
            alt={EVENT_BRANDING.logos.event.alt}
            width={EVENT_BRANDING.logos.event.width}
            height={EVENT_BRANDING.logos.event.height}
            priority
            unoptimized
            className="h-8 w-auto sm:h-9"
          />
          <span className="hidden h-5 w-px bg-glacier-ice/20 sm:inline-block" />
          <span className="hidden font-display text-sm font-bold tracking-wide text-white sm:inline-block">
            CLOUDATHON <span className="text-glacier-sky">2027</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex md:items-center md:gap-1">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky ${
                  active
                    ? "bg-white/15 font-semibold text-white shadow-inner"
                    : "text-glacier-ice/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5">
          <a
            href={EVENT_TICKETS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-crimson px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-crimson-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky sm:px-4 sm:text-sm"
          >
            <Ticket className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>Get Tickets</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-glacier-ice/25 bg-white/5 text-glacier-ice transition-colors hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-glacier-teal/25 bg-[#0b2a33] px-4 py-3 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-white/15 font-semibold text-white"
                        : "text-glacier-ice/85 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
