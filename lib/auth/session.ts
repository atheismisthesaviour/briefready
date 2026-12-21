import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export function isDemoProfile(profile: Profile | null): boolean {
  return profile?.account_type === "demo";
}

/**
 * Convenience UI/app-layer check. Database RLS remains the authoritative security boundary.
 */
export function canProfileMutate(profile: Profile | null): boolean {
  if (!profile) return false;
  return profile.account_type === "user" || profile.account_type === "admin";
}

export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }
  return user;
}

export async function getCurrentProfile(): Promise<{
  user: User | null;
  profile: Profile | null;
}> {
  if (!isSupabaseConfigured()) {
    return { user: null, profile: null };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile: profile ?? null };
}

export async function requireAuthenticatedUser(): Promise<{
  user: User;
  profile: Profile | null;
}> {
  const { user, profile } = await getCurrentProfile();
  if (!user) {
    redirect("/login");
  }
  return { user, profile };
}
