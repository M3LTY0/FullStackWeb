/*
 * Author:      jerry
 * Description: API route for a single movie, served at /api/movies/{id}. The
 *              main input is the movie id taken from the URL. PATCH also
 *              takes a JSON body with an "Added" true/false value, validates
 *              it with addedSchema and updates that movie's row in Supabase
 *              (this is how a movie is "accepted"). DELETE removes the movie
 *              with that id (this is how a movie is "withdrawn"). The output
 *              is JSON: the updated movie or a "Deleted" message on success,
 *              or an error with status 400 (bad input), 404 (no movie with
 *              that id) or 500 (database error).
 */
import { supabase } from "@/lib/supabase";
import { addedSchema } from "@/schemas/movie";

// The dynamic [id] segment of the URL, provided by Next.js
interface RouteProps {
  params: Promise<{ id: string }>;
}

// ---- PATCH /api/movies/{id}: set a movie's "Added" (accepted) flag ----
export const PATCH = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  // Validate the request body
  const body = await request.json();
  const result = addedSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // Update the matching row and return it
  const { data, error } = await supabase
    .from("movies")
    .update({ Added: result.data.Added })
    .eq("id", id)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // No rows changed means the id does not exist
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
