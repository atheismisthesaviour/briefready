"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BriefReadyLogo } from "./briefready-logo";

const NAV_LINKS = [
  { href: "/#categories", label: "Categories" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#example", label: "Example" },
  { href: "/#privacy", label: "Privacy" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-grid-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-stretch border-x border-grid-border">
        {/* Left: Brand cell */}
        <div className="flex shrink-0 items-center border-r border-grid-border px-4 sm:px-6 lg:w-1/4">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            aria-label="BriefReady Home"
          >
            <BriefReadyLogo compact />
          </Link>
        </div>

        {/* Center: Desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden flex-1 items-center justify-center gap-7 px-6 md:flex lg:gap-10"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-mono text-xs uppercase tracking-[0.08em] text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: Primary CTA + mobile toggle */}
        <div className="ml-auto flex shrink-0 items-center gap-3 border-l border-grid-border px-3 sm:px-5 lg:w-1/4 lg:justify-end">
          <Link
            href="/analyze"
            className="btn-chamfer-sm hidden items-center gap-2 bg-accent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ink sm:inline-flex"
          >
            <span>Analyze a Request</span>
            <span aria-hidden="true">→</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center border border-grid-border bg-canvas text-ink transition-colors hover:bg-surface-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
          >
            {menuOpen ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 4H14M2 8H14M2 12H14" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-grid-border bg-surface md:hidden"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col divide-y divide-grid-soft border-x border-grid-border">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-5 py-3.5 font-mono text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:bg-canvas"
              >
                {item.label}
              </Link>
            ))}
            <div className="p-4">
              <Link
                href="/analyze"
                onClick={() => setMenuOpen(false)}
                className="btn-chamfer flex w-full items-center justify-center gap-2 bg-accent px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover"
              >
                <span>Analyze a Request</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
