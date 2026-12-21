"use client";

import React, { useActionState, useState } from "react";
import {
  signInAction,
  signInDemoAction,
  signUpAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { SquareMarker } from "./grid-decor";

interface AuthFormProps {
  supabaseConfigured: boolean;
  nextPath: string;
}

const initialState: AuthActionState = {};

export function AuthForm({ supabaseConfigured, nextPath }: AuthFormProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInFormAction, signInPending] = useActionState(
    signInAction,
    initialState
  );
  const [signUpState, signUpFormAction, signUpPending] = useActionState(
    signUpAction,
    initialState
  );
  const [demoState, demoFormAction, demoPending] = useActionState(
    async () => signInDemoAction(),
    initialState
  );

  const activeError =
    demoState.error ??
    (mode === "signin" ? signInState.error : signUpState.error);

  return (
    <div className="border border-grid-border bg-surface">
      {/* Mode switch tabs */}
      <div className="grid grid-cols-2 divide-x divide-grid-border border-b border-grid-border">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`px-4 py-3.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
            mode === "signin"
              ? "bg-contrast text-surface"
              : "bg-canvas text-ink-muted hover:text-ink"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`px-4 py-3.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
            mode === "signup"
              ? "bg-contrast text-surface"
              : "bg-canvas text-ink-muted hover:text-ink"
          }`}
        >
          Create Account
        </button>
      </div>

      <div className="p-6 sm:p-8">
        {!supabaseConfigured && (
          <div className="mb-6 border border-unclear-dot/40 bg-unclear-bg p-4 text-xs leading-relaxed text-unclear-fg">
            <p className="font-mono font-medium uppercase tracking-[0.06em]">
              Supabase Not Connected Yet
            </p>
            <p className="mt-1">
              Copy <code>.env.example</code> to <code>.env.local</code>, add your
              Supabase project URL and publishable/anon key, and run the SQL
              migrations in <code>supabase/migrations/</code>.
            </p>
          </div>
        )}

        {activeError && (
          <div
            role="alert"
            className="mb-5 border border-excluded-dot/40 bg-excluded-bg px-4 py-3 text-xs text-excluded-fg"
          >
            {activeError}
          </div>
        )}

        {mode === "signup" && signUpState.message && (
          <div
            role="status"
            className="mb-5 border border-confirmed-dot/40 bg-confirmed-bg px-4 py-3 text-xs text-confirmed-fg"
          >
            {signUpState.message}
          </div>
        )}

        {mode === "signin" ? (
          <form action={signInFormAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />
            <div>
              <label
                htmlFor="signin-email"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted"
              >
                Email
              </label>
              <input
                id="signin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1.5 w-full border border-grid-border bg-surface-strong px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="signin-password"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted"
              >
                Password
              </label>
              <input
                id="signin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="mt-1.5 w-full border border-grid-border bg-surface-strong px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={signInPending}
              className="btn-chamfer w-full bg-accent px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {signInPending ? "Signing In..." : "Sign In →"}
            </button>
          </form>
        ) : (
          <form action={signUpFormAction} className="space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                name="fullName"
                type="text"
                autoComplete="name"
                className="mt-1.5 w-full border border-grid-border bg-surface-strong px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                placeholder="Alex Morgan"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted"
              >
                Email
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1.5 w-full border border-grid-border bg-surface-strong px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted"
              >
                Password (min 8 characters)
              </label>
              <input
                id="signup-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1.5 w-full border border-grid-border bg-surface-strong px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                placeholder="Create a strong password"
              />
            </div>

            <button
              type="submit"
              disabled={signUpPending}
              className="btn-chamfer w-full bg-accent px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {signUpPending ? "Creating Account..." : "Create Account →"}
            </button>
          </form>
        )}

        {/* Try Demo divider */}
        <div className="mt-6 border-t border-grid-soft pt-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
              <SquareMarker tone="accent" />
              <span>Hackathon Judge Access</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-subtle">
              Read-only
            </span>
          </div>

          <form action={demoFormAction} className="mt-3">
            <button
              type="submit"
              disabled={demoPending}
              className="w-full border border-grid-border bg-canvas px-5 py-3 font-mono text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:bg-surface-strong disabled:opacity-60"
            >
              {demoPending ? "Opening Demo..." : "Try Demo Account"}
            </button>
          </form>
          <p className="mt-2 text-xs text-ink-muted">
            Opens preloaded Website Development examples without registering.
            Read-only access is enforced by Supabase Row Level Security.
          </p>
        </div>
      </div>
    </div>
  );
}
