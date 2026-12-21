"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  sanitizeNextPath,
  validateEmail,
  validatePassword,
} from "./validation";

export interface AuthActionState {
  error?: string;
  message?: string;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not configured yet. Add your project URL and key to .env.local first.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = sanitizeNextPath(String(formData.get("next") ?? "/dashboard"));

  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) return { error: emailCheck.error };
  if (!password) return { error: "Password is required." };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not configured yet. Add your project URL and key to .env.local first.",
    };
  }

  const fullName = String(formData.get("fullName") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) return { error: emailCheck.error };
  const passwordCheck = validatePassword(password);
  if (!passwordCheck.valid) return { error: passwordCheck.error };

  const supabase = await createServerSupabaseClient();
  // Never pass account_type from the client; the DB trigger forces account_type = 'user'.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName || undefined,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // If email confirmation is disabled, session exists immediately.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  return {
    message:
      "Account created. Check your email to confirm your address before signing in.",
  };
}

/**
 * Signs in to the dedicated read-only hackathon judge demo account using
 * server-only environment variables (never hardcoded, never exposed to browsers).
 */
export async function signInDemoAction(): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not configured yet. Connect your Supabase project to enable the read-only demo account.",
    };
  }

  const demoEmail = process.env.DEMO_ACCOUNT_EMAIL?.trim();
  const demoPassword = process.env.DEMO_ACCOUNT_PASSWORD;

  if (!demoEmail || !demoPassword) {
    return {
      error:
        "The demo account credentials are not configured on the server yet. See supabase/README.md for setup instructions.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: demoEmail,
    password: demoPassword,
  });

  if (error) {
    return {
      error: "Unable to sign in to the demo account right now.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}
