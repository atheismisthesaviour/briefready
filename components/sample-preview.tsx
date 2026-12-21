import React from "react";
import { CornerBrackets, SquareMarker } from "./grid-decor";

/**
 * Exact sample client request for a website-development project.
 * Every quotation and character offset below is verified against this string.
 */
const SAMPLE_MESSAGE =
  "Hi, we need a new 5-page website for our furniture studio before our spring launch. It must include a project gallery, a contact form, and a mobile-friendly layout. We want it to feel modern and clean, maybe with a journal section later. No online store or checkout is needed for now.";

interface SampleQuote {
  label: string;
  category: "confirmed" | "unclear" | "excluded";
  quote: string;
  start: number;
  end: number;
  note: string;
}

const SAMPLE_QUOTES: SampleQuote[] = [
  {
    label: "Core Deliverable",
    category: "confirmed",
    quote: "a new 5-page website",
    start: 12,
    end: 32,
    note: "Explicit scope and page count.",
  },
  {
    label: "Required Features",
    category: "confirmed",
    quote: "a project gallery, a contact form, and a mobile-friendly layout",
    start: 100,
    end: 163,
    note: "Explicit mandatory functionality.",
  },
  {
    label: "Timeline",
    category: "unclear",
    quote: "before our spring launch",
    start: 58,
    end: 82,
    note: "No exact calendar date specified.",
  },
  {
    label: "Visual Direction",
    category: "unclear",
    quote: "modern and clean",
    start: 184,
    end: 200,
    note: "Subjective wording — needs reference examples.",
  },
  {
    label: "Conditional Future Scope",
    category: "unclear",
    quote: "maybe with a journal section later",
    start: 202,
    end: 236,
    note: "Deferred / conditional requirement.",
  },
  {
    label: "Out of Scope",
    category: "excluded",
    quote: "No online store or checkout is needed for now.",
    start: 238,
    end: 284,
    note: "Explicitly excluded from this phase.",
  },
];

const MISSING_ITEMS = [
  "Estimated budget range",
  "Exact launch date & milestones",
  "Who supplies text copy and studio photos",
  "Domain, hosting, and CMS preference",
  "Included revision rounds",
];

const DELIVERABLES = [
  { item: "5-page responsive website layout", status: "Confirmed" },
  { item: "Filterable or curated project gallery", status: "Confirmed" },
  { item: "Client inquiry contact form", status: "Confirmed" },
  { item: "Journal / blog section decision", status: "Needs confirm" },
];

const QUESTIONS = [
  "What exact calendar date is your spring launch target?",
  "Can you share 2–3 websites whose layout feels right for your studio?",
  "Will you provide final copy and project photos before design begins?",
];

/**
 * Compact, high-contrast product preview placed inside the Hero section.
 * Purely static for Phase 1.
 */
