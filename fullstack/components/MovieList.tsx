/*
 * Authors:     jerry        - 2026-11-30, movie list, accept and withdraw
 *              braden246-sd - 2026-12-02, page layout around header and footer
 * Description: The main screen of the Movie Picks app. Its inputs are the
 *              movies loaded from GET /api/movies when the page opens, new
 *              movies passed up from the MovieAdd form, and the user's clicks
 *              on each movie's Accept and Withdraw buttons. Processing keeps
 *              the list in React state: Accept sends a PATCH request to mark
 *              the movie as added, Withdraw sends a DELETE request, and the
 *              list is updated only when the server confirms the change. The
 *              output is a two-column page with the submit form on the left
 *              and a grid of movie cards (title, year, actors and buttons) on
 *              the right, plus loading and error messages.
 */
"use client";
import { useState, useEffect } from "react";
import { MovieAdd } from "@/components/MovieAdd";
import { SavedMovie } from "@/schemas/movie";

export const MovieList = () => {
  // ---- State: the movies shown, whether they are loading, any load error ----
  const [movies, setMovies] = useState<SavedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // ---- Accept: mark a movie as added, then swap in the updated copy ----
  const handleAccept = async (id: number) => {
    const response = await fetch("/api/movies/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Added: true }),
    });

    if (response.ok) {
      const updated: SavedMovie = await response.json();
      setMovies(movies.map((movie) => (movie.id === id ? updated : movie)));
    }
  };

  // ---- Withdraw: delete a movie, then remove it from the list ----
  const handleWithdraw = async (id: number) => {
    const response = await fetch("/api/movies/" + id, { method: "DELETE" });

    if (response.ok) {
      setMovies(movies.filter((movie) => movie.id !== id));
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
                  <p className="font-semibold leading-tight text-zinc-100">{movie.Title}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">{movie.Year}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-400">{movie.Actors.join(", ")}</p>
                  {/* Accept / Withdraw buttons; Accept turns green once accepted */}
                  <div className="mt-auto flex gap-2 pt-4">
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
                    <button
                      onClick={() => handleWithdraw(movie.id)}
                      className="flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold text-rose-400 ring-1 ring-zinc-800 hover:bg-rose-500/10 hover:ring-rose-500/40 transition cursor-pointer"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
};
