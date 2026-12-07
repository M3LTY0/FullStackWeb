/*
 * Author:      jerry
 * Description: Defines the validation rules and TypeScript types for a movie
 *              in the Movie Picks app. Input is any object sent from the
 *              submit form or in an API request body. Processing is done
 *              with Zod: a movie needs a title of 2+ characters, at least one
 *              actor (each name 2+ characters) and a four-digit year, while
 *              an update needs an "Added" true/false value. Output is the
 *              schemas themselves plus the Movie and SavedMovie types, which
 *              the form, the movie list and the API routes all share so the
 *              front end and back end check data the same way.
 */
import { z } from "zod";

// ---- New movie schema: what a user must fill in to submit a movie ----
export const movieSchema = z.object({
  Title: z.string().min(2, { error: "What's the name of the movie" }),
  Actors: z
    .string()
    .min(2, { error: "What's the actor name" })
    .array()
    .min(1, { error: "There has to be atleast one actor" }),
  Year: z.int().min(1000).max(9999),
});

// ---- Types: a submitted movie, and a movie once saved in the database ----
export type Movie = z.infer<typeof movieSchema>;
// user_id is the id of the user who submitted it (null for older movies)
export type SavedMovie = Movie & { id: number; Added: boolean; user_id: string | null };

// ---- Accept schema: body of a PATCH request that marks a movie as accepted ----
export const addedSchema = z.object({
  Added: z.boolean({ error: "Added must be true or false." }),
});
