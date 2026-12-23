import assert from "node:assert/strict";
import test from "node:test";
import { analyzeClientRequest } from "../lib/analysis/engine";
import { validateRequirements } from "../lib/analysis/validator";
import {
  sanitizeNextPath,
  validateEmail,
  validatePassword,
} from "../lib/auth/validation";
import {
  getEnabledProjectTypes,
  isEnabledProjectType,
} from "../lib/project-types/registry";
import { defaultAIProvider } from "../lib/ai/service";
import type { AnalyzedRequirement } from "../types/analysis";

const OAK_AND_LINEN_MESSAGE =
  "Hi, we need a new 5-page website for our furniture studio before our spring launch. It must include a project gallery, a contact form, and a mobile-friendly layout. We want it to feel modern and clean, maybe with a journal section later. No online store or checkout is needed for now.";

test("engine analyzes realistic Website Development request with valid verified quotes", () => {
  const result = analyzeClientRequest({
    text: OAK_AND_LINEN_MESSAGE,
    projectType: "website_development",
    sourceType: "email",
  });

  // Validation layer must pass for every emitted requirement
  assert.equal(result.validation.isValid, true, JSON.stringify(result.validation.issues));

  const confirmed = result.requirements.filter((r) => r.classification === "confirmed");
  const unclear = result.requirements.filter((r) => r.classification === "unclear");
  const missing = result.requirements.filter((r) => r.classification === "missing");

  assert.ok(confirmed.length >= 2, "Expected at least 2 confirmed requirements");
  assert.ok(unclear.length >= 2, "Expected unclear items (vague timeline, modern/clean, conditional journal)");
  assert.ok(missing.length >= 1, "Expected missing website essentials (budget, hosting, etc.)");

  // Strictly three classifications allowed in Round 1
  for (const item of result.requirements) {
    assert.ok(
      item.classification === "confirmed" ||
        item.classification === "unclear" ||
        item.classification === "missing",
      `Unexpected classification: ${item.classification}`
    );
  }

  // Negated online store statement must not enter requirements, deliverables, or brief
  assert.equal(result.negatedStatements.length, 1);
  assert.ok(result.negatedStatements[0].quote.includes("No online store"));
  assert.equal(
    result.requirements.some((r) => /online store|checkout/i.test(r.requirementText)),
    false
  );
  assert.equal(
    result.brief.confirmedScope.some((s) => /online store|checkout/i.test(s)),
    false
  );

  // Every missing item must have strictly null quote & offsets
  for (const item of missing) {
    assert.equal(item.originalQuote, null);
    assert.equal(item.sourceStartOffset, null);
    assert.equal(item.sourceEndOffset, null);
  }

  // Confirmed brief keeps unresolved timeline/budget as "To be confirmed"
  assert.equal(result.brief.timeline, "To be confirmed");
  assert.equal(result.brief.budget, "To be confirmed");
  assert.ok(result.deliverables.length >= 3, "Expected confirmed deliverables to be extracted");
  assert.ok(result.clarificationQuestions.length >= 3, "Expected targeted clarification questions");
});

test("engine preserves explicit colour preferences as confirmed design requirements", () => {
  const text =
    "We need a new 5-page website for our furniture studio. Also use blue tone in the front page.";

  const result = analyzeClientRequest({
    text,
    projectType: "website_development",
  });

  const blueRequirement = result.requirements.find(
    (r) => r.originalQuote === "Also use blue tone in the front page."
  );

  assert.ok(blueRequirement, "Expected the blue-tone sentence to be extracted");
  assert.equal(blueRequirement.classification, "confirmed");
  assert.equal(blueRequirement.topic, "design_preferences");
  assert.equal(
    text.slice(blueRequirement.sourceStartOffset!, blueRequirement.sourceEndOffset!),
    "Also use blue tone in the front page."
  );
  assert.ok(
    result.brief.confirmedScope.includes("Also use blue tone in the front page.")
  );
  assert.equal(result.validation.isValid, true, JSON.stringify(result.validation.issues));
});

test("engine extracts bullet lists, firm dates, budgets, and negations accurately", () => {
  const text = [
    "We need a redesign of our clinic site live by March 15.",
    "Budget is $4,000.",
    "- Online appointment booking",
    "- Practitioner bios",
    "- Service pages",
    "We do not need a patient portal or blog.",
  ].join("\n");

  const result = analyzeClientRequest({
    text,
    projectType: "website_development",
  });

  assert.equal(result.validation.isValid, true, JSON.stringify(result.validation.issues));
  assert.equal(result.brief.timeline, "by March 15");
  assert.ok(result.brief.budget.includes("$4,000"));
  assert.ok(
    result.negatedStatements.some((n) =>
      n.quote.includes("do not need a patient portal")
    )
  );
  assert.equal(
    result.requirements.some((r) => /patient portal/i.test(r.requirementText)),
    false
  );
  assert.equal(
    result.deliverables.some((d) => /blog/i.test(d.title)),
    false
  );
  assert.ok(
    result.requirements.filter((r) => r.classification === "confirmed").length >= 4
  );
});

