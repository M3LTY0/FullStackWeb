import { z } from "zod";

export const movieSchema = z.object({
  Title: z.string().min(2, { error: "What's the name of the movie" }),
  Actors: z
    .string()
    .min(2, { error: "What's the actor name" })
    .array()
    .min(1, { error: "There has to be atleast one actor" }),
  Year: z.int().min(1000).max(9999),
});

export type Movie = z.infer<typeof movieSchema>; 
export type SavedMovie = Movie & { id: number; Added: boolean }; 

export const addedSchema = z.object({
  Added: z.boolean({ error: "Added must be true or false." }),
});
