/*
 * Authors:     jerry - 2026-11-30, shared Supabase client
 *              jerry - 2026-12-07, supabaseAs client for logged in users
 * Description: Creates the Supabase clients that the rest of the app uses to
 *              talk to the database. Its inputs are the project URL and
 *              publishable key, read from the environment variables
 *              NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 *              (kept in .env.local, not in the repository). The output is the
 *              shared "supabase" client (used for logging in and for public
 *              reads) and "supabaseAs", which builds a client that acts as
 *              the logged in user so the database's row level security rules
 *              apply to them.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// Shared database client, built once from the environment variables
export const supabase = createClient(url, key);

// Client that sends the user's "Bearer <token>" header with every query
export const supabaseAs = (authHeader: string) =>
  createClient(url, key, { global: { headers: { Authorization: authHeader } } });
