import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SquareMarker } from "@/components/grid-decor";
import { signOutAction } from "@/lib/auth/actions";
import { isDemoProfile, requireAuthenticatedUser } from "@/lib/auth/session";
import { listUserProjects } from "@/lib/database/projects";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Projects Dashboard — BriefReady",
  description: "Manage saved BriefReady website-development projects.",
};

async function DashboardContent() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="border border-grid-border bg-surface p-8 sm:p-10">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-unclear-fg">
          <SquareMarker tone="accent" />
          <span>Backend Setup Pending</span>
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold uppercase text-ink">
          Connect Supabase to Enable Saved Projects
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
          The Supabase clients, SQL migrations, RLS policies, auth actions, and
          transactional persistence layer are ready. Add your credentials to{" "}
          <code>.env.local</code> following <code>supabase/README.md</code> to
          activate authentication and saved projects.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/analyze"
            className="btn-chamfer inline-flex items-center gap-2 bg-accent px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink"
          >
            <span>Open /analyze</span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 border border-grid-border bg-canvas px-5 py-3 font-mono text-xs uppercase tracking-[0.08em] text-ink"
          >
            <span>View Login Page</span>
          </Link>
        </div>
      </div>
    );
  }

  const { user, profile } = await requireAuthenticatedUser();
  const isDemo = isDemoProfile(profile);
  const { data: projects, error } = await listUserProjects();

  return (
    <div className="space-y-6">
      {/* Header strip */}
      <div className="flex flex-wrap items-start justify-between gap-4 border border-grid-border bg-surface p-6 sm:p-8">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <SquareMarker tone="accent" />
            <span>{isDemo ? "Demo Account · Read-Only" : "Saved Projects"}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase text-ink">
            {profile?.full_name || user.email}
          </h1>
          <p className="mt-1 font-mono text-xs text-ink-subtle">
            {user.email} · Account type: {profile?.account_type ?? "user"}
          </p>
        </div>

        <form action={signOutAction}>
          <button
            type="submit"
            className="border border-grid-border bg-canvas px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:bg-surface-strong"
          >
            Sign Out
          </button>
        </form>
      </div>

      {isDemo && (
        <div className="border border-missing-dot/40 bg-missing-bg px-5 py-3.5 text-sm text-missing-fg">
          You are exploring the read-only hackathon judge demo account. Sample
          Website Development projects can be inspected, while create, edit, and
          delete actions are blocked by database Row Level Security policies.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="border border-excluded-dot/40 bg-excluded-bg px-5 py-3.5 text-sm text-excluded-fg"
        >
          {error}
        </div>
      )}

      {/* Projects grid */}
      <div className="border border-grid-border bg-surface">
        <div className="flex items-center justify-between border-b border-grid-border px-6 py-4">
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink">
            Projects ({projects?.length ?? 0})
          </h2>
          <Link
            href="/analyze"
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink underline decoration-grid-border underline-offset-4 hover:decoration-accent"
          >
            Open /analyze →
          </Link>
        </div>

        {!projects || projects.length === 0 ? (
          <div className="p-8 text-sm text-ink-muted">
            No saved projects yet. Client requests stay unsaved until you
            explicitly choose to persist them.
          </div>
        ) : (
          <ul className="divide-y divide-grid-soft">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-5"
              >
                <div>
                  <p className="font-display text-lg font-bold uppercase text-ink">
                    {project.project_name}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {project.description || "Website Development project"}
                  </p>
                </div>
                <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.08em]">
                  <span className="border border-grid-border bg-canvas px-2.5 py-1 text-ink-muted">
                    {project.project_type}
                  </span>
                  <span className="border border-grid-border bg-surface-strong px-2.5 py-1 text-ink">
                    {project.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col border-x border-grid-border">
        <main
          id="main-content"
          className="flex-1 border-b border-grid-border px-6 py-10 sm:px-10 lg:py-14"
        >
          <Suspense
            fallback={
              <div className="border border-grid-border bg-surface p-8 font-mono text-xs text-ink-muted">
                Loading dashboard...
              </div>
            }
          >
            <DashboardContent />
          </Suspense>
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
