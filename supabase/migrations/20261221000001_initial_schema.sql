-- BriefReady — Initial Database Schema
-- Migration: 20261221000001_initial_schema.sql
--
-- Notes:
-- - Supports Website Development first, while allowing future project_type values
--   without destructive schema changes.
-- - Never stores client messages automatically; persistence happens only via
--   explicit user action.
-- - Enforces strict evidence invariants on requirements (no fabricated quotes on
--   missing items; confirmed items require original quotes; AI suggestions
--   cannot be confirmed without explicit human review).

-- Enable UUID helper (gen_random_uuid is built in on Postgres 13+, safe to ensure pgcrypto)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Reusable trigger helpers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- A. profiles
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT NOT NULL,
  account_type TEXT NOT NULL DEFAULT 'user'
    CHECK (account_type IN ('user', 'demo', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_account_type
  ON public.profiles(account_type);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Prevent ordinary or demo users from elevating or altering account_type.
-- Allowed only from trusted SQL admin/service contexts.
CREATE OR REPLACE FUNCTION public.prevent_account_type_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.account_type IS DISTINCT FROM OLD.account_type THEN
    IF current_user NOT IN ('postgres', 'supabase_admin')
       AND COALESCE(auth.role(), '') <> 'service_role' THEN
      RAISE EXCEPTION 'Changing account_type is not permitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_account_type_change ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_account_type_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_account_type_change();

-- Automatically provision a standard 'user' profile when a new auth user signs up.
-- Always ignores client-supplied role/account_type metadata to prevent self-promotion.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, account_type)
  VALUES (
    NEW.id,
    NULLIF(btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), ''),
    COALESCE(NEW.email, ''),
    'user'
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- B. projects
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_name TEXT NOT NULL CHECK (char_length(btrim(project_name)) > 0 AND char_length(project_name) <= 160),
  -- Extensible snake_case identifier. App registry currently enables only 'website_development'.
  project_type TEXT NOT NULL DEFAULT 'website_development'
    CHECK (project_type ~ '^[a-z][a-z0-9_]{1,62}$'),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 2000),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'in_review', 'confirmed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_projects_user_id_updated_at
  ON public.projects(user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_projects_project_type
  ON public.projects(project_type);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- C. source_materials (saved ONLY on explicit user action)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.source_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  original_text TEXT NOT NULL CHECK (char_length(btrim(original_text)) > 0 AND char_length(original_text) <= 50000),
  source_type TEXT NOT NULL DEFAULT 'pasted_text'
    CHECK (source_type IN ('pasted_text', 'email', 'chat_message', 'meeting_notes', 'document_excerpt')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_source_materials_project_id
  ON public.source_materials(project_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- D. analyses
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  source_material_id UUID REFERENCES public.source_materials(id) ON DELETE SET NULL,
  analysis_version TEXT NOT NULL DEFAULT '1.0.0' CHECK (char_length(btrim(analysis_version)) > 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'reviewed', 'finalized')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_analyses_project_id_created_at
  ON public.analyses(project_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analyses_source_material_id
  ON public.analyses(source_material_id);

DROP TRIGGER IF EXISTS trg_analyses_updated_at ON public.analyses;
CREATE TRIGGER trg_analyses_updated_at
  BEFORE UPDATE ON public.analyses
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Guarantee an analysis cannot reference a source_material from a different project.
CREATE OR REPLACE FUNCTION public.verify_analysis_source_project()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_source_project_id UUID;
BEGIN
  IF NEW.source_material_id IS NOT NULL THEN
    SELECT project_id INTO v_source_project_id
    FROM public.source_materials
    WHERE id = NEW.source_material_id;

    IF v_source_project_id IS NULL OR v_source_project_id <> NEW.project_id THEN
      RAISE EXCEPTION 'source_material_id must belong to the same project as the analysis';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_analyses_verify_source_project ON public.analyses;
CREATE TRIGGER trg_analyses_verify_source_project
  BEFORE INSERT OR UPDATE ON public.analyses
  FOR EACH ROW
  EXECUTE FUNCTION public.verify_analysis_source_project();

-- ---------------------------------------------------------------------------
-- E. requirements
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  requirement_text TEXT NOT NULL CHECK (char_length(btrim(requirement_text)) > 0),
  original_quote TEXT,
  source_start_offset INTEGER,
  source_end_offset INTEGER,
  -- Round 1 supports exactly three classifications: confirmed, unclear, missing.
  classification TEXT NOT NULL
    CHECK (classification IN ('confirmed', 'unclear', 'missing')),
  confidence NUMERIC(4, 3) NOT NULL DEFAULT 0.500
    CHECK (confidence >= 0 AND confidence <= 1),
  origin TEXT NOT NULL DEFAULT 'deterministic'
    CHECK (origin IN ('deterministic', 'user', 'ai_suggestion')),
  user_edited BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),

  -- Missing requirements must never have fabricated quotes or offsets.
  CONSTRAINT chk_requirements_missing_no_quote CHECK (
    classification <> 'missing'
    OR (
      original_quote IS NULL
      AND source_start_offset IS NULL
      AND source_end_offset IS NULL
    )
  ),

  -- Confirmed requirements must be backed by a real source quote.
  CONSTRAINT chk_requirements_confirmed_requires_quote CHECK (
    classification <> 'confirmed'
    OR (original_quote IS NOT NULL AND char_length(btrim(original_quote)) > 0)
  ),

  -- Character offsets must be provided as a valid half-open range [start, end).
  CONSTRAINT chk_requirements_valid_offsets CHECK (
    (source_start_offset IS NULL AND source_end_offset IS NULL)
    OR (
      source_start_offset IS NOT NULL
      AND source_end_offset IS NOT NULL
      AND source_start_offset >= 0
      AND source_end_offset > source_start_offset
    )
  ),

  -- AI suggestions cannot be persisted as confirmed without explicit human review.
  CONSTRAINT chk_requirements_no_auto_confirmed_ai CHECK (
    origin <> 'ai_suggestion'
    OR classification <> 'confirmed'
    OR user_edited = true
  )
);

CREATE INDEX IF NOT EXISTS idx_requirements_analysis_id
  ON public.requirements(analysis_id, classification);

DROP TRIGGER IF EXISTS trg_requirements_updated_at ON public.requirements;
CREATE TRIGGER trg_requirements_updated_at
  BEFORE UPDATE ON public.requirements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- F. clarification_questions
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.clarification_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL CHECK (char_length(btrim(question_text)) > 0),
  priority TEXT NOT NULL DEFAULT 'medium'
    CHECK (priority IN ('high', 'medium', 'low')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'answered', 'dismissed')),
  user_edited BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_clarification_questions_analysis_id
  ON public.clarification_questions(analysis_id, priority, status);

DROP TRIGGER IF EXISTS trg_clarification_questions_updated_at ON public.clarification_questions;
CREATE TRIGGER trg_clarification_questions_updated_at
  BEFORE UPDATE ON public.clarification_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- G. deliverables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.deliverables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) > 0 AND char_length(title) <= 200),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 1000),
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_deliverables_analysis_id
  ON public.deliverables(analysis_id);

