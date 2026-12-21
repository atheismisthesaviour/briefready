import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RailNode, SquareMarker } from "@/components/grid-decor";
import {
  ExampleTransformationPreview,
  HeroProductPreview,
} from "@/components/sample-preview";

const CATEGORIES = [
  {
    number: "01",
    name: "Confirmed",
    tagClass: "bg-confirmed-bg text-confirmed-fg",
    dotClass: "bg-confirmed-dot",
    accentBar: "border-t-confirmed-dot",
    description:
      "Explicitly stated website requirements backed by the client's exact original wording and character position.",
    exampleLabel: "Website Example",
    example: "“Must include a project gallery and a contact form.”",
  },
  {
    number: "02",
    name: "Unclear",
    tagClass: "bg-unclear-bg text-unclear-fg",
    dotClass: "bg-unclear-dot",
    accentBar: "border-t-unclear-dot",
    description:
      "Vague, subjective, conditional, or future-facing phrases that need confirmation before work begins.",
    exampleLabel: "Website Example",
    example: "“Make it look modern and clean, maybe a blog later.”",
  },
  {
    number: "03",
    name: "Missing",
    tagClass: "bg-missing-bg text-missing-fg",
    dotClass: "bg-missing-dot",
    accentBar: "border-t-missing-dot",
    description:
      "Important website-project details the client did not mention, surfaced as gaps to ask about early.",
    exampleLabel: "Website Example",
    example: "No budget range, launch date, or content owner listed.",
  },
  {
    number: "04",
    name: "Excluded",
    tagClass: "bg-excluded-bg text-excluded-fg",
    dotClass: "bg-excluded-dot",
    accentBar: "border-t-excluded-dot",
    description:
      "Features the client explicitly ruled out so scope boundaries stay clear for both sides.",
    exampleLabel: "Website Example",
    example: "“No online store or checkout is needed for now.”",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Paste the client request",
    body: "Drop in an unstructured website-development email, chat message, or project note. BriefReady focuses exclusively on website projects in Round 1.",
    diagram: (
      <svg
        width="56"
        height="44"
        viewBox="0 0 56 44"
        fill="none"
        aria-hidden="true"
        className="text-ink"
      >
        <rect x="1" y="1" width="54" height="42" stroke="#BDBDBD" fill="#F7F7F7" />
        <line x1="9" y1="12" x2="40" y2="12" stroke="currentColor" strokeWidth="1.5" />
        <line x1="9" y1="19" x2="47" y2="19" stroke="#737373" strokeWidth="1.5" />
        <line x1="9" y1="26" x2="34" y2="26" stroke="#737373" strokeWidth="1.5" />
        <line x1="9" y1="33" x2="26" y2="33" stroke="#FF762B" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Review requirements and gaps",
    body: "Deterministic rules are designed to sort positive requirements, negations, conditionals, vague language, and missing details — keeping exact quotes intact.",
    diagram: (
      <svg
        width="56"
        height="44"
        viewBox="0 0 56 44"
        fill="none"
        aria-hidden="true"
        className="text-ink"
      >
        <rect x="1" y="1" width="25" height="19" stroke="#BDBDBD" fill="#E5EFE9" />
        <rect x="30" y="1" width="25" height="19" stroke="#BDBDBD" fill="#F6EDE0" />
        <rect x="1" y="24" width="25" height="19" stroke="#BDBDBD" fill="#E6EEF5" />
        <rect x="30" y="24" width="25" height="19" stroke="#BDBDBD" fill="#F3E8E9" />
        <rect x="6" y="7" width="12" height="2" fill="#1F6B4E" />
        <rect x="35" y="7" width="12" height="2" fill="#B56200" />
        <rect x="6" y="30" width="12" height="2" fill="#23598C" />
        <rect x="35" y="30" width="12" height="2" fill="#864149" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Edit brief, checklist & questions",
    body: "Adjust classifications, refine the editable project brief, review the deliverables checklist, and send clear clarification questions before quoting.",
    diagram: (
      <svg
        width="56"
        height="44"
        viewBox="0 0 56 44"
        fill="none"
        aria-hidden="true"
        className="text-ink"
      >
        <rect x="1" y="1" width="54" height="42" stroke="#BDBDBD" fill="#F7F7F7" />
        <rect x="9" y="10" width="7" height="7" stroke="currentColor" strokeWidth="1.2" />
        <path d="M10.5 13.5L12 15L15 11.5" stroke="#FF762B" strokeWidth="1.4" />
        <line x1="21" y1="13.5" x2="46" y2="13.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="9" y="21" width="7" height="7" stroke="currentColor" strokeWidth="1.2" />
        <line x1="21" y1="24.5" x2="42" y2="24.5" stroke="#737373" strokeWidth="1.5" />
        <rect x="9" y="32" width="7" height="7" stroke="#BDBDBD" strokeWidth="1.2" />
        <line x1="21" y1="35.5" x2="35" y2="35.5" stroke="#737373" strokeWidth="1.5" />
      </svg>
    ),
  },
];

const PRIVACY_PRINCIPLES = [
  {
    code: "P—01",
    title: "Local Browser Processing",
    body: "The Round 1 architecture is designed so pasted client messages stay inside your browser and are not sent to external servers or server actions.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="16" height="12" stroke="currentColor" strokeWidth="1.3" />
        <line x1="2" y1="6.5" x2="18" y2="6.5" stroke="currentColor" strokeWidth="1.2" />
        <line x1="6" y1="17.5" x2="14" y2="17.5" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    code: "P—02",
    title: "No External AI API Required",
    body: "Core extraction relies on deterministic, rule-based logic rather than third-party LLMs or autonomous agents — keeping results predictable and transparent.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" stroke="currentColor" strokeWidth="1.3" />
        <path d="M7 10H13M10 7V13" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    code: "P—03",
    title: "No Unnecessary Collection",
    body: "Round 1 excludes user accounts, databases, payments, analytics, tracking scripts, and browser localStorage persistence by design.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 2L16.5 4.8V9.5C16.5 13.5 13.8 16.5 10 18C6.2 16.5 3.5 13.5 3.5 9.5V4.8L10 2Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>
    ),
  },
  {
    code: "P—04",
    title: "Human-in-the-Loop Control",
    body: "Rule-based suggestions are meant as a starting draft. You inspect every source quote, adjust categories, and edit the final brief before sharing.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 14.5V17H5.5L15.5 7L13 4.5L3 14.5Z" stroke="currentColor" strokeWidth="1.3" />
        <line x1="11" y1="6.5" x2="13.5" y2="9" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 border-x border-grid-border">
        {/* Selective left architectural rail (desktop only) */}
        <div
          aria-hidden="true"
          className="hidden w-11 shrink-0 flex-col items-center justify-between border-r border-grid-border bg-canvas py-10 xl:flex"
        >
          <RailNode variant="cross" />
          <RailNode variant="target" />
          <RailNode variant="cross" />
        </div>

        {/* Main modular canvas */}
        <main id="main-content" className="min-w-0 flex-1">
          {/* ========================================================== */}
          {/* B. HERO SECTION (Highest visual priority, above the fold)   */}
          {/* ========================================================== */}
          <section
            aria-labelledby="hero-heading"
            className="border-b border-grid-border"
          >
            {/* Upper full-width display headline module */}
            <div className="relative border-b border-grid-border bg-surface px-6 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
              <SquareMarker className="absolute top-3 left-3" />
              <SquareMarker className="absolute right-3 bottom-3" />

              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                <SquareMarker tone="ink" />
                <span>Website-Development Briefing Tool · Round 1</span>
              </p>

              <h1
                id="hero-heading"
                className="mt-3 max-w-5xl font-display text-[clamp(2rem,4.9vw,4rem)] font-bold uppercase leading-[1.02] tracking-[0.01em] text-ink"
              >
                Turn messy client requests into{" "}
                <span className="border-b-4 border-accent">structured</span>{" "}
                project briefs
              </h1>
            </div>

            {/* Lower asymmetrical split: Copy/CTAs (5) + Product Preview (7) */}
            <div className="grid grid-cols-1 divide-y divide-grid-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              <div className="flex flex-col justify-between bg-canvas p-6 sm:p-8 lg:col-span-5 lg:p-10">
                <div>
                  <p className="text-base leading-relaxed text-ink sm:text-[17px]">
                    Stop guessing what a website client actually asked for.
                    BriefReady is designed to organize unstructured messages
                    into confirmed, unclear, missing, and excluded requirements
                    — backed by exact source quotations.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      href="/analyze"
                      className="btn-chamfer inline-flex items-center gap-2.5 bg-accent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover"
                    >
                      <span>Analyze a Request</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <Link
                      href="#how-it-works"
                      className="inline-flex items-center gap-2 border border-grid-border bg-surface px-5 py-3.5 font-mono text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:bg-surface-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      <span>See How It Works</span>
                    </Link>
                  </div>
                </div>

                {/* Grounded scope metadata row */}
                <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-grid-border pt-5 sm:grid-cols-3">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                      Scope
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-medium text-ink">
                      Website Dev
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                      Approach
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-medium text-ink">
                      Rule-Based
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                      Evidence
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-medium text-ink">
                      Exact Quotes
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7">
                <HeroProductPreview />
              </div>
            </div>
          </section>

          {/* ========================================================== */}
          {/* C. FOUR-CATEGORY FRAMEWORK                                  */}
          {/* ========================================================== */}
          <section
            id="categories"
            aria-labelledby="categories-heading"
            className="scroll-mt-16 border-b border-grid-border"
          >
            {/* Header row: 2-col white title + 2-col canvas summary */}
            <div className="grid grid-cols-1 divide-y divide-grid-border border-b border-grid-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              <div className="bg-surface p-6 sm:p-8 lg:col-span-2 lg:p-10">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  <SquareMarker tone="accent" />
                  <span>Classification Model</span>
                </p>
                <h2
                  id="categories-heading"
                  className="mt-2.5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold uppercase leading-[1.05] text-ink"
                >
                  Four Categories
                </h2>
              </div>

              <div className="flex items-center bg-canvas p-6 sm:p-8 lg:col-span-2 lg:p-10">
                <p className="max-w-lg text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                  Every sentence in a client request does not mean the same
                  thing. BriefReady separates firm commitments from vague
                  wishes, missing project essentials, and explicit exclusions so
                  nothing slips into scope unnoticed.
                </p>
              </div>
            </div>

            {/* 4 category modules */}
            <div className="grid grid-cols-1 divide-y divide-grid-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {CATEGORIES.map((cat, idx) => (
                <article
                  key={cat.name}
                  className={`flex flex-col justify-between border-t-2 ${cat.accentBar} bg-surface p-6 transition-colors hover:bg-surface-strong lg:p-7 ${
                    idx < 2 ? "sm:border-b sm:border-grid-border lg:border-b-0" : ""
                  } ${idx % 2 === 0 ? "sm:border-r sm:border-grid-border lg:border-r-0" : ""}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] ${cat.tagClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${cat.dotClass}`}
                          aria-hidden="true"
                        />
                        {cat.name}
                      </span>
                      <span className="font-mono text-[11px] text-ink-subtle">
                        {cat.number}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-bold uppercase tracking-[0.02em] text-ink">
                      {cat.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {cat.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-grid-soft pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-subtle">
                      {cat.exampleLabel}
                    </p>
                    <p className="mt-1.5 font-mono text-xs leading-relaxed text-ink">
                      {cat.example}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ========================================================== */}
          {/* D. HOW IT WORKS (Flipped header asymmetry + 3-step grid)    */}
          {/* ========================================================== */}
          <section
            id="how-it-works"
            aria-labelledby="how-heading"
            className="scroll-mt-16 border-b border-grid-border"
          >
            {/* Flipped header row */}
            <div className="grid grid-cols-1 divide-y divide-grid-border border-b border-grid-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              <div className="order-2 flex items-center bg-canvas p-6 sm:p-8 lg:order-1 lg:col-span-2 lg:p-10">
                <p className="max-w-lg text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                  A straightforward three-step workflow designed to turn raw
                  website inquiries into a brief you can review, edit, and send
                  with confidence.
                </p>
              </div>

              <div className="order-1 bg-surface p-6 sm:p-8 lg:order-2 lg:col-span-2 lg:p-10">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  <SquareMarker tone="ink" />
                  <span>Workflow</span>
                </p>
                <h2
                  id="how-heading"
                  className="mt-2.5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold uppercase leading-[1.05] text-ink"
                >
                  How It Works
                </h2>
              </div>
            </div>

            {/* Connected 3-step row */}
            <div className="grid grid-cols-1 divide-y divide-grid-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex flex-col justify-between bg-canvas p-6 sm:p-8 lg:p-9"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-ink">
                        <SquareMarker tone={step.number === "02" ? "accent" : "ink"} />
                        <span>STEP {step.number}</span>
                      </span>
                      {step.diagram}
                    </div>

                    <h3 className="mt-7 font-display text-xl font-bold uppercase leading-snug text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ========================================================== */}
          {/* E. STATIC EXAMPLE PREVIEW                                   */}
          {/* ========================================================== */}
          <section
            id="example"
            aria-labelledby="example-heading"
            className="scroll-mt-16 border-b border-grid-border"
          >
            {/* Header row with dark contrast status module */}
            <div className="grid grid-cols-1 divide-y divide-grid-border border-b border-grid-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              <div className="bg-surface p-6 sm:p-8 lg:col-span-3 lg:p-10">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  <SquareMarker tone="accent" />
                  <span>Before &amp; After</span>
                </p>
                <h2
                  id="example-heading"
                  className="mt-2.5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold uppercase leading-[1.05] text-ink"
                >
                  Sample Transformation
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-[15px]">
                  An illustrative example showing how a realistic website-studio
                  inquiry breaks down into verified source quotes, a draft
                  checklist, and clarification questions.
                </p>
              </div>

              <div className="flex flex-col justify-center bg-contrast p-6 text-surface lg:col-span-1 lg:p-8">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-accent">
                  <SquareMarker tone="accent" />
                  <span>Static Preview</span>
                </span>
                <p className="mt-2.5 text-xs leading-relaxed text-surface/80">
                  Illustrative Phase 1 sample. The live rule-based analyzer is
                  not implemented yet and will be added in upcoming phases.
                </p>
              </div>
            </div>

            <ExampleTransformationPreview />
          </section>

          {/* ========================================================== */}
          {/* F. PRIVACY & CONTROL (1 + 3 asymmetrical rhythm)            */}
          {/* ========================================================== */}
          <section
            id="privacy"
            aria-labelledby="privacy-heading"
            className="scroll-mt-16 border-b border-grid-border"
          >
            <div className="grid grid-cols-1 divide-y divide-grid-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              {/* Left editorial intro */}
              <div className="flex flex-col justify-between bg-surface p-6 sm:p-8 lg:col-span-1 lg:p-9">
                <div>
                  <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                    <SquareMarker tone="ink" />
                    <span>Design Principles</span>
                  </p>
                  <h2
                    id="privacy-heading"
                    className="mt-3 font-display text-3xl font-bold uppercase leading-[1.05] text-ink"
                  >
                    Privacy First
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    Client inquiries often contain sensitive business plans and
                    timelines. BriefReady is planned from the ground up to keep
                    that text local and under your control.
                  </p>
                </div>

                <p className="mt-8 border-t border-grid-soft pt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.08em] text-ink-subtle">
                  Note: Core analyzer logic is planned for Phase 2–3 and is not
                  active in this landing-page build.
                </p>
              </div>

              {/* Right 2x2 grid of principles */}
              <div className="grid grid-cols-1 divide-y divide-grid-border bg-canvas sm:grid-cols-2 sm:divide-y-0 lg:col-span-3">
                {PRIVACY_PRINCIPLES.map((item, idx) => (
                  <div
                    key={item.code}
                    className={`p-6 sm:p-8 lg:p-9 ${
                      idx < 2 ? "sm:border-b sm:border-grid-border" : ""
                    } ${idx % 2 === 0 ? "sm:border-r sm:border-grid-border" : ""}`}
                  >
                    <div className="flex items-center justify-between text-ink">
                      <span className="inline-flex h-9 w-9 items-center justify-center border border-grid-border bg-surface">
                        {item.icon}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-subtle">
                        {item.code}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold uppercase tracking-[0.02em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========================================================== */}
          {/* G. FINAL CALL TO ACTION                                     */}
          {/* ========================================================== */}
          <section
            aria-labelledby="cta-heading"
            className="border-b border-grid-border"
          >
            <div className="grid grid-cols-1 divide-y divide-grid-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              <div className="relative bg-canvas px-6 py-10 sm:px-8 sm:py-12 lg:col-span-3 lg:p-14">
                <SquareMarker className="absolute top-3 left-3" />
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  Ready to explore the workspace?
                </p>
                <h2
                  id="cta-heading"
                  className="mt-3 max-w-2xl font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold uppercase leading-[1.04] text-ink"
                >
                  Clear scope starts with the client&rsquo;s exact words
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                  Visit the `/analyze` route placeholder to preview where the
                  interactive website-development brief builder will live next.
                </p>
              </div>

              <div className="flex flex-col items-start justify-center bg-contrast p-6 sm:p-8 lg:col-span-1 lg:items-center lg:p-10">
                <Link
                  href="/analyze"
                  className="btn-chamfer inline-flex w-full items-center justify-center gap-2.5 bg-accent px-6 py-4 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink"
                >
                  <span>Analyze a Request</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-surface/70">
                  Phase 1 placeholder route
                </p>
              </div>
            </div>
          </section>

          <SiteFooter />
        </main>

        {/* Selective right architectural rail (desktop only) */}
        <div
          aria-hidden="true"
          className="hidden w-11 shrink-0 flex-col items-center justify-between border-l border-grid-border bg-canvas py-10 xl:flex"
        >
          <RailNode variant="target" />
          <RailNode variant="cross" />
          <RailNode variant="target" />
        </div>
      </div>
    </div>
  );
}
