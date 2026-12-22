"use server";

import { revalidatePath } from "next/cache";
import { saveAnalysisToProject } from "@/lib/database/projects";
import type { SaveAnalysisPayload } from "@/types/analysis";

export async function saveAnalysisAction(payload: SaveAnalysisPayload) {
  const result = await saveAnalysisToProject(payload);
  if (!result.error) revalidatePath("/dashboard");
  return result;
}
