/*
 * Authors:     jerry        - 2026-11-30, movie list, accept and withdraw
 *              braden246-sd - 2026-12-02, page layout around header and footer
 *              mathis_      - 2026-12-04, inline editing of a movie
 *              jerry        - 2026-12-07, auth levels, error messages, Delete
 * Description: The main screen of the IMR app. Its inputs are the movies
 *              loaded from GET /api/movies when the page opens, new movies
 *              passed up from the MovieAdd form, and the user's clicks on each
 *              movie's Edit, Accept and Delete buttons. Processing keeps the
 *              list in React state: Edit checks the changes with movieSchema
 *              and sends a PATCH request, Accept updates the Added flag, and
 *              Delete sends a DELETE request. The list changes only after
 *              server success; otherwise the API's error is shown on the card.
 *              Each request carries the user's login token, and buttons are
 *              shown by auth level: guests only see the list, users can edit
 *              and delete their own movies, and admins can accept, edit and
 *              delete any movie.
 *              The output is a two-column page with the submit form on the
 *              left and movie cards on the right, plus loading and errors.
 */
"use client";
import { useState, useEffect, useContext } from "react";
import { MovieAdd } from "@/components/MovieAdd";
import { AuthContext } from "@/components/AuthProvider";
import { SavedMovie, movieSchema } from "@/schemas/movie";

