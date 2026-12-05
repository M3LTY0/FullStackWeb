/*
 * Author:      jerry
 * Description: API route for a single movie, served at /api/movies/{id}. The
 *              main input is the movie id taken from the URL. PATCH accepts
 *              either an Added true/false value or updated Title, Actors and
 *              Year fields, validates the body with Zod, and updates the
 *              matching Supabase row. DELETE removes the movie with that id.
 *              The output is JSON containing the updated movie or a success
 *              message, or an error with status 400, 404 or 500.
 */
import { supabase } from "@/lib/supabase";
import { addedSchema, movieSchema } from "@/schemas/movie";

// The dynamic [id] segment of the URL, provided by Next.js
interface RouteProps {
  params: Promise<{ id: string }>;
}

// ---- PATCH /api/movies/{id}: update movie details or its Added flag ----
export const PATCH = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const body = await request.json();

  // Keep the existing Accept button working, while also allowing movie edits.
  const addedResult = addedSchema.safeParse(body);
  const movieResult = movieSchema.safeParse(body);

  if (!addedResult.success && !movieResult.success) {
    return Response.json(
      { error: movieResult.error.issues[0].message },
      { status: 400 },
    );
  }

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

  const { data, error } = await supabase
    .from("movies")
    .update(updates)
    .eq("id", id)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  if (data.length === 0) {
    return Response.json({ error: "No movie with that id" }, { status: 404 });
  }

  return Response.json(data[0]);
};

// ---- DELETE /api/movies/{id}: remove (withdraw) a movie ----
export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const { data, error } = await supabase
    .from("movies")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // No rows deleted means the id does not exist
  if (data.length === 0) {
    return Response.json({ error: "No movie with that id" }, { status: 404 });
  }

  return Response.json({ message: "Deleted" });
};