export function HeroProductPreview() {
  return (
    <div className="relative h-full bg-surface p-5 sm:p-7">
      <CornerBrackets size="sm" color="muted" />

      <div className="relative border border-grid-border bg-surface-strong">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-grid-border bg-contrast px-4 py-2.5 text-surface">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
            <SquareMarker tone="accent" />
            <span>Oak &amp; Linen Studio — Request Brief</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-surface/70">
            Static Sample
          </span>
        </div>

        {/* Raw input strip */}
        <div className="border-b border-grid-border bg-canvas/55 px-4 py-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-subtle">
            Client Message (Excerpt)
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink">
            &ldquo;We need{" "}
            <mark className="bg-confirmed-bg px-1 py-0.5 text-confirmed-fg">
              a new 5-page website
            </mark>{" "}
            <mark className="bg-unclear-bg px-1 py-0.5 text-unclear-fg">
              before our spring launch
            </mark>
            . It must include a project gallery, a contact form, and a
            mobile-friendly layout.{" "}
            <mark className="bg-excluded-bg px-1 py-0.5 text-excluded-fg">
              No online store or checkout is needed for now.
            </mark>
            &rdquo;
          </p>
        </div>

        {/* Structured output snapshot */}
        <div className="grid grid-cols-1 divide-y divide-grid-soft sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {/* Confirmed */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-confirmed-fg">
                <span className="h-2 w-2 bg-confirmed-dot" aria-hidden="true" />
                Confirmed
              </span>
              <span className="font-mono text-[10px] text-ink-subtle">chars 12–32</span>
            </div>
            <p className="mt-2 border-l-2 border-confirmed-dot pl-2.5 font-mono text-[11px] leading-relaxed text-ink">
              &ldquo;a new 5-page website&rdquo;
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Plus gallery, contact form, and mobile layout.
            </p>
          </div>

          {/* Unclear */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-unclear-fg">
                <span className="h-2 w-2 bg-unclear-dot" aria-hidden="true" />
                Unclear
              </span>
              <span className="font-mono text-[10px] text-ink-subtle">3 flags</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink">
              &ldquo;spring launch&rdquo; lacks a fixed date; &ldquo;modern and
              clean&rdquo; needs visual references; journal deferred.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-grid-soft border-t border-grid-soft sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {/* Missing */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-missing-fg">
                <span className="h-2 w-2 bg-missing-dot" aria-hidden="true" />
                Missing
              </span>
              <span className="font-mono text-[10px] text-ink-subtle">5 gaps</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Budget range, content owner, hosting, domain, revision rounds.
            </p>
          </div>

          {/* Excluded */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-excluded-fg">
                <span className="h-2 w-2 bg-excluded-dot" aria-hidden="true" />
                Excluded
              </span>
              <span className="font-mono text-[10px] text-ink-subtle">chars 238–284</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted line-through decoration-excluded-dot/60">
              Online store or checkout flow
            </p>
          </div>
        </div>

        {/* Bottom status bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-grid-border bg-surface px-4 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
          <span>Project Type: Website Development</span>
          <span>Illustrative Preview Only</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Full-width illustrative transformation section (#example).
 * Demonstrates exact quotes, character offsets, brief summary, deliverables, and questions.
 */
export function ExampleTransformationPreview() {
  return (
    <div className="grid grid-cols-1 divide-y divide-grid-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
      {/* Left: Original client request */}
      <div className="flex flex-col justify-between bg-surface p-6 lg:col-span-5 lg:p-8">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-grid-soft pb-3">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
              <SquareMarker tone="ink" />
              <span>Input — Client Email</span>
            </span>
            <span className="font-mono text-[11px] text-ink-subtle">
              {SAMPLE_MESSAGE.length} chars
            </span>
          </div>

          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-subtle">
            Subject: New website for Oak &amp; Linen Studio
          </p>

          {/* Highlighted inline message with exact verified slices */}
          <blockquote className="mt-3 border border-grid-border bg-surface-strong p-5 text-[15px] leading-7 text-ink">
            <span>{SAMPLE_MESSAGE.slice(0, 12)}</span>
            <mark className="bg-confirmed-bg px-0.5 text-confirmed-fg">
              {SAMPLE_MESSAGE.slice(12, 32)}
            </mark>
            <span>{SAMPLE_MESSAGE.slice(32, 58)}</span>
            <mark className="bg-unclear-bg px-0.5 text-unclear-fg">
              {SAMPLE_MESSAGE.slice(58, 82)}
            </mark>
            <span>{SAMPLE_MESSAGE.slice(82, 100)}</span>
            <mark className="bg-confirmed-bg px-0.5 text-confirmed-fg">
              {SAMPLE_MESSAGE.slice(100, 163)}
            </mark>
            <span>{SAMPLE_MESSAGE.slice(163, 184)}</span>
            <mark className="bg-unclear-bg px-0.5 text-unclear-fg">
              {SAMPLE_MESSAGE.slice(184, 200)}
            </mark>
            <span>{SAMPLE_MESSAGE.slice(200, 202)}</span>
            <mark className="bg-unclear-bg px-0.5 text-unclear-fg">
              {SAMPLE_MESSAGE.slice(202, 236)}
            </mark>
            <span>{SAMPLE_MESSAGE.slice(236, 238)}</span>
            <mark className="bg-excluded-bg px-0.5 text-excluded-fg">
              {SAMPLE_MESSAGE.slice(238, 284)}
            </mark>
          </blockquote>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.08em]">
            <span className="inline-flex items-center gap-1.5 bg-confirmed-bg px-2 py-1 text-confirmed-fg">
              <span className="h-1.5 w-1.5 bg-confirmed-dot" aria-hidden="true" />
              Confirmed Quote
            </span>
            <span className="inline-flex items-center gap-1.5 bg-unclear-bg px-2 py-1 text-unclear-fg">
              <span className="h-1.5 w-1.5 bg-unclear-dot" aria-hidden="true" />
              Unclear / Conditional
            </span>
            <span className="inline-flex items-center gap-1.5 bg-excluded-bg px-2 py-1 text-excluded-fg">
              <span className="h-1.5 w-1.5 bg-excluded-dot" aria-hidden="true" />
              Excluded
            </span>
          </div>
        </div>

        {/* Missing summary card tucked underneath */}
        <div className="mt-6 border border-grid-border bg-canvas/70 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-missing-fg">
              <span className="h-2 w-2 bg-missing-dot" aria-hidden="true" />
              Missing Information
            </span>
            <span className="font-mono text-[10px] text-ink-subtle">
              {MISSING_ITEMS.length} items
            </span>
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-ink-muted">
            {MISSING_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-missing-dot" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right: Structured breakdown + Brief & Deliverables preview */}
      <div className="flex flex-col divide-y divide-grid-border bg-surface-strong lg:col-span-7">
        {/* Evidence list */}
        <div className="p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-grid-soft pb-3">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
              <SquareMarker tone="accent" />
              <span>Extracted Findings with Source Offsets</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
              Exact verbatim quotes
            </span>
          </div>

          <div className="mt-4 divide-y divide-grid-soft border border-grid-soft">
            {SAMPLE_QUOTES.map((entry) => {
              const badgeStyle =
                entry.category === "confirmed"
                  ? "bg-confirmed-bg text-confirmed-fg"
                  : entry.category === "unclear"
                    ? "bg-unclear-bg text-unclear-fg"
                    : "bg-excluded-bg text-excluded-fg";
              const dotStyle =
                entry.category === "confirmed"
                  ? "bg-confirmed-dot"
                  : entry.category === "unclear"
                    ? "bg-unclear-dot"
                    : "bg-excluded-dot";
              const borderStyle =
                entry.category === "confirmed"
                  ? "border-confirmed-dot"
                  : entry.category === "unclear"
                    ? "border-unclear-dot"
                    : "border-excluded-dot";

              return (
                <div
                  key={`${entry.start}-${entry.end}`}
                  className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-[150px_1fr] sm:items-start"
                >
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] ${badgeStyle}`}
                    >
                      <span className={`h-1.5 w-1.5 ${dotStyle}`} aria-hidden="true" />
                      {entry.category}
                    </span>
                    <p className="mt-1.5 font-mono text-[10px] text-ink-subtle">
                      chars {entry.start}–{entry.end}
                    </p>
                  </div>

                  <div>
                    <p className={`border-l-2 ${borderStyle} pl-2.5 font-mono text-xs leading-relaxed text-ink`}>
                      &ldquo;{entry.quote}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      <span className="font-medium text-ink">{entry.label}:</span>{" "}
                      {entry.note}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom generated brief preview: Deliverables + Clarification Questions */}
        <div className="grid grid-cols-1 divide-y divide-grid-border bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink">
              Draft Deliverables Checklist
            </h3>
            <ul className="mt-3 space-y-2.5">
              {DELIVERABLES.map((d) => (
                <li
                  key={d.item}
                  className="flex items-start justify-between gap-3 text-sm text-ink"
                >
                  <span className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1 inline-block h-3.5 w-3.5 shrink-0 border border-grid-border bg-surface-strong"
                    />
                    <span>{d.item}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-subtle">
                    {d.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink">
              Suggested Clarification Questions
            </h3>
            <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-muted">
              {QUESTIONS.map((q, index) => (
                <li key={q} className="flex items-start gap-2.5">
                  <span className="font-mono text-[11px] text-ink">
                    0{index + 1}
                  </span>
                  <span>{q}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
