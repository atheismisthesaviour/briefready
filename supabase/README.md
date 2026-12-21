# Supabase Setup Guide for BriefReady

This project is pre-wired for Supabase with placeholders only. Follow these steps once you create your Supabase project.

## 1. Create the Supabase Project & Configure Environment Variables

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Copy `.env.example` to `.env.local` (never commit `.env.local`).
3. Go to **Project Settings → API Keys** and paste:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Do **not** put `SUPABASE_SERVICE_ROLE_KEY` into any `NEXT_PUBLIC_` variable or browser component.

## 2. Run Database Migrations

Open **SQL Editor** in Supabase (or use the Supabase CLI `supabase db push`) and run these files **in order**:

1. `supabase/migrations/20261221000001_initial_schema.sql`
2. `supabase/migrations/20261221000002_rls_policies.sql`

## 3. Configure Auth Redirect URLs

In **Authentication → URL Configuration**:

- Site URL (local dev): `http://localhost:3000`
- Additional Redirect URLs: `http://localhost:3000/auth/callback` (plus your deployed URL later)

## 4. Set Up the Read-Only Hackathon Judge Demo Account

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter your chosen demo email and a strong password. Check **Auto Confirm User**.
3. Run this SQL in the **SQL Editor** (replace with your chosen demo email):

   ```sql
   UPDATE public.profiles
   SET account_type = 'demo', full_name = 'BriefReady Judge Demo'
   WHERE email = '<your-demo-email>';
   ```

4. Run `supabase/seed.sql` in the **SQL Editor** to load the sample Website Development projects with verified quotes and character offsets.
5. Add the credentials to your server-only `.env.local` (and hosting provider env vars):

   ```env
   DEMO_ACCOUNT_EMAIL=<your-demo-email>
   DEMO_ACCOUNT_PASSWORD=<your-demo-password>
   ```

   Never prefix these with `NEXT_PUBLIC_`.

## 5. Verify Row Level Security (RLS) & Demo Restrictions

Run these manual checks once connected:

1. **Anonymous access blocked:** Query `/rest/v1/projects` with only the publishable/anon key and no session → returns error / empty denied result.
2. **Account-type escalation blocked:** Signed in as a normal user, attempt `supabase.from('profiles').update({ account_type: 'admin' }).eq('id', user.id)` → rejected by RLS + trigger.
3. **Cross-user isolation:** Create two test users A and B; verify user B cannot SELECT, UPDATE, or DELETE user A's projects, source materials, analyses, requirements, questions, or deliverables.
4. **Demo read-only enforced in DB:** Sign in via **Try Demo**; verify sample projects load, and attempting INSERT/UPDATE/DELETE against `projects`, `source_materials`, `analyses`, `requirements`, `clarification_questions`, or `deliverables` returns an RLS error.
