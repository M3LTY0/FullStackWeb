/*
 * Authors:     jerry   - 2026-11-30, accept (PATCH) and delete (DELETE)
 *              mathis_ - 2026-12-04, editing a movie's details
 *              jerry   - 2026-12-07, login required, row level security
 * Description: API route for a single movie, served at /api/movies/{id}. The
 *              main input is the movie id taken from the URL, plus the
 *              user's login token. PATCH accepts either an Added true/false
 *              value or updated Title, Actors and Year fields, validates the
 *              body with Zod, and updates the matching Supabase row. DELETE
 *              removes the movie with that id. Both run as the logged in
 *              user, so the database's row level security rules decide who
 *              may change which movie (the owner or an admin). The output is
 *              JSON containing the updated movie or a success message, or an
 *              error with status 400, 401, 403, 404 or 500.
 */
import { supabaseAs } from "@/lib/supabase";
import { addedSchema, movieSchema } from "@/schemas/movie";

// The dynamic [id] segment of the URL, provided by Next.js
interface RouteProps {
  params: Promise<{ id: string }>;
}

// ---- PATCH /api/movies/{id}: update movie details or its Added flag ----
export const PATCH = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  // Only logged in users can change movies
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Log in to change movies" }, { status: 401 });
  }

  // Read the body; anything that is not valid JSON is a bad request
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request body must be JSON" }, { status: 400 });
  }

  // Keep the existing Accept button working, while also allowing movie edits.
  const addedResult = addedSchema.safeParse(body);
  const movieResult = movieSchema.safeParse(body);

  let updates: { Added: boolean } | {
    Title: string;
    Actors: string[];
    Year: number;
  };

  if (addedResult.success) {
    updates = { Added: addedResult.data.Added };
  } else if (movieResult.success) {
    updates = movieResult.data;
  } else {
    return Response.json(
      { error: movieResult.error.issues[0].message },
      { status: 400 },
    );
  }

  // Runs as the user: rows they are not allowed to change are skipped
  const { data, error } = await supabaseAs(authHeader)
    .from("movies")
    .update(updates)
    .eq("id", id)
    .select();

  // 42501 means the database refused it (e.g. a non-admin trying to accept)
  if (error) {
    const status = error.code === "42501" ? 403 : 500;
    return Response.json({ error: error.message }, { status });
  }

  // No rows updated: the id does not exist, or it is not this user's movie
  if (data.length === 0) {
    return Response.json({ error: "No movie with that id that you can change" }, { status: 404 });
  }

  return Response.json(data[0]);
};

// ---- DELETE /api/movies/{id}: remove (delete) a movie ----
export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  // Only logged in users can delete movies
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Log in to delete movies" }, { status: 401 });
  }

  // Runs as the user: rows they are not allowed to delete are skipped
  const { data, error } = await supabaseAs(authHeader)
    .from("movies")
    .delete()
    .eq("id", id)
    .select();

  // 42501 means the database's security rules refused it
  if (error) {
    const status = error.code === "42501" ? 403 : 500;
    return Response.json({ error: error.message }, { status });
  }

  // No rows deleted: the id does not exist, or it is not this user's movie
  if (data.length === 0) {
    return Response.json({ error: "No movie with that id that you can delete" }, { status: 404 });
  }

  return Response.json({ message: "Deleted" });
};
