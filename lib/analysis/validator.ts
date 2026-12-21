import type {
  AnalyzedRequirement,
  ValidationIssue,
  ValidationReport,
} from "../../types/analysis";

/**
 * Pure validation layer that enforces BriefReady's evidence integrity rules
 * independently of both the analysis engine and Supabase.
 *
 * Guarantees:
 * - Missing requirements never carry fabricated quotes or offsets.
 * - Confirmed requirements carry non-empty quotes that exist verbatim.
 * - Any provided character offset pair [start, end) matches sourceText.slice(start, end).
 * - AI suggestions cannot be marked confirmed unless explicitly user-edited.
 */
export function validateRequirements(
  sourceText: string,
  requirements: AnalyzedRequirement[]
): ValidationReport {
  const issues: ValidationIssue[] = [];

  for (const req of requirements) {
    // 1. Missing requirements must not fabricate quotes or offsets
    if (req.classification === "missing") {
      if (
        req.originalQuote !== null ||
        req.sourceStartOffset !== null ||
        req.sourceEndOffset !== null
      ) {
        issues.push({
          localId: req.localId,
          code: "MISSING_MUST_NOT_HAVE_QUOTE",
          message:
            "Missing requirements must not include an original quotation or character offsets.",
        });
      }
      continue;
    }

    // 2. AI suggestions cannot be auto-confirmed
    if (
      req.origin === "ai_suggestion" &&
      req.classification === "confirmed" &&
      !req.userEdited
    ) {
      issues.push({
        localId: req.localId,
        code: "AI_SUGGESTION_AUTO_CONFIRMED",
        message:
          "AI suggestions cannot be classified as confirmed without explicit user review.",
      });
    }

    // 3. Confirmed requirements require a non-empty quotation
    if (
      req.classification === "confirmed" &&
      (!req.originalQuote || req.originalQuote.trim().length === 0)
    ) {
      issues.push({
        localId: req.localId,
        code: "CONFIRMED_REQUIRES_QUOTE",
        message:
          "Confirmed requirements must include an exact quotation from the client message.",
      });
      continue;
    }

    // 4. Verify quote literally exists in the original source text
    if (req.originalQuote !== null) {
      if (!sourceText.includes(req.originalQuote)) {
        issues.push({
          localId: req.localId,
          code: "QUOTE_NOT_FOUND_IN_SOURCE",
          message: `Quotation was not found verbatim in the original client message.`,
        });
        continue;
      }
    }

    // 5. Verify offset pair validity and exact slice equality
    const hasStart = req.sourceStartOffset !== null;
    const hasEnd = req.sourceEndOffset !== null;

    if (hasStart !== hasEnd) {
      issues.push({
        localId: req.localId,
        code: "INVALID_OFFSET_RANGE",
        message:
          "Both sourceStartOffset and sourceEndOffset must be provided together.",
      });
      continue;
    }

    if (hasStart && hasEnd) {
      const start = req.sourceStartOffset as number;
      const end = req.sourceEndOffset as number;

      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 0 ||
        end <= start ||
        end > sourceText.length
      ) {
        issues.push({
          localId: req.localId,
          code: "INVALID_OFFSET_RANGE",
          message: `Offset range [${start}, ${end}) is out of bounds for source length ${sourceText.length}.`,
        });
        continue;
      }

      if (req.originalQuote !== null) {
        const sliced = sourceText.slice(start, end);
        if (sliced !== req.originalQuote) {
          issues.push({
            localId: req.localId,
            code: "OFFSET_QUOTE_MISMATCH",
            message: `Text at offsets [${start}, ${end}) does not match the stored quotation.`,
          });
        }
      }
    }
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}
