import React from "react";
import Link from "next/link";
import { BriefReadyLogo } from "./briefready-logo";
import { SquareMarker } from "./grid-decor";

export function SiteFooter() {
  return (
    <footer className="bg-surface">
      {/* Upper 4-column structural footer */}
      <div className="grid grid-cols-1 divide-y divide-grid-border border-b border-grid-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-6 sm:border-b sm:border-r sm:border-grid-border lg:border-b-0 lg:border-r-0 lg:p-8">
          <BriefReadyLogo compact />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
            Structured project-brief drafting for freelance web developers and
            small teams.
          </p>
        </div>

        <div className="p-6 sm:border-b sm:border-grid-border lg:border-b-0 lg:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-subtle">
            Navigation
          </p>
          <ul className="mt-4 space-y-2.5 font-mono text-xs text-ink">
            <li>
              <Link href="/#categories" className="hover:text-accent-hover transition-colors">
                Four Categories
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="hover:text-accent-hover transition-colors">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/#example" className="hover:text-accent-hover transition-colors">
                Static Preview
              </Link>
            </li>
            <li>
              <Link href="/#privacy" className="hover:text-accent-hover transition-colors">
                Privacy Principles
              </Link>
            </li>
          </ul>
        </div>

        <div className="p-6 sm:border-r sm:border-grid-border lg:border-r-0 lg:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-subtle">
            Round 1 Scope
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink-muted">
            <li>Website Development only</li>
            <li>Deterministic, rule-based logic (planned)</li>
            <li>No accounts, database, or AI APIs</li>
          </ul>
        </div>

        <div className="flex flex-col justify-between p-6 lg:p-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-subtle">
              Workspace
            </p>
            <p className="mt-4 text-sm text-ink-muted">
              Phase 1 landing page preview. Analyzer workspace is scheduled next.
            </p>
          </div>
          <div className="mt-5">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-ink underline decoration-grid-border underline-offset-4 transition-colors hover:decoration-accent"
            >
              <span>Open /analyze</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Meta strip */}
      <div className="flex flex-col gap-2 border-b border-grid-border bg-canvas px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <span>BriefReady — Round 1 Build (Phase 1)</span>
        <span>Website Development Briefing Tool</span>
      </div>

      {/* Restrained oversized typographic closing strip */}
      <div className="relative overflow-hidden bg-surface px-4 py-8 sm:px-8 sm:py-10">
        <SquareMarker className="absolute top-3 left-3" />
        <SquareMarker className="absolute right-3 bottom-3" />
        <p
          aria-hidden="true"
          className="text-center font-display text-[clamp(2.5rem,9vw,6.25rem)] font-bold uppercase leading-[0.88] tracking-[0.1em] text-ink select-none"
        >
          BRIEFREADY
        </p>
      </div>
    </footer>
  );
}
