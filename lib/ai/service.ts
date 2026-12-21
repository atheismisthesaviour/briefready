import type { ProjectType } from "../../types/database";

/**
 * Privacy-by-design context permitted for any FUTURE optional AI assistant.
 * Notice: raw client messages, names, emails, URLs, and phone numbers are
 * intentionally excluded from this contract.
 */
export interface PermittedAIContext {
  projectType: ProjectType;
  missingTopics: string[];
  unclearPatternLabels: string[];
  deliverableCount: number;
}

export interface AISuggestionResult {
  enabled: boolean;
  /** Suggestions must always be stored with origin: "ai_suggestion" and never auto-confirmed. */
  suggestions: Array<{
    text: string;
    origin: "ai_suggestion";
  }>;
  message: string;
}

export interface AISuggestionProvider {
  readonly id: string;
  suggestClarifications(context: PermittedAIContext): Promise<AISuggestionResult>;
}

/**
 * Default Round 1 implementation: AI is intentionally disabled.
 * Keeps future AI integration cleanly separated from the deterministic analysis core.
 */
export class DisabledAIProvider implements AISuggestionProvider {
  readonly id = "disabled";

  async suggestClarifications(
    context: PermittedAIContext
  ): Promise<AISuggestionResult> {
    void context;
    return {
      enabled: false,
      suggestions: [],
      message:
        "Optional AI suggestions are disabled in Round 1. BriefReady uses deterministic local rules only.",
    };
  }
}

export const defaultAIProvider: AISuggestionProvider = new DisabledAIProvider();
