import type {
  ProjectType,
  QuestionPriority,
  QuestionStatus,
  RequirementClassification,
  RequirementOrigin,
  SourceType,
} from "./database";

export interface ClientRequestInput {
  text: string;
  projectType: ProjectType;
  sourceType?: SourceType;
}

export interface AnalyzedRequirement {
  localId: string;
  requirementText: string;
  originalQuote: string | null;
  sourceStartOffset: number | null;
  sourceEndOffset: number | null;
  classification: RequirementClassification;
  confidence: number;
  origin: RequirementOrigin;
  userEdited: boolean;
  /** Short deterministic reason explaining why this item received its classification. */
  reason: string;
  /** Optional topic label (e.g. "timeline", "budget", "features", "design"). */
  topic?: string;
}

export interface AnalyzedQuestion {
  localId: string;
  questionText: string;
  priority: QuestionPriority;
  status: QuestionStatus;
  userEdited: boolean;
  relatedTopic?: string;
}

export interface AnalyzedDeliverable {
  localId: string;
  title: string;
  description: string | null;
  isCompleted: boolean;
  confirmedByQuote: boolean;
}

export interface ExtractedDeadlineOrConstraint {
  kind: "deadline" | "budget" | "page_count" | "constraint";
  quote: string;
  startOffset: number;
  endOffset: number;
  isVague: boolean;
}

export interface NegatedStatement {
  quote: string;
  startOffset: number;
  endOffset: number;
  reason: string;
}

/**
 * Generated strictly from confirmed requirements only.
 * Unresolved details MUST remain marked "To be confirmed".
 */
export interface ProjectBriefDraft {
  projectType: ProjectType;
  summary: string;
  confirmedScope: string[];
  deliverablesSummary: string[];
  timeline: string;
  budget: string;
  contentOwnership: string;
  hostingAndDomain: string;
  unresolvedNotes: string[];
}

export interface AnalysisResult {
  analysisVersion: string;
  projectType: ProjectType;
  requirements: AnalyzedRequirement[];
  /**
   * Negated sentence parts detected during scope analysis.
   * Kept separate from requirements so Round 1 uses strictly
   * confirmed, unclear, and missing classifications.
   */
  negatedStatements: NegatedStatement[];
  clarificationQuestions: AnalyzedQuestion[];
  deliverables: AnalyzedDeliverable[];
  deadlinesAndConstraints: ExtractedDeadlineOrConstraint[];
  brief: ProjectBriefDraft;
  validation: ValidationReport;
}

export type ValidationIssueCode =
  | "MISSING_MUST_NOT_HAVE_QUOTE"
  | "CONFIRMED_REQUIRES_QUOTE"
  | "QUOTE_NOT_FOUND_IN_SOURCE"
  | "INVALID_OFFSET_RANGE"
  | "OFFSET_QUOTE_MISMATCH"
  | "AI_SUGGESTION_AUTO_CONFIRMED";

export interface ValidationIssue {
  localId: string;
  code: ValidationIssueCode;
  message: string;
}

export interface ValidationReport {
  isValid: boolean;
  issues: ValidationIssue[];
}

export interface SaveAnalysisPayload {
  projectName: string;
  projectType: ProjectType;
  description?: string | null;
  /** Only included when the user explicitly opts to save the original client text. */
  includeSourceMaterial: boolean;
  sourceMaterial?: {
    originalText: string;
    sourceType: SourceType;
  };
  result: AnalysisResult;
}
