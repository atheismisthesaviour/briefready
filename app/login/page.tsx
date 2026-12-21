import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AuthForm } from "@/components/auth-form";
import { SquareMarker } from "@/components/grid-decor";
import { sanitizeNextPath } from "@/lib/auth/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign In — BriefReady",
  description:
    "Sign in, create an account, or explore the read-only hackathon judge demo workspace.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next, "/dashboard");
  const configured = isSupabaseConfigured();

  return <AuthForm supabaseConfigured={configured} nextPath={nextPath} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col border-x border-grid-border">
        <main
          id="main-content"
          className="flex flex-1 flex-col justify-center border-b border-grid-border px-6 py-12 sm:px-10"
        >
          <div className="mx-auto w-full max-w-md">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              <SquareMarker tone="accent" />
              <span>Authentication · BriefReady</span>
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase text-ink">
              Access Your Projects
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Client messages are analyzed locally in the browser and saved only
              when you choose to persist a project.
            </p>

            <div className="mt-6">
              <Suspense
                fallback={
                  <div className="border border-grid-border bg-surface p-8 font-mono text-xs text-ink-muted">
                    Loading sign-in form...
                  </div>
                }
              >
                <LoginContent searchParams={searchParams} />
              </Suspense>
            </div>

            <div className="mt-5 text-center">
              <Link
                href="/"
                className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink"
              >
                ← Back to Landing Page
              </Link>
            </div>
          </div>
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
