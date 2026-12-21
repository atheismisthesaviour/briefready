"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { requireSupabasePublicEnv } from "./env";

/**
 * Creates a browser-side Supabase client.
 * Use ONLY inside Client Components for authenticated user actions.
 * Never use this client for automatic persistence of raw client messages.
 */
export function createClient() {
  const { url, publicKey } = requireSupabasePublicEnv();
  return createBrowserClient<Database>(url, publicKey);
}
