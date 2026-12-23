import type {
  AnalysisResult,
  AnalyzedDeliverable,
  AnalyzedQuestion,
  AnalyzedRequirement,
  ClientRequestInput,
  ExtractedDeadlineOrConstraint,
  NegatedStatement,
  ProjectBriefDraft,
} from "../../types/analysis";
import { getProjectTypeConfig } from "../project-types/registry";
import {
  ANALYSIS_VERSION,
  BUDGET_PATTERN,
  CONDITIONAL_PATTERNS,
  DEADLINE_PATTERNS,
  DESIGN_PREFERENCE_PATTERNS,
  DELIVERABLE_KEYWORDS,
  NEGATION_PATTERNS,
  PAGE_COUNT_PATTERN,
  POSITIVE_COMMITMENT_PATTERNS,
  VAGUE_TERMS,
} from "./rules";
import { validateRequirements } from "./validator";

interface TextSegment {
  text: string;
  start: number;
  end: number;
  isListItem: boolean;
}

/**
 * Splits a client message into trimmed segments (sentences, bullet lines,
 * and numbered list items) while preserving exact 0-based character offsets.
 */
function splitIntoSegments(source: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const lineRegex = /[^\r\n]+/g;
  let lineMatch: RegExpExecArray | null;

  while ((lineMatch = lineRegex.exec(source)) !== null) {
    const rawLine = lineMatch[0];
    const lineStart = lineMatch.index;
    const isListItem = /^\s*(?:[-*•]|\d+[.)])\s+/.test(rawLine);

    if (isListItem) {
      const strippedPrefixMatch = rawLine.match(/^\s*(?:[-*•]|\d+[.)])\s+/);
      const prefixLen = strippedPrefixMatch ? strippedPrefixMatch[0].length : 0;
      const content = rawLine.slice(prefixLen).trim();
      if (content.length > 0) {
        const start = lineStart + rawLine.indexOf(content, prefixLen);
        segments.push({
          text: content,
          start,
          end: start + content.length,
          isListItem: true,
        });
      }
      continue;
    }

    // Split non-list lines on sentence endings (. ! ?) while preserving offsets.
    const sentenceRegex = /[^.!?]+[.!?]*/g;
    let sMatch: RegExpExecArray | null;
    while ((sMatch = sentenceRegex.exec(rawLine)) !== null) {
      const rawSentence = sMatch[0];
      const trimmed = rawSentence.trim();
      if (!trimmed) continue;
      const leadingSpaces = rawSentence.indexOf(trimmed);
      const start = lineStart + sMatch.index + leadingSpaces;
      segments.push({
        text: trimmed,
        start,
        end: start + trimmed.length,
        isListItem: false,
      });
    }
  }

  return segments;
}

/**
 * Splits a sentence into smaller clause parts when clear conditional,
 * contrastive, or trailing list pivots appear inside the same sentence.
 */
