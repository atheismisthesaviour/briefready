import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { requireSupabasePublicEnv } from "./env";

/**
 * Creates a request-scoped server-side Supabase client using Next.js 16 async cookies().
 * Never exposes service-role keys.
 */
export async function createServerSupabaseClient() {
  const { url, publicKey } = requireSupabasePublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publicKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
          // proxy.ts refreshes auth cookies before Server Components render.
        }
      },
    },
  });
}
