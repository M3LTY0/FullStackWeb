/*
 * Author:      jerry
 * Description: API route for the whole movie collection, served at
 *              /api/movies. GET takes no input and returns every movie in
 *              the Supabase "movies" table, sorted by id. POST takes a JSON
 *              body with Title, Actors and Year, checks it against
 *              movieSchema, and inserts it into the table if it is valid.
 *              The output is JSON: the list of movies (200), the newly
 *              created movie (201), or an error message with status 400 for
 *              invalid input or 500 if the database call fails.
 */
import { supabase } from "@/lib/supabase";
import { movieSchema } from "@/schemas/movie";

// ---- GET /api/movies: return all movies, ordered by id ----
export const GET = async () => {
  const { data, error } = await supabase.from("movies").select("*").order("id");

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json(data, { status: 200 });
};

// ---- POST /api/movies: validate a new movie and save it ----
export const POST = async (request: Request) => {
  // Validate the request body before touching the database
  const body = await request.json();
  const result = movieSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // Insert the movie and return the saved row (including its new id)
  const { data, error } = await supabase
    .from("movies")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json(data, { status: 201 });
};
