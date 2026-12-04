/*
 * Author:      jerry
 * Description: Creates the single Supabase client that the rest of the app
 *              uses to talk to the database. Its inputs are the project URL
 *              and publishable key, read from the environment variables
 *              NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 *              (kept in .env.local, not in the repository). Processing is a
 *              single call to createClient with those values. The output is
 *              the exported "supabase" object, which the API routes import to
 *              read, insert, update and delete rows in the "movies" table.
 */
import { createClient } from "@supabase/supabase-js";

// Shared database client, built once from the environment variables
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
