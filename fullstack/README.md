# Movie Picks

A small full-stack web app where users submit movies, then accept or withdraw them.

## Authors

- **jerry**: project setup, database connection, API routes, submit form and movie list
- **braden246-sd**: header, footer and page layout

## What it does

1. The home page loads every movie from the database and shows each one as a card.
2. The **Submit a Movie** form takes a title, a year and a list of actors. It checks the input, then saves the movie.
3. Each card has an **Accept** button that marks the movie as accepted, and a **Withdraw** button that deletes it.

## Auth levels

| Level | Can do |
| --- | --- |
| Guest | View movies |
| User (logged in) | Submit movies; edit and withdraw their own |
| Admin | Accept, edit and withdraw any movie |

To make someone an admin, run the `update auth.users ...` line at the bottom of `supabase/auth-levels.sql` with their email, then have them log out and back in.

## How the code works

The app is built with **Next.js** (React + TypeScript), styled with **Tailwind CSS**, and stores its data in a **Supabase** database.

| File | Purpose |
| --- | --- |
| `app/layout.tsx` | Wraps every page with the header and footer |
| `app/page.tsx` | Home page; shows the movie list |
| `components/MovieList.tsx` | Loads movies and handles Accept / Withdraw |
| `components/MovieAdd.tsx` | The submit form |
| `components/Header.tsx`, `components/Footer.tsx` | Site header and footer |
| `app/api/movies/route.ts` | `GET` all movies, `POST` a new movie |
| `app/api/movies/[id]/route.ts` | `PATCH` (accept) or `DELETE` (withdraw) one movie |
| `schemas/movie.ts` | Validation rules for a movie (Zod) |
| `lib/supabase.ts` | Connects to the Supabase database |
| `components/AuthProvider.tsx` | Shares the logged in session (and `isAdmin`) with every component |
| `app/login/page.tsx`, `components/LoginForm.tsx` | Log in / sign up page |
| `supabase/auth-levels.sql` | Owner column and row level security rules that decide who can change what; run once in Supabase |

The browser components never talk to the database directly. They call the API routes, the routes validate the data with the schemas in `schemas/movie.ts`, and then the routes read or write the `movies` table through Supabase.

## Running it

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your Supabase details:

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```

3. Start the development server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```
