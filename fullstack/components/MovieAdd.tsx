/*
 * Authors:     jerry - 2026-11-30, submit form and validation
 *              jerry - 2026-12-07, login token, guest message
 * Description: The "Submit a Movie" form. Its inputs are what the user types:
 *              a title, a year, and a list of actors separated by commas or
 *              new lines; it also receives an onAdded callback from
 *              MovieList. Processing turns the actor text into an array,
 *              validates every field in the browser with movieSchema (through
 *              react-hook-form and zodResolver), then sends the movie to
 *              POST /api/movies. The output is either a cleared form plus a
 *              call to onAdded with the saved movie, or error messages shown
 *              under the fields or above the submit button. Guests see a
 *              "log in to submit" message instead of the form.
 */
"use client";
import { useContext, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Movie, SavedMovie, movieSchema } from "@/schemas/movie";
import Link from "next/link";
import { AuthContext } from "./AuthProvider";

// Props: function to call once the server has saved the new movie
interface MovieFormProps {
  onAdded: (movie: SavedMovie) => void;
}

// Turn "Actor One, Actor Two" (or one per line) into ["Actor One", "Actor Two"]
const toActorList = (value: unknown) =>
  typeof value === "string"
    ? value
        .split(/[,\n]/)
        .map((name) => name.trim())
        .filter(Boolean)
    : value;

// Shared Tailwind classes for labels, inputs and error messages
const labelClass ="block text-sm font-medium text-zinc-300 mb-1";
const fieldClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition";
const errorClass = "text-sm text-rose-400 mt-1";

export const MovieAdd = ({ onAdded }: MovieFormProps) => {
  // Error message returned by the API (separate from field validation errors)
  const [serverError, setServerError] = useState("");
  const { session } = useContext(AuthContext);

  // ---- Form setup: validate with movieSchema, start with empty values ----
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Movie>({
    resolver: zodResolver(movieSchema),
    defaultValues: {
      Title: "",
      Actors: [""],
      Year: 0,
    },
  });

  // ---- Submit: send the valid movie to the API, then reset or show error ----
  const onSubmit: SubmitHandler<Movie> = async (data) => {
    setServerError("");

    if (!session) {
      setServerError("Log in to submit a movie.");
      return;
    }

    const response = await fetch("/api/movies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + session.access_token,
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const created: SavedMovie = await response.json();
      onAdded(created);
      reset();
    } else {
      const result = await response.json();
      setServerError(result.error ?? "The server refused it (" + response.status + ").");
    }
  };

  // ---- Guests: only logged in users can submit movies ----
  if (!session) {
    return (
      <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
        <p className="text-zinc-300 mb-4">Log in to submit a movie.</p>
        <Link
          href="/login"
          className="block w-full rounded-lg bg-emerald-500 px-4 py-2 text-center font-semibold text-zinc-950 hover:bg-emerald-400 transition"
        >
          Log In
        </Link>
      </div>
    );
  }

  // ---- Form markup: Title, Year and Actors fields, then the submit button ----
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-zinc-900 rounded-xl border border-zinc-800 p-6"
    >
      <div className="mb-4">
        <label className={labelClass}>Title</label>
        <input {...register("Title")} className={fieldClass} />
        {errors.Title && <p className={errorClass}>{errors.Title.message}</p>}
      </div>

      <div className="mb-4">
        <label className={labelClass}>Year</label>
        <input
          type="number"
          {...register("Year", { valueAsNumber: true })}
          className={fieldClass}
        />
        {errors.Year && <p className={errorClass}>{errors.Year.message}</p>}
      </div>

      <div className="mb-4">
        <label className={labelClass}>Actors</label>
        <textarea
          {...register("Actors", { setValueAs: toActorList })}
          rows={4}
          placeholder="Separate actors with commas or new lines"
          className={fieldClass}
        />
        {errors.Actors && (
          <p className={errorClass}>
            {errors.Actors.message ?? errors.Actors[0]?.message}
          </p>
        )}
      </div>

      {/* Server error (empty unless the API rejected the movie) */}
      <p className="text-sm text-rose-400 mb-2">{serverError}</p>
      <button
        type="submit"
        className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer"
      >
        Submit Movie
      </button>
    </form>
  );
};

export default MovieAdd;