test("negative statements are split at sentence-part level and kept out of confirmed brief", () => {
  const cases = [
    {
      text: "We need a homepage but don't need a payment gateway.",
      expectedConfirmedQuote: "We need a homepage",
      forbiddenTerm: /payment gateway/i,
    },
    {
      text: "Build a 3-page site without a blog or login.",
      expectedConfirmedQuote: "Build a 3-page site",
      forbiddenTerm: /\bblog\b|\blogin\b/i,
    },
    {
      text: "We do not want an online store. We must include a contact form.",
      expectedConfirmedQuote: "We must include a contact form.",
      forbiddenTerm: /online store/i,
    },
  ];

  for (const tc of cases) {
    const result = analyzeClientRequest({
      text: tc.text,
      projectType: "website_development",
    });

    assert.equal(result.validation.isValid, true, JSON.stringify(result.validation.issues));

    // Only confirmed / unclear / missing classifications may appear
    for (const req of result.requirements) {
      assert.ok(
        req.classification === "confirmed" ||
          req.classification === "unclear" ||
          req.classification === "missing"
      );
      assert.equal(
        tc.forbiddenTerm.test(req.requirementText),
        false,
        `Negated phrase leaked into requirements for: ${tc.text}`
      );
    }

    // Positive clause preserved verbatim with valid offsets
    const confirmedMatch = result.requirements.find(
      (r) =>
        r.classification === "confirmed" &&
        r.originalQuote === tc.expectedConfirmedQuote
    );
    assert.ok(confirmedMatch, `Expected confirmed quote "${tc.expectedConfirmedQuote}"`);
    assert.equal(
      tc.text.slice(confirmedMatch.sourceStartOffset!, confirmedMatch.sourceEndOffset!),
      tc.expectedConfirmedQuote
    );

    // Negated phrase kept out of brief.confirmedScope and deliverables
    assert.equal(
      result.brief.confirmedScope.some((s) => tc.forbiddenTerm.test(s)),
      false
    );
    assert.equal(
      result.deliverables.some((d) => tc.forbiddenTerm.test(d.title)),
      false
    );

    // Negated clause still recorded transparently with exact offsets
    assert.ok(result.negatedStatements.length >= 1);
    const neg = result.negatedStatements[0];
    assert.equal(tc.text.slice(neg.startOffset, neg.endOffset), neg.quote);
  }
});

test("validator rejects fabricated quotes, missing-item quotes, bad offsets, and auto-confirmed AI suggestions", () => {
  const source = "We need a 3-page website with a contact form.";

  const badItems: AnalyzedRequirement[] = [
    {
      localId: "bad-missing",
      requirementText: "Budget is missing",
      originalQuote: "Budget is $500",
      sourceStartOffset: 0,
      sourceEndOffset: 14,
      classification: "missing",
      confidence: 0.9,
      origin: "deterministic",
      userEdited: false,
      reason: "test",
    },
    {
      localId: "bad-confirmed-no-quote",
      requirementText: "Build mobile app",
      originalQuote: null,
      sourceStartOffset: null,
      sourceEndOffset: null,
      classification: "confirmed",
      confidence: 0.9,
      origin: "deterministic",
      userEdited: false,
      reason: "test",
    },
    {
      localId: "bad-offset-mismatch",
      requirementText: "3-page website",
      originalQuote: "3-page website",
      sourceStartOffset: 0,
      sourceEndOffset: 14,
      classification: "confirmed",
      confidence: 0.9,
      origin: "deterministic",
      userEdited: false,
      reason: "test",
    },
    {
      localId: "bad-ai-auto",
      requirementText: "Contact form",
      originalQuote: "contact form",
      sourceStartOffset: 32,
      sourceEndOffset: 44,
      classification: "confirmed",
      confidence: 0.7,
      origin: "ai_suggestion",
      userEdited: false,
      reason: "test",
    },
  ];

  const report = validateRequirements(source, badItems);
  assert.equal(report.isValid, false);

  const codes = new Set(report.issues.map((i) => i.code));
  assert.ok(codes.has("MISSING_MUST_NOT_HAVE_QUOTE"));
  assert.ok(codes.has("CONFIRMED_REQUIRES_QUOTE"));
  assert.ok(codes.has("OFFSET_QUOTE_MISMATCH"));
  assert.ok(codes.has("AI_SUGGESTION_AUTO_CONFIRMED"));
});

test("project-type registry enables only website_development in Round 1", () => {
  const enabled = getEnabledProjectTypes();
  assert.deepEqual(
    enabled.map((item) => item.id),
    ["website_development"]
  );
  assert.equal(isEnabledProjectType("website_development"), true);
  assert.equal(isEnabledProjectType("logo_design"), false);
  assert.equal(isEnabledProjectType("app_development"), false);
});

test("auth validation helpers reject bad input and open redirects", () => {
  assert.equal(validateEmail("valid@example.com").valid, true);
  assert.equal(validateEmail("not-an-email").valid, false);
  assert.equal(validatePassword("short").valid, false);
  assert.equal(validatePassword("strongpass1").valid, true);

  assert.equal(sanitizeNextPath("/dashboard"), "/dashboard");
  assert.equal(sanitizeNextPath("/analyze"), "/analyze");
  assert.equal(sanitizeNextPath("//evil.example/phish"), "/dashboard");
  assert.equal(sanitizeNextPath("https://evil.example"), "/dashboard");
  assert.equal(sanitizeNextPath("/\\evil"), "/dashboard");
});

test("default AI provider is strictly disabled in Round 1", async () => {
  const res = await defaultAIProvider.suggestClarifications({
    projectType: "website_development",
    missingTopics: ["budget"],
    unclearPatternLabels: ["vague timeline"],
    deliverableCount: 3,
  });
  assert.equal(res.enabled, false);
  assert.equal(res.suggestions.length, 0);
});