export const MovieList = () => {
  // ---- State: the movies shown, whether they are loading, any load error ----
  const [movies, setMovies] = useState<SavedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editYear, setEditYear] = useState("");
  const [editActors, setEditActors] = useState("");
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  // Error from an Accept or Delete that failed, shown on that movie's card
  const [cardError, setCardError] = useState<{ id: number; message: string } | null>(null);
  const { session, isAdmin } = useContext(AuthContext);

  // ---- Auth: headers that carry the login token to the API ----
  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + session?.access_token,
  };

  // Owners can change their own movies; admins can change any movie
  const canChange = (movie: SavedMovie) =>
    isAdmin || (session !== null && movie.user_id === session.user.id);

  // ---- Load: fetch all movies from the API once, when the page first opens ----
  useEffect(() => {
    const loadMovies = async () => {
      setLoading(true);
      const response = await fetch("/api/movies");
      const data = await response.json();
      if (response.ok) {
        setMovies(data as SavedMovie[]);
      } else {
        setError(data.error ?? "Could not load movies");
      }
      setLoading(false);
    };
    loadMovies();
  }, []);

  // ---- Add: called by MovieAdd after the server saves a new movie ----
  const handleAdded = (movie: SavedMovie) => {
    setMovies([...movies, movie]);
  };

  // ---- Helper: the API's error message, or a fallback if there is none ----
  const errorMessage = async (response: Response, fallback: string) => {
    try {
      const result = await response.json();
      return result.error ?? fallback;
    } catch {
      return fallback;
    }
  };

  // ---- Accept: mark a movie as added, then swap in the updated copy ----
  const handleAccept = async (id: number) => {
    setCardError(null);
    try {
      const response = await fetch("/api/movies/" + id, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ Added: true }),
      });

      if (response.ok) {
        const updated: SavedMovie = await response.json();
        setMovies((current) => current.map((movie) => (movie.id === id ? updated : movie)));
      } else {
        setCardError({ id, message: await errorMessage(response, "Could not accept this movie.") });
      }
    } catch {
      setCardError({ id, message: "Could not reach the server. Please try again." });
    }
  };

  // ---- Delete: remove a movie, then take it out of the list ----
  const handleDelete = async (id: number) => {
    setCardError(null);
    try {
      const response = await fetch("/api/movies/" + id, {
        method: "DELETE",
        headers: authHeaders,
      });

      if (response.ok) {
        setMovies((current) => current.filter((movie) => movie.id !== id));
      } else {
        setCardError({ id, message: await errorMessage(response, "Could not delete this movie.") });
      }
    } catch {
      setCardError({ id, message: "Could not reach the server. Please try again." });
    }
  };

  // ---- Edit: load a movie into the inline form ----
  const startEditing = (movie: SavedMovie) => {
    setEditingId(movie.id);
    setEditTitle(movie.Title);
    setEditYear(String(movie.Year));
    setEditActors(movie.Actors.join(", "));
    setEditError("");
  };

  // ---- Save edit: validate and send the updated movie to the API ----
  const handleSaveEdit = async (id: number) => {
    setEditError("");
    const actors = editActors
      .split(/[\n,]/)
      .map((actor) => actor.trim())
      .filter(Boolean);

    // Same rules as the submit form and the API (schemas/movie.ts)
    const result = movieSchema.safeParse({
      Title: editTitle,
      Actors: actors,
      Year: editYear.trim() === "" ? NaN : Number(editYear),
    });
    if (!result.success) {
      setEditError(result.error.issues[0].message);
      return;
    }

    setSavingEdit(true);
    try {
      const response = await fetch("/api/movies/" + id, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify(result.data),
      });
      const saved = await response.json();
      if (!response.ok) {
        setEditError(saved.error ?? "Could not update movie.");
        return;
      }
      const updated = saved as SavedMovie;
      setMovies((current) => current.map((movie) => movie.id === id ? updated : movie));
      setEditingId(null);
    } catch {
      setEditError("Something went wrong. Please try again.");
    } finally {
      setSavingEdit(false);
    }
  };

  const loadingText = loading ? "Loading Movies..." : "";

  // ---- Page markup: form on the left, movie grid on the right ----
  return (
    <>
      {/* Two-column layout on large screens, one column on small screens */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-[20rem_1fr] gap-8 items-start">
        {/* Submit form; sticks below the header while scrolling on large screens */}
        <section className="lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-zinc-100 mb-4">
            Submit a Movie
          </h2>
          <MovieAdd onAdded={handleAdded} />
        </section>

        {/* List of submitted movies, with loading and error messages */}
        <section>
          <h2 className="text-lg font-bold text-zinc-100 mb-4">
            Submitted so far
          </h2>
          <p className="text-sm text-emerald-400">{loadingText}</p>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {movies.map((movie) => (
              <li
                key={movie.id}
                className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 hover:border-zinc-600 transition"
              >
                {/* Card banner: first letter of the title as a placeholder poster */}
                <div className="flex h-28 items-center justify-center bg-gradient-to-br from-emerald-500/30 to-teal-700/30">
                  <span className="text-5xl font-black text-zinc-100/80">
                    {movie.Title.charAt(0)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  {editingId === movie.id ? (
                    <div className="space-y-2">
                      <input
                        aria-label="Movie title"
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        placeholder="Movie title"
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                      />
                      <input
                        aria-label="Release year"
                        type="number"
                        value={editYear}
                        onChange={(event) => setEditYear(event.target.value)}
                        placeholder="Release year"
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                      />
                      <textarea
                        aria-label="Actors"
                        value={editActors}
                        onChange={(event) => setEditActors(event.target.value)}
                        placeholder="Actors, separated by commas"
                        rows={3}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                      />
                      {editError && <p className="text-xs text-rose-400">{editError}</p>}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveEdit(movie.id)}
                          disabled={savingEdit}
                          className="flex-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                        >{savingEdit ? "Saving..." : "Save"}</button>
                        <button
                          onClick={() => { setEditingId(null); setEditError(""); }}
                          className="flex-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-700"
                        >Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="font-semibold leading-tight text-zinc-100">{movie.Title}</p>
                      <p className="mt-0.5 text-sm text-zinc-500">{movie.Year}</p>
                      <p className="mt-2 line-clamp-2 text-sm text-zinc-400">{movie.Actors.join(", ")}</p>
                    </>
                  )}
                  {/* Accept, Edit and Delete actions, shown by auth level */}
                  <div className="mt-auto flex gap-2 pt-4">
                    {canChange(movie) && (
                    <button
                      onClick={() => startEditing(movie)}
                      disabled={editingId !== null}
                      className="flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30 hover:bg-sky-500/25 disabled:opacity-40"
                    >
                      Edit
                    </button>
                    )}
                    {/* Admins can accept; everyone else just sees the status */}
                    {isAdmin ? (
                    <button
                      onClick={() => handleAccept(movie.id)}
                      className={
                        movie.Added
                          ? "flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/40"
                          : "flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold bg-zinc-800 text-zinc-200 hover:bg-emerald-500 hover:text-zinc-950 transition cursor-pointer"
                      }
                    >
                      {movie.Added ? "Accepted ✓" : "Accept"}
                    </button>
                    ) : (
                      movie.Added && (
                        <span className="flex-1 rounded-lg px-3 py-1.5 text-center text-sm font-semibold bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/40">
                          Accepted ✓
                        </span>
                      )
                    )}
                    {canChange(movie) && (
                    <button
                      onClick={() => handleDelete(movie.id)}
                      className="flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold text-rose-400 ring-1 ring-zinc-800 hover:bg-rose-500/10 hover:ring-rose-500/40 transition cursor-pointer"
                    >
                      Delete
                    </button>
                    )}
                  </div>
                  {/* Error from a failed Accept or Delete on this movie */}
                  {cardError?.id === movie.id && (
                    <p className="mt-2 text-xs text-rose-400">{cardError.message}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
};
