import type {
  Analysis,
  ClarificationQuestion,
  Deliverable,
  Json,
  Project,
  Requirement,
  SourceMaterial,
} from "@/types/database";
import type { SaveAnalysisPayload } from "@/types/analysis";
import { validateRequirements } from "@/lib/analysis/validator";
import { canProfileMutate, getCurrentProfile } from "@/lib/auth/session";
import { isEnabledProjectType } from "@/lib/project-types/registry";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface ProjectDetails {
  project: Project;
  latestAnalysis: Analysis | null;
  sourceMaterial: SourceMaterial | null;
  requirements: Requirement[];
  questions: ClarificationQuestion[];
  deliverables: Deliverable[];
}

export interface DatabaseResult<T> {
  data: T | null;
  error: string | null;
}

/**
 * Lists projects belonging to the currently authenticated user.
 * RLS ensures only the caller's own projects are returned.
 */
export async function listUserProjects(): Promise<DatabaseResult<Project[]>> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data ?? [], error: null };
}

/**
 * Loads a single project and its latest analysis, requirements, questions,
 * deliverables, and (if explicitly saved) its source material.
 */
export async function getProjectDetails(
  projectId: string
): Promise<DatabaseResult<ProjectDetails>> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const supabase = await createServerSupabaseClient();

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (projectError) {
    return { data: null, error: projectError.message };
  }
  if (!project) {
    return { data: null, error: "Project not found or access denied." };
  }

  const { data: latestAnalysis } = await supabase
    .from("analyses")
    .select("*")
    .eq("project_id", project.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latestAnalysis) {
    return {
      data: {
        project,
        latestAnalysis: null,
        sourceMaterial: null,
        requirements: [],
        questions: [],
        deliverables: [],
      },
      error: null,
    };
  }

  const [sourceRes, reqRes, qRes, delRes] = await Promise.all([
    latestAnalysis.source_material_id
      ? supabase
          .from("source_materials")
          .select("*")
          .eq("id", latestAnalysis.source_material_id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase
      .from("requirements")
      .select("*")
      .eq("analysis_id", latestAnalysis.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("clarification_questions")
      .select("*")
      .eq("analysis_id", latestAnalysis.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("deliverables")
      .select("*")
      .eq("analysis_id", latestAnalysis.id)
      .order("created_at", { ascending: true }),
  ]);

  return {
    data: {
      project,
      latestAnalysis,
      sourceMaterial: sourceRes.data ?? null,
      requirements: reqRes.data ?? [],
      questions: qRes.data ?? [],
      deliverables: delRes.data ?? [],
    },
    error: null,
  };
}

/**
 * Explicitly saves a reviewed analysis inside ONE atomic Postgres transaction
 * via the `save_project_analysis` RPC (SECURITY INVOKER — full RLS applies).
 *
 * Original client text is persisted ONLY when `includeSourceMaterial` is true.
 */
export async function saveAnalysisToProject(
  payload: SaveAnalysisPayload
): Promise<
  DatabaseResult<{
    projectId: string;
    analysisId: string;
    sourceMaterialId: string | null;
  }>
> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const trimmedName = payload.projectName.trim();
  if (!trimmedName || trimmedName.length > 160) {
    return {
      data: null,
      error: "Project name must be between 1 and 160 characters.",
    };
  }

  if (!isEnabledProjectType(payload.projectType)) {
    return {
      data: null,
      error: `Project type "${payload.projectType}" is not supported yet.`,
    };
  }

  const { user, profile } = await getCurrentProfile();
  if (!user) {
    return { data: null, error: "Sign in to save projects." };
  }
  if (!canProfileMutate(profile)) {
    return {
      data: null,
      error: "Demo accounts have read-only access and cannot save changes.",
    };
  }

  // Re-validate quote integrity on the server when original text is provided.
  const sourceText = payload.sourceMaterial?.originalText ?? null;
  if (sourceText !== null) {
    const report = validateRequirements(sourceText, payload.result.requirements);
    if (!report.isValid) {
      return {
        data: null,
        error: `Validation failed: ${report.issues[0]?.message ?? "Invalid quote evidence."}`,
      };
    }
  }

  const requirementsJson = payload.result.requirements.map((r) => ({
    requirement_text: r.requirementText,
    original_quote: r.originalQuote,
    source_start_offset: r.sourceStartOffset,
    source_end_offset: r.sourceEndOffset,
    classification: r.classification,
    confidence: r.confidence,
    origin: r.origin,
    user_edited: r.userEdited,
  })) as unknown as Json;

  const questionsJson = payload.result.clarificationQuestions.map((q) => ({
    question_text: q.questionText,
    priority: q.priority,
    status: q.status,
    user_edited: q.userEdited,
  })) as unknown as Json;

  const deliverablesJson = payload.result.deliverables.map((d) => ({
    title: d.title,
    description: d.description,
    is_completed: d.isCompleted,
  })) as unknown as Json;

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("save_project_analysis", {
    p_project_name: trimmedName,
    p_project_type: payload.projectType,
    p_description: payload.description?.trim() || null,
    p_original_text: payload.includeSourceMaterial ? sourceText : null,
    p_source_type: payload.sourceMaterial?.sourceType ?? "pasted_text",
    p_analysis_version: payload.result.analysisVersion,
    p_requirements: requirementsJson,
    p_questions: questionsJson,
    p_deliverables: deliverablesJson,
  });

  if (error || !data || data.length === 0) {
    return {
      data: null,
      error: error?.message ?? "Failed to save project analysis.",
    };
  }

  const row = data[0];
  return {
    data: {
      projectId: row.project_id,
      analysisId: row.analysis_id,
      sourceMaterialId: row.source_material_id,
    },
    error: null,
  };
}

/**
 * Deletes a user's saved project and cascades to source_materials, analyses,
 * requirements, clarification_questions, and deliverables via foreign keys.
 */
export async function deleteUserProject(
  projectId: string
): Promise<DatabaseResult<{ deletedId: string }>> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const { user, profile } = await getCurrentProfile();
  if (!user) {
    return { data: null, error: "Authentication required." };
  }
  if (!canProfileMutate(profile)) {
    return {
      data: null,
      error: "Demo accounts have read-only access and cannot delete projects.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: { deletedId: projectId }, error: null };
}

/**
 * Updates completion state on a deliverable owned by the caller (blocked for demo users).
 */
export async function setDeliverableCompleted(
  deliverableId: string,
  isCompleted: boolean
): Promise<DatabaseResult<Deliverable>> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase is not configured yet." };
  }

  const { user, profile } = await getCurrentProfile();
  if (!user) {
    return { data: null, error: "Authentication required." };
  }
  if (!canProfileMutate(profile)) {
    return {
      data: null,
      error: "Demo accounts have read-only access and cannot update deliverables.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("deliverables")
    .update({ is_completed: isCompleted })
    .eq("id", deliverableId)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? "Deliverable not found or access denied.",
    };
  }

  return { data, error: null };
}
