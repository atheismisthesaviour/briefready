import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CornerBrackets, SquareMarker } from "@/components/grid-decor";

export const metadata: Metadata = {
  title: "Analyze Workspace (Coming Next) — BriefReady",
  description:
    "Temporary placeholder for the BriefReady website-development request analyzer workspace.",
};

export default function AnalyzePlaceholderPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col border-x border-grid-border">
        <main
          id="main-content"
          className="flex flex-1 flex-col justify-center border-b border-grid-border px-6 py-16 sm:px-10 lg:px-16"
        >
          <div className="relative mx-auto w-full max-w-3xl border border-grid-border bg-surface p-8 sm:p-12">
            <CornerBrackets size="md" color="muted" />

            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              <SquareMarker tone="accent" />
              <span>Phase 1 Placeholder · Route /analyze</span>
            </p>

            <h1 className="mt-4 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold uppercase leading-[1.05] text-ink">
              Analyzer Workspace Coming Next
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
              This route is reserved for the browser-only BriefReady workspace,
              where you will paste a website-development client request, inspect
              exact quotations, and edit your project brief.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-px border border-grid-border bg-grid-border sm:grid-cols-3">
              <div className="bg-canvas p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                  Phase 2
                </p>
                <p className="mt-1 font-mono text-xs text-ink">
                  Rule-based logic &amp; data types
                </p>
              </div>
              <div className="bg-canvas p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                  Phase 3
                </p>
                <p className="mt-1 font-mono text-xs text-ink">
                  Interactive /analyze UI
                </p>
              </div>
              <div className="bg-canvas p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                  Phase 4
                </p>
                <p className="mt-1 font-mono text-xs text-ink">
                  Editable brief &amp; checklist
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="btn-chamfer inline-flex items-center gap-2 bg-accent px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover"
              >
                <span aria-hidden="true">←</span>
                <span>Back to Landing Page</span>
              </Link>
              <Link
                href="/#example"
                className="inline-flex items-center gap-2 border border-grid-border bg-canvas px-5 py-3 font-mono text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:bg-surface-strong"
              >
                <span>View Static Preview</span>
              </Link>
            </div>
          </div>
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