DROP TRIGGER IF EXISTS trg_deliverables_updated_at ON public.deliverables;
CREATE TRIGGER trg_deliverables_updated_at
  BEFORE UPDATE ON public.deliverables
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Transactional Save RPC (SECURITY INVOKER — full RLS enforcement preserved)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.save_project_analysis(
  p_project_name TEXT,
  p_project_type TEXT,
  p_description TEXT,
  p_original_text TEXT,
  p_source_type TEXT,
  p_analysis_version TEXT,
  p_requirements JSONB,
  p_questions JSONB,
  p_deliverables JSONB
)
RETURNS TABLE (project_id UUID, analysis_id UUID, source_material_id UUID)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_project_id UUID;
  v_source_id UUID;
  v_analysis_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  INSERT INTO public.projects (user_id, project_name, project_type, description, status)
  VALUES (v_user_id, p_project_name, COALESCE(p_project_type, 'website_development'), p_description, 'in_review')
  RETURNING id INTO v_project_id;

  IF p_original_text IS NOT NULL AND char_length(btrim(p_original_text)) > 0 THEN
    INSERT INTO public.source_materials (project_id, original_text, source_type)
    VALUES (v_project_id, p_original_text, COALESCE(p_source_type, 'pasted_text'))
    RETURNING id INTO v_source_id;
  END IF;

  INSERT INTO public.analyses (project_id, source_material_id, analysis_version, status)
  VALUES (v_project_id, v_source_id, COALESCE(p_analysis_version, '1.0.0'), 'draft')
  RETURNING id INTO v_analysis_id;

  IF jsonb_typeof(COALESCE(p_requirements, '[]'::jsonb)) = 'array' THEN
    INSERT INTO public.requirements (
      analysis_id,
      requirement_text,
      original_quote,
      source_start_offset,
      source_end_offset,
      classification,
      confidence,
      origin,
      user_edited
    )
    SELECT
      v_analysis_id,
      r.requirement_text,
      r.original_quote,
      r.source_start_offset,
      r.source_end_offset,
      r.classification,
      COALESCE(r.confidence, 0.500),
      COALESCE(r.origin, 'deterministic'),
      COALESCE(r.user_edited, false)
    FROM jsonb_to_recordset(COALESCE(p_requirements, '[]'::jsonb)) AS r(
      requirement_text TEXT,
      original_quote TEXT,
      source_start_offset INTEGER,
      source_end_offset INTEGER,
      classification TEXT,
      confidence NUMERIC(4, 3),
      origin TEXT,
      user_edited BOOLEAN
    );
  END IF;

  IF jsonb_typeof(COALESCE(p_questions, '[]'::jsonb)) = 'array' THEN
    INSERT INTO public.clarification_questions (
      analysis_id,
      question_text,
      priority,
      status,
      user_edited
    )
    SELECT
      v_analysis_id,
      q.question_text,
      COALESCE(q.priority, 'medium'),
      COALESCE(q.status, 'open'),
      COALESCE(q.user_edited, false)
    FROM jsonb_to_recordset(COALESCE(p_questions, '[]'::jsonb)) AS q(
      question_text TEXT,
      priority TEXT,
      status TEXT,
      user_edited BOOLEAN
    );
  END IF;

  IF jsonb_typeof(COALESCE(p_deliverables, '[]'::jsonb)) = 'array' THEN
    INSERT INTO public.deliverables (
      analysis_id,
      title,
      description,
      is_completed
    )
    SELECT
      v_analysis_id,
      d.title,
      d.description,
      COALESCE(d.is_completed, false)
    FROM jsonb_to_recordset(COALESCE(p_deliverables, '[]'::jsonb)) AS d(
      title TEXT,
      description TEXT,
      is_completed BOOLEAN
    );
  END IF;

  RETURN QUERY SELECT v_project_id, v_analysis_id, v_source_id;
END;
$$;
