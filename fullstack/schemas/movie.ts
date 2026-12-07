/*
 * Authors:     jerry - 2026-11-30, movie and accept schemas
 *              jerry - 2026-12-07, owner id, tighter year range, clearer messages
 * Description: Defines the validation rules and TypeScript types for a movie
 *              in the IMR app. Input is any object sent from the
 *              submit form or in an API request body. Processing is done
 *              with Zod: a movie needs a title of 2+ characters, at least one
 *              actor (each name 2+ characters) and a release year from
 *              1888 (the first film) up to next year, while
 *              an update needs an "Added" true/false value. Output is the
 *              schemas themselves plus the Movie and SavedMovie types, which
 *              the form, the movie list and the API routes all share so the
 *              front end and back end check data the same way.
 */
import { z } from "zod";

// ---- Year range: 1888 (the first film) up to next year (announced movies) ----
const FIRST_FILM_YEAR = 1888;
const LATEST_YEAR = new Date().getFullYear() + 1;

// ---- New movie schema: what a user must fill in to submit a movie ----
export const movieSchema = z.object({
  Title: z.string().trim().min(2, { error: "Enter the movie title." }),
  Actors: z
    .string()
    .min(2, { error: "Each actor name needs at least 2 characters." })
    .array()
    .min(1, { error: "Add at least one actor." }),
  Year: z
    .int({ error: "Enter the release year as a whole number." })
    .min(FIRST_FILM_YEAR, { error: "The year must be " + FIRST_FILM_YEAR + " or later." })
    .max(LATEST_YEAR, { error: "The year must be " + LATEST_YEAR + " or earlier." }),
});

// ---- Types: a submitted movie, and a movie once saved in the database ----
export type Movie = z.infer<typeof movieSchema>;
// user_id is the id of the user who submitted it (null for older movies)
export type SavedMovie = Movie & { id: number; Added: boolean; user_id: string | null };

// ---- Accept schema: body of a PATCH request that marks a movie as accepted ----
export const addedSchema = z.object({
  Added: z.boolean({ error: "Added must be true or false." }),
});
