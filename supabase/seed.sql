-- BriefReady — Demo Account Seed Data (Idempotent, No Hardcoded Credentials)
--
-- PREREQUISITES:
-- 1. Run migrations 20261221000001_initial_schema.sql and 20261221000002_rls_policies.sql.
-- 2. In Supabase Dashboard -> Authentication -> Users, create ONE dedicated demo user
--    with a strong password you store only in your server-side .env.local / deployment env.
-- 3. In Supabase SQL Editor (running as postgres), promote that user to account_type = 'demo':
--      UPDATE public.profiles
--      SET account_type = 'demo', full_name = 'BriefReady Judge Demo'
--      WHERE email = '<your-demo-email>';
-- 4. Run this script. It finds the demo account by account_type = 'demo' and seeds
--    realistic Website Development examples with exact calculated character offsets.

DO $$
DECLARE
  v_demo_id UUID;

  -- Sample 1: Oak & Linen Studio
  v_proj1_id UUID;
  v_src1_id UUID;
  v_ana1_id UUID;
  v_text1 TEXT := 'Hi, we need a new 5-page website for our furniture studio before our spring launch. It must include a project gallery, a contact form, and a mobile-friendly layout. We want it to feel modern and clean, maybe with a journal section later. No online store or checkout is needed for now.';

  -- Sample 2: Northgate Physiotherapy Clinic
  v_proj2_id UUID;
  v_src2_id UUID;
  v_ana2_id UUID;
  v_text2 TEXT := 'We are replacing our old clinic site and need online appointment booking, practitioner bios, and service pages for back pain and sports rehab. The site should be accessible and load fast on phones. Budget is around $3,500 and we need it live by March 15. We do not need a patient portal or blog.';

  v_q TEXT;
  v_start INTEGER;
