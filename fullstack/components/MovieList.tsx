"use client";
import { useState, useEffect } from "react";
import { MovieAdd } from "@/components/MovieAdd";
import { SavedMovie } from "@/schemas/movie";



export const MovieList = () => {
  const [movies, setMovies] = useState<SavedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

  const handleAdded = (movie: SavedMovie) => {
    setMovies([...movies, movie]);
  };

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

  const handleWithdraw = async (id: number) => {
    const response = await fetch("/api/movies/" + id, { method: "DELETE" });

    if (response.ok) {
      setMovies(movies.filter((movie) => movie.id !== id));
    }
  };

  const loadingText = loading ? "Loading Movies..." : "";

  return (
    <>
      {/* Placeholder: replace with the real Header component later */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <h1 className="text-xl font-bold">Header</h1>
      </header>

      <main className="max-w-6xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-[20rem_1fr] gap-8 items-start">
        <section className="lg:sticky lg:top-6">
          <h2 className="text-lg font-bold text-zinc-100 mb-4">
            Submit a Movie
          </h2>
          <MovieAdd onAdded={handleAdded} />
        </section>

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
                <div className="flex h-28 items-center justify-center bg-gradient-to-br from-emerald-500/30 to-teal-700/30">
                  <span className="text-5xl font-black text-zinc-100/80">
                    {movie.Title.charAt(0)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-semibold leading-tight text-zinc-100">{movie.Title}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">{movie.Year}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-400">{movie.Actors.join(", ")}</p>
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