function splitIntoClauses(segment: TextSegment): TextSegment[] {
  if (segment.isListItem) {
    return [segment];
  }

  // Split on strong clause pivots that change requirement status
  // (e.g. ", maybe ...", " but don't need ...", " without a ...", " before our spring launch").
  const pivotRegex =
    /(?:,\s*(?=(?:maybe|might|perhaps|possibly|but|however|although|except|without|no\s+|not\s+|don't|do\s+not)\b)|\s+(?=(?:but|however|although|except|without)\b|before\s+our\s+(?:spring|summer|fall|autumn|winter)\s+launch\b|next\s+quarter\b))/i;

  const parts: TextSegment[] = [];
  let cursor = 0;
  let remaining = segment.text;

  while (remaining.length > 0) {
    const match = pivotRegex.exec(remaining);
    if (!match || match.index === 0) {
      const trimmed = remaining.trim();
      if (trimmed) {
        const offsetInRem = remaining.indexOf(trimmed);
        const start = segment.start + cursor + offsetInRem;
        parts.push({
          text: trimmed,
          start,
          end: start + trimmed.length,
          isListItem: false,
        });
      }
      break;
    }

    const leftRaw = remaining.slice(0, match.index);
    const leftTrimmed = leftRaw.trim();
    if (leftTrimmed) {
      const offsetInLeft = leftRaw.indexOf(leftTrimmed);
      const start = segment.start + cursor + offsetInLeft;
      parts.push({
        text: leftTrimmed,
        start,
        end: start + leftTrimmed.length,
        isListItem: false,
      });
    }

    const advance = match.index + match[0].length;
    cursor += advance;
    remaining = remaining.slice(advance);
  }

  return parts.length > 0 ? parts : [segment];
}

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(text));
}

function extractInlineListCount(text: string): string[] {
  const cleaned = text.replace(/[.!?]+$/, "");
  if (!cleaned.includes(",") && !/\band\b/i.test(cleaned)) {
    return [];
  }
  const colonIdx = cleaned.indexOf(":");
  const listPart = colonIdx >= 0 ? cleaned.slice(colonIdx + 1) : cleaned;
  return listPart
    .split(/,\s*(?:and\s+)?|\s+and\s+/i)
    .map((item) => item.trim())
    .filter((item) => item.length >= 3 && item.length <= 80);
}

function extractDeadlinesAndConstraints(
  source: string
): ExtractedDeadlineOrConstraint[] {
  const items: ExtractedDeadlineOrConstraint[] = [];
  const seen = new Set<string>();

  const pushUnique = (entry: ExtractedDeadlineOrConstraint) => {
    const key = `${entry.kind}:${entry.startOffset}:${entry.endOffset}`;
    if (!seen.has(key)) {
      seen.add(key);
      items.push(entry);
    }
  };

  for (const { pattern, isVague } of DEADLINE_PATTERNS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(source)) !== null) {
      const quote = match[0];
      pushUnique({
        kind: "deadline",
        quote,
        startOffset: match.index,
        endOffset: match.index + quote.length,
        isVague,
      });
    }
  }

  BUDGET_PATTERN.lastIndex = 0;
  let budgetMatch: RegExpExecArray | null;
  while ((budgetMatch = BUDGET_PATTERN.exec(source)) !== null) {
    const quote = budgetMatch[0].trim();
    const isVague = /\b(?:around|approx(?:imately)?|roughly|about)\b/i.test(quote);
    pushUnique({
      kind: "budget",
      quote,
      startOffset: budgetMatch.index,
      endOffset: budgetMatch.index + quote.length,
      isVague,
    });
  }

  PAGE_COUNT_PATTERN.lastIndex = 0;
  let pageMatch: RegExpExecArray | null;
  while ((pageMatch = PAGE_COUNT_PATTERN.exec(source)) !== null) {
    const quote = pageMatch[0];
    pushUnique({
      kind: "page_count",
      quote,
      startOffset: pageMatch.index,
      endOffset: pageMatch.index + quote.length,
      isVague: false,
    });
  }

  return items;
}

/**
 * Pure, deterministic, browser-safe Website Development request analyzer.
 * Completely independent of Supabase and external AI APIs.
 */