BEGIN
  SELECT id INTO v_demo_id
  FROM public.profiles
  WHERE account_type = 'demo'
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_demo_id IS NULL THEN
    RAISE NOTICE 'No profile with account_type = ''demo'' found. Create the demo user in Supabase Auth, update profiles.account_type = ''demo'', and re-run seed.sql.';
    RETURN;
  END IF;

  -- -------------------------------------------------------------------------
  -- Demo Project 1: Oak & Linen Studio
  -- -------------------------------------------------------------------------
  IF NOT EXISTS (
    SELECT 1 FROM public.projects
    WHERE user_id = v_demo_id AND project_name = 'Oak & Linen Studio Website'
  ) THEN
    INSERT INTO public.projects (user_id, project_name, project_type, description, status)
    VALUES (
      v_demo_id,
      'Oak & Linen Studio Website',
      'website_development',
      'Sample 5-page furniture studio showcase website (read-only judge demo).',
      'in_review'
    )
    RETURNING id INTO v_proj1_id;

    INSERT INTO public.source_materials (project_id, original_text, source_type)
    VALUES (v_proj1_id, v_text1, 'email')
    RETURNING id INTO v_src1_id;

    INSERT INTO public.analyses (project_id, source_material_id, analysis_version, status)
    VALUES (v_proj1_id, v_src1_id, '1.0.0', 'reviewed')
    RETURNING id INTO v_ana1_id;

    -- Confirmed requirements (exact quotes + 0-based offsets)
    v_q := 'a new 5-page website';
    v_start := strpos(v_text1, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana1_id, 'Build a new 5-page website for the furniture studio.', v_q, v_start, v_start + char_length(v_q), 'confirmed', 0.960, 'deterministic');

    v_q := 'a project gallery, a contact form, and a mobile-friendly layout';
    v_start := strpos(v_text1, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana1_id, 'Include a project gallery, contact form, and mobile-friendly responsive layout.', v_q, v_start, v_start + char_length(v_q), 'confirmed', 0.950, 'deterministic');

    -- Unclear requirements
    v_q := 'before our spring launch';
    v_start := strpos(v_text1, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana1_id, 'Launch target refers to a season rather than an exact calendar date.', v_q, v_start, v_start + char_length(v_q), 'unclear', 0.840, 'deterministic');

    v_q := 'modern and clean';
    v_start := strpos(v_text1, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana1_id, 'Visual direction is subjective and needs reference websites.', v_q, v_start, v_start + char_length(v_q), 'unclear', 0.880, 'deterministic');

    v_q := 'maybe with a journal section later';
    v_start := strpos(v_text1, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana1_id, 'Conditional future scope: confirm whether journal/blog is Phase 1 or Phase 2.', v_q, v_start, v_start + char_length(v_q), 'unclear', 0.910, 'deterministic');

    -- Note: "No online store or checkout is needed for now." is intentionally NOT stored
    -- as a requirement (Round 1 uses strictly confirmed, unclear, and missing).

    -- Missing information (strictly NULL quote & offsets)
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES
      (v_ana1_id, 'Budget range is not provided.', NULL, NULL, NULL, 'missing', 0.900, 'deterministic'),
      (v_ana1_id, 'Content ownership (final copywriting and studio photography) is not specified.', NULL, NULL, NULL, 'missing', 0.870, 'deterministic'),
      (v_ana1_id, 'Domain, hosting, and CMS preferences are not specified.', NULL, NULL, NULL, 'missing', 0.860, 'deterministic');

    INSERT INTO public.clarification_questions (analysis_id, question_text, priority, status)
    VALUES
      (v_ana1_id, 'What exact calendar date is your target for the spring launch?', 'high', 'open'),
      (v_ana1_id, 'What is your expected budget range for this 5-page website?', 'high', 'open'),
      (v_ana1_id, 'Can you share 2–3 reference websites whose layout matches "modern and clean"?', 'medium', 'open'),
      (v_ana1_id, 'Will you supply final copy and photography before design begins?', 'medium', 'open');

    INSERT INTO public.deliverables (analysis_id, title, description, is_completed)
    VALUES
      (v_ana1_id, '5-page responsive website layout', 'Desktop, tablet, and mobile layouts covering the confirmed page count.', false),
      (v_ana1_id, 'Project gallery', 'Curated gallery showcasing furniture studio projects.', false),
      (v_ana1_id, 'Contact form', 'Inquiry form with client-side validation and delivery setup.', false),
      (v_ana1_id, 'Journal section scope decision', 'To be confirmed: include in Round 1 or defer to future phase.', false);
  END IF;

  -- -------------------------------------------------------------------------
  -- Demo Project 2: Northgate Physiotherapy Clinic
  -- -------------------------------------------------------------------------
  IF NOT EXISTS (
    SELECT 1 FROM public.projects
    WHERE user_id = v_demo_id AND project_name = 'Northgate Physiotherapy Redesign'
  ) THEN
    INSERT INTO public.projects (user_id, project_name, project_type, description, status)
    VALUES (
      v_demo_id,
      'Northgate Physiotherapy Redesign',
      'website_development',
      'Sample clinic website redesign with booking and service pages (read-only judge demo).',
      'draft'
    )
    RETURNING id INTO v_proj2_id;

    INSERT INTO public.source_materials (project_id, original_text, source_type)
    VALUES (v_proj2_id, v_text2, 'pasted_text')
    RETURNING id INTO v_src2_id;

    INSERT INTO public.analyses (project_id, source_material_id, analysis_version, status)
    VALUES (v_proj2_id, v_src2_id, '1.0.0', 'draft')
    RETURNING id INTO v_ana2_id;

    v_q := 'online appointment booking, practitioner bios, and service pages for back pain and sports rehab';
    v_start := strpos(v_text2, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana2_id, 'Include online appointment booking, practitioner bio pages, and back pain/sports rehab service pages.', v_q, v_start, v_start + char_length(v_q), 'confirmed', 0.960, 'deterministic');

    v_q := 'Budget is around $3,500 and we need it live by March 15.';
    v_start := strpos(v_text2, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana2_id, 'Approximate budget of $3,500 and target launch date of March 15.', v_q, v_start, v_start + char_length(v_q), 'confirmed', 0.920, 'deterministic');

    v_q := 'accessible and load fast on phones';
    v_start := strpos(v_text2, v_q) - 1;
    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES (v_ana2_id, 'Accessibility standard (e.g. WCAG 2.1 AA) and mobile performance targets need measurable definitions.', v_q, v_start, v_start + char_length(v_q), 'unclear', 0.850, 'deterministic');

    -- Note: "We do not need a patient portal or blog." is intentionally NOT stored
    -- as a requirement (Round 1 uses strictly confirmed, unclear, and missing).

    INSERT INTO public.requirements (analysis_id, requirement_text, original_quote, source_start_offset, source_end_offset, classification, confidence, origin)
    VALUES
      (v_ana2_id, 'Preferred booking software/integration provider is not specified.', NULL, NULL, NULL, 'missing', 0.910, 'deterministic'),
      (v_ana2_id, 'Existing domain registrar and hosting access details are missing.', NULL, NULL, NULL, 'missing', 0.850, 'deterministic');

    INSERT INTO public.clarification_questions (analysis_id, question_text, priority, status)
    VALUES
      (v_ana2_id, 'Which existing booking tool should online appointments link to or embed?', 'high', 'open'),
      (v_ana2_id, 'Do you require a specific accessibility compliance level such as WCAG 2.1 AA?', 'medium', 'open'),
      (v_ana2_id, 'Who currently manages the clinic domain and hosting account?', 'medium', 'open');

    INSERT INTO public.deliverables (analysis_id, title, description, is_completed)
    VALUES
      (v_ana2_id, 'Service pages (back pain & sports rehab)', 'Structured pages describing clinic services and next steps.', false),
      (v_ana2_id, 'Practitioner bio section', 'Profiles for each clinician.', false),
      (v_ana2_id, 'Appointment booking integration', 'Booking flow pending confirmation of preferred provider.', false);
  END IF;

  RAISE NOTICE 'BriefReady demo seed complete for profile id: %', v_demo_id;
END;
$$;
