# BriefReady Supabase Setup

The BriefReady Supabase project is provisioned in the `ap-south-1` region. The local `.env.local` file in this archive contains only the project URL and a Supabase publishable key (safe for browser use). It is excluded from Git by `.gitignore`; do not replace it with a service-role or secret key.

## Database

The core BriefReady tables, Row Level Security policies, user-profile trigger, and `save_project_analysis` RPC have been applied to the connected BriefReady Supabase project. Tables include `profiles`, `projects`, `source_materials`, `analyses`, `requirements`, `clarification_questions`, and `deliverables`.

## Authentication

In Supabase Dashboard → Authentication → URL Configuration, set the production Site URL after deployment and add these redirect URLs:

- `http://localhost:3000/auth/callback`
- `https://YOUR-VERCEL-DOMAIN/auth/callback`

Email/password sign-up and sign-in are implemented. New users receive a `profiles` row through a database trigger. Project saving is explicit; the original client message is stored only when the user selects the checkbox in the analyzer.

## Vercel environment variables

Add these in Vercel → Project → Settings → Environment Variables for Production, Preview, and Development:

- `NEXT_PUBLIC_SUPABASE_URL` = `https://uehopyzszyeymaqsqchv.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = the publishable key in the local `.env.local` file

Never add a Supabase service-role or secret key to a `NEXT_PUBLIC_` variable.