export function analyzeClientRequest(input: ClientRequestInput): AnalysisResult {
  const source = input.text ?? "";
  const config = getProjectTypeConfig(input.projectType);

  let reqCounter = 0;
  let qCounter = 0;
  let delCounter = 0;

  const nextReqId = () => `req-${String(++reqCounter).padStart(3, "0")}`;
  const nextQuestionId = () => `q-${String(++qCounter).padStart(3, "0")}`;
  const nextDeliverableId = () => `del-${String(++delCounter).padStart(3, "0")}`;

  const requirements: AnalyzedRequirement[] = [];
  const negatedStatements: NegatedStatement[] = [];
  const questions: AnalyzedQuestion[] = [];
  const deliverables: AnalyzedDeliverable[] = [];
  const seenQuestions = new Set<string>();
  const seenDeliverables = new Set<string>();

  const addQuestion = (
    questionText: string,
    priority: "high" | "medium" | "low",
    relatedTopic?: string
  ) => {
    const key = questionText.toLowerCase();
    if (seenQuestions.has(key)) return;
    seenQuestions.add(key);
    questions.push({
      localId: nextQuestionId(),
      questionText,
      priority,
      status: "open",
      userEdited: false,
      relatedTopic,
    });
  };

  const segments = splitIntoSegments(source);
  const clauses = segments.flatMap(splitIntoClauses);

  for (const rawClause of clauses) {
    // Drop a leading greeting ("Hi,", "Hello team,") while keeping offsets exact.
    const greeting =
      rawClause.text.match(/^(?:hi|hello|hey|dear)(?:\s+\w+)?\s*[,!:]\s*/i)?.[0] ?? "";
    const clause = {
      ...rawClause,
      text: rawClause.text.slice(greeting.length),
      start: rawClause.start + greeting.length,
    };
    const text = clause.text;
    if (!text) continue;
    // Skip very short greetings/filler that carry no requirement signal.
    if (/^(?:hi|hello|hey|thanks|thank you|regards|best)[,!\s]*$/i.test(text)) {
      continue;
    }

    const isNegated = matchesAny(text, NEGATION_PATTERNS);
    const isConditional = matchesAny(text, CONDITIONAL_PATTERNS);
    const vagueMatches = VAGUE_TERMS.filter((v) => v.pattern.test(text));
    const isDesignPreference = matchesAny(text, DESIGN_PREFERENCE_PATTERNS);
    const hasPositiveCommitment =
      matchesAny(text, POSITIVE_COMMITMENT_PATTERNS) || isDesignPreference;
    const mentionsDeliverable = DELIVERABLE_KEYWORDS.some((d) =>
      d.pattern.test(text)
    );

    if (isNegated) {
      // Handle explicit negations through scope analysis rather than creating
      // a fourth requirement classification or polluting confirmed requirements.
      negatedStatements.push({
        quote: text,
        startOffset: clause.start,
        endOffset: clause.end,
        reason: "Explicit negation or out-of-scope clause filtered from requirements and brief.",
      });
      continue;
    }

    if (isConditional) {
      requirements.push({
        localId: nextReqId(),
        requirementText: `Needs confirmation (conditional/future): ${text.replace(/[.!?]+$/, "")}`,
        originalQuote: text,
        sourceStartOffset: clause.start,
        sourceEndOffset: clause.end,
        classification: "unclear",
        confidence: 0.85,
        origin: "deterministic",
        userEdited: false,
        reason: "Conditional or future-phase language detected.",
        topic: "conditional_scope",
      });
      addQuestion(
        `Should "${text.replace(/[.!?]+$/, "")}" be included in this phase or deferred?`,
        "medium",
        "conditional_scope"
      );
      continue;
    }

    if (vagueMatches.length > 0) {
      const terms = vagueMatches.map((m) => m.term).join(", ");
      requirements.push({
        localId: nextReqId(),
        requirementText: `Needs clarification (${terms}): ${text.replace(/[.!?]+$/, "")}`,
        originalQuote: text,
        sourceStartOffset: clause.start,
        sourceEndOffset: clause.end,
        classification: "unclear",
        confidence: 0.82,
        origin: "deterministic",
        userEdited: false,
        reason: `Contains ambiguous or unquantified language: ${terms}.`,
        topic: "ambiguity",
      });
      for (const v of vagueMatches) {
        addQuestion(v.question, "medium", v.term);
      }
      continue;
    }

    if (hasPositiveCommitment || clause.isListItem || mentionsDeliverable) {
      const listHint = extractInlineListCount(text);
      const summarySuffix =
        listHint.length >= 2 ? ` (${listHint.length} items detected)` : "";

      requirements.push({
        localId: nextReqId(),
        requirementText: `${text.replace(/[.!?]+$/, "")}${summarySuffix}`,
        originalQuote: text,
        sourceStartOffset: clause.start,
        sourceEndOffset: clause.end,
        classification: "confirmed",
        confidence: hasPositiveCommitment ? 0.9 : 0.78,
        origin: "deterministic",
        userEdited: false,
        reason: isDesignPreference
          ? "Explicit visual or colour preference stated by the client."
          : clause.isListItem
            ? "Explicit list item in client request."
            : "Explicit positive requirement phrasing detected.",
        topic: isDesignPreference ? "design_preferences" : "features",
      });

      // Match concrete deliverables only from non-negated, non-conditional clauses.
      for (const dRule of DELIVERABLE_KEYWORDS) {
        if (dRule.pattern.test(text) && !seenDeliverables.has(dRule.title)) {
          seenDeliverables.add(dRule.title);
          deliverables.push({
            localId: nextDeliverableId(),
            title: dRule.title,
            description: dRule.description,
            isCompleted: false,
            confirmedByQuote: true,
          });
        }
      }
    }
  }

  // Also flag missing project-type essentials (never fabricating quotes or offsets!).
  for (const fieldRule of config.missingFieldRules) {
    const mentioned = fieldRule.patterns.some((pattern) => pattern.test(source));
    if (!mentioned) {
      requirements.push({
        localId: nextReqId(),
        requirementText: fieldRule.missingDescription,
        originalQuote: null,
        sourceStartOffset: null,
        sourceEndOffset: null,
        classification: "missing",
        confidence: 0.88,
        origin: "deterministic",
        userEdited: false,
        reason: `No mention of ${fieldRule.label.toLowerCase()} detected in the client request.`,
        topic: fieldRule.topic,
      });
      addQuestion(fieldRule.question, fieldRule.priority, fieldRule.topic);
    }
  }

  // Extract explicit deadlines, budgets, and page counts.
  const deadlinesAndConstraints = extractDeadlinesAndConstraints(source);

  // Build Project Brief Draft strictly from CONFIRMED information only.
  const confirmedItems = requirements.filter(
    (r) => r.classification === "confirmed"
  );
  const unclearItems = requirements.filter((r) => r.classification === "unclear");
  const missingItems = requirements.filter((r) => r.classification === "missing");

  const firmDeadline = deadlinesAndConstraints.find(
    (d) => d.kind === "deadline" && !d.isVague
  );
  const firmBudget = deadlinesAndConstraints.find(
    (d) => d.kind === "budget" && !d.isVague
  );

  const brief: ProjectBriefDraft = {
    projectType: input.projectType,
    summary:
      confirmedItems.length > 0
        ? `Website development brief containing ${confirmedItems.length} confirmed requirement(s), ${unclearItems.length} unclear item(s), and ${missingItems.length} missing essential(s).`
        : "No confirmed requirements detected yet. Review the client message and add confirmed scope manually.",
    confirmedScope: confirmedItems.map((r) => r.originalQuote ?? r.requirementText),
    deliverablesSummary: deliverables.map((d) => d.title),
    timeline: firmDeadline ? firmDeadline.quote : "To be confirmed",
    budget: firmBudget ? firmBudget.quote : "To be confirmed",
    contentOwnership: missingItems.some((m) => m.topic === "content_ownership")
      ? "To be confirmed"
      : "Mentioned in client request — verify exact responsibilities",
    hostingAndDomain: missingItems.some((m) => m.topic === "hosting_domain")
      ? "To be confirmed"
      : "Mentioned in client request — verify account access",
    unresolvedNotes: [
      ...unclearItems.map((u) => `Unclear: ${u.requirementText}`),
      ...missingItems.map((m) => `Missing: ${m.requirementText}`),
    ],
  };

  const validation = validateRequirements(source, requirements);

  return {
    analysisVersion: ANALYSIS_VERSION,
    projectType: input.projectType,
    requirements,
    negatedStatements,
    clarificationQuestions: questions,
    deliverables,
    deadlinesAndConstraints,
    brief,
    validation,
  };
}
