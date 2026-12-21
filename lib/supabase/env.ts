/**
 * Public Supabase environment configuration helper.
 *
 * Supports both the current publishable-key convention
 * (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and the legacy anon-key name
 * (`NEXT_PUBLIC_SUPABASE_ANON_KEY`).
 *
 * SECURITY: Never reference SUPABASE_SERVICE_ROLE_KEY in this module.
 */
export interface SupabasePublicEnv {
  url: string;
  publicKey: string;
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !publicKey) {
    return null;
  }

  return { url, publicKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}

export function requireSupabasePublicEnv(): SupabasePublicEnv {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Supabase environment variables are not configured. Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }
  return env;
}
