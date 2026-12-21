-- BriefReady — Row Level Security (RLS) Policies
-- Migration: 20261221000002_rls_policies.sql
--
-- Security guarantees enforced at the database layer:
-- 1. Anonymous (unauthenticated) users have zero access to private tables.
-- 2. Authenticated users can read and manage ONLY rows tied to their own projects.
-- 3. Demo accounts ('demo') have STRICT READ-ONLY access to their seeded examples.
-- 4. Users cannot change their own account_type (also reinforced by DB trigger).

-- ---------------------------------------------------------------------------
-- Security helper functions
-- ---------------------------------------------------------------------------

-- True only when the caller is authenticated AND not a read-only demo account.
CREATE OR REPLACE FUNCTION public.is_writable_account()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.account_type IN ('user', 'admin')
  );
$$;

-- True when the caller owns the specified project.
CREATE OR REPLACE FUNCTION public.owns_project(p_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.projects pr
    WHERE pr.id = p_project_id
      AND pr.user_id = auth.uid()
  );
$$;

-- True when the caller owns the parent project of the specified analysis.
CREATE OR REPLACE FUNCTION public.owns_analysis(p_analysis_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.analyses a
    JOIN public.projects pr ON pr.id = a.project_id
    WHERE a.id = p_analysis_id
      AND pr.user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_writable_account() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owns_project(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owns_analysis(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_writable_account() TO authenticated;
GRANT EXECUTE ON FUNCTION public.owns_project(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owns_analysis(UUID) TO authenticated;

-- Prevent anonymous callers from invoking the transactional save RPC.
REVOKE ALL ON FUNCTION public.save_project_analysis(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_project_analysis(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, JSONB) TO authenticated;

-- ---------------------------------------------------------------------------
-- Revoke all anonymous table privileges (defense in depth alongside RLS)
-- ---------------------------------------------------------------------------

REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.projects FROM anon;
REVOKE ALL ON public.source_materials FROM anon;
REVOKE ALL ON public.analyses FROM anon;
REVOKE ALL ON public.requirements FROM anon;
REVOKE ALL ON public.clarification_questions FROM anon;
REVOKE ALL ON public.deliverables FROM anon;

-- ---------------------------------------------------------------------------
-- Enable RLS on all user-owned tables
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clarification_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- profiles policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Users may update their own profile details (not demo users, never account_type).
DROP POLICY IF EXISTS "profiles_update_own_non_demo" ON public.profiles;
CREATE POLICY "profiles_update_own_non_demo"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.is_writable_account())
  WITH CHECK (
    id = auth.uid()
    AND account_type = (
      SELECT p.account_type FROM public.profiles p WHERE p.id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- projects policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "projects_select_own" ON public.projects;
CREATE POLICY "projects_select_own"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "projects_insert_own_writable" ON public.projects;
CREATE POLICY "projects_insert_own_writable"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_writable_account());

DROP POLICY IF EXISTS "projects_update_own_writable" ON public.projects;
CREATE POLICY "projects_update_own_writable"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND public.is_writable_account())
  WITH CHECK (user_id = auth.uid() AND public.is_writable_account());

DROP POLICY IF EXISTS "projects_delete_own_writable" ON public.projects;
CREATE POLICY "projects_delete_own_writable"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid() AND public.is_writable_account());

-- ---------------------------------------------------------------------------
-- source_materials policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "source_materials_select_own" ON public.source_materials;
CREATE POLICY "source_materials_select_own"
  ON public.source_materials
  FOR SELECT
  TO authenticated
  USING (public.owns_project(project_id));

DROP POLICY IF EXISTS "source_materials_insert_own_writable" ON public.source_materials;
CREATE POLICY "source_materials_insert_own_writable"
  ON public.source_materials
  FOR INSERT
  TO authenticated
  WITH CHECK (public.owns_project(project_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "source_materials_delete_own_writable" ON public.source_materials;
CREATE POLICY "source_materials_delete_own_writable"
  ON public.source_materials
  FOR DELETE
  TO authenticated
  USING (public.owns_project(project_id) AND public.is_writable_account());

-- ---------------------------------------------------------------------------
-- analyses policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "analyses_select_own" ON public.analyses;
CREATE POLICY "analyses_select_own"
  ON public.analyses
  FOR SELECT
  TO authenticated
  USING (public.owns_project(project_id));

DROP POLICY IF EXISTS "analyses_insert_own_writable" ON public.analyses;
CREATE POLICY "analyses_insert_own_writable"
  ON public.analyses
  FOR INSERT
  TO authenticated
  WITH CHECK (public.owns_project(project_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "analyses_update_own_writable" ON public.analyses;
CREATE POLICY "analyses_update_own_writable"
  ON public.analyses
  FOR UPDATE
  TO authenticated
  USING (public.owns_project(project_id) AND public.is_writable_account())
  WITH CHECK (public.owns_project(project_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "analyses_delete_own_writable" ON public.analyses;
CREATE POLICY "analyses_delete_own_writable"
  ON public.analyses
  FOR DELETE
  TO authenticated
  USING (public.owns_project(project_id) AND public.is_writable_account());

-- ---------------------------------------------------------------------------
-- requirements policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "requirements_select_own" ON public.requirements;
CREATE POLICY "requirements_select_own"
  ON public.requirements
  FOR SELECT
  TO authenticated
  USING (public.owns_analysis(analysis_id));

DROP POLICY IF EXISTS "requirements_insert_own_writable" ON public.requirements;
CREATE POLICY "requirements_insert_own_writable"
  ON public.requirements
  FOR INSERT
  TO authenticated
  WITH CHECK (public.owns_analysis(analysis_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "requirements_update_own_writable" ON public.requirements;
CREATE POLICY "requirements_update_own_writable"
  ON public.requirements
  FOR UPDATE
  TO authenticated
  USING (public.owns_analysis(analysis_id) AND public.is_writable_account())
  WITH CHECK (public.owns_analysis(analysis_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "requirements_delete_own_writable" ON public.requirements;
CREATE POLICY "requirements_delete_own_writable"
  ON public.requirements
  FOR DELETE
  TO authenticated
  USING (public.owns_analysis(analysis_id) AND public.is_writable_account());

-- ---------------------------------------------------------------------------
-- clarification_questions policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "questions_select_own" ON public.clarification_questions;
CREATE POLICY "questions_select_own"
  ON public.clarification_questions
  FOR SELECT
  TO authenticated
  USING (public.owns_analysis(analysis_id));

DROP POLICY IF EXISTS "questions_insert_own_writable" ON public.clarification_questions;
CREATE POLICY "questions_insert_own_writable"
  ON public.clarification_questions
  FOR INSERT
  TO authenticated
  WITH CHECK (public.owns_analysis(analysis_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "questions_update_own_writable" ON public.clarification_questions;
CREATE POLICY "questions_update_own_writable"
  ON public.clarification_questions
  FOR UPDATE
  TO authenticated
  USING (public.owns_analysis(analysis_id) AND public.is_writable_account())
  WITH CHECK (public.owns_analysis(analysis_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "questions_delete_own_writable" ON public.clarification_questions;
CREATE POLICY "questions_delete_own_writable"
  ON public.clarification_questions
  FOR DELETE
  TO authenticated
  USING (public.owns_analysis(analysis_id) AND public.is_writable_account());

-- ---------------------------------------------------------------------------
-- deliverables policies
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "deliverables_select_own" ON public.deliverables;
CREATE POLICY "deliverables_select_own"
  ON public.deliverables
  FOR SELECT
  TO authenticated
  USING (public.owns_analysis(analysis_id));

DROP POLICY IF EXISTS "deliverables_insert_own_writable" ON public.deliverables;
CREATE POLICY "deliverables_insert_own_writable"
  ON public.deliverables
  FOR INSERT
  TO authenticated
  WITH CHECK (public.owns_analysis(analysis_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "deliverables_update_own_writable" ON public.deliverables;
CREATE POLICY "deliverables_update_own_writable"
  ON public.deliverables
  FOR UPDATE
  TO authenticated
  USING (public.owns_analysis(analysis_id) AND public.is_writable_account())
  WITH CHECK (public.owns_analysis(analysis_id) AND public.is_writable_account());

DROP POLICY IF EXISTS "deliverables_delete_own_writable" ON public.deliverables;
CREATE POLICY "deliverables_delete_own_writable"
  ON public.deliverables
  FOR DELETE
  TO authenticated
  USING (public.owns_analysis(analysis_id) AND public.is_writable_account());
