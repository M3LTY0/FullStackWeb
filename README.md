# Movie Picks: IMR Movie Portal
 
A full-stack web app built for **Internet Movies Rental (IMR)** to manage its movie database. Guests can browse the catalogue, signed-in users can submit movies, and admins can accept, edit and delete any movie.
 
- **Live site:** https://full-stack-web-tud4.vercel.app
- **Repository:** https://github.com/M3LTY0/FullStackWeb
 
## Built with
 
- **Next.js** (React + TypeScript, App Router) with **Tailwind CSS**
- **Supabase** for the database, authentication and row-level security
- **React Hook Form** and **Zod** for validation, shared by the forms and the API
- **Vercel** for hosting
 
## Features
 
- Movie list showing each movie's **title, actors and release year**
- **Add** a movie (signed-in users), with validation on every field
- **Edit** and **delete** (Withdraw) a movie, inline on its card
- **Accept** a movie (admins only)
- **Log in / sign up** with Supabase Auth
- Static, sticky **navbar** and a site **footer** on every page
 
## Auth levels
 
| Level | Can do |
| --- | --- |
| Guest | View movies |
| User (logged in) | Submit movies; edit and withdraw their own |
| Admin | Accept, edit and withdraw any movie |
 
The rules are enforced in the database by row-level security (`supabase/auth-levels.sql`), not just by hiding buttons, so they hold even if someone calls the API directly.
 
## Admin account (for testing)
 
| Email | Password |
| --- | --- |
| `admin@fullstack.com` | `password123` |
 
You can also create your own regular account from the **Log In** page.
 
To make another account an admin, run the `update auth.users ...` line at the bottom of `supabase/auth-levels.sql` with their email in the Supabase SQL editor, then have them log out and back in.
 
## Group contributions
 
| Member | GitHub | Contributions |
| --- | --- | --- |
| Olafehintolu (Jerry) Folarin-Lewu | `jerry` / `M3LTY0` | Created the repo and project setup; Supabase connection (`lib/supabase.ts`); API routes for listing, adding, updating and deleting movies (`app/api/movies`); Zod validation schemas (`schemas/`); the submit form (`MovieAdd.tsx`) and movie list with Accept / Withdraw (`MovieList.tsx`); auth levels: log in / sign up page (`LoginForm.tsx`, `app/login`), `AuthProvider.tsx`, and the row-level security rules (`supabase/auth-levels.sql`); header comments and README; reviewed and merged pull requests |
| Braden Ouellet | `braden246-sd` | Header and footer (`Header.tsx`, `Footer.tsx`); sticky header that stays visible while scrolling; Home link that scrolls back to the top; dark theme and page layout around the header and footer |
| Mathis | `mathis_` | Edit movie feature: the inline edit form on each movie card (`MovieList.tsx`) and the `PATCH` support for updating a movie's title, actors and year |
 
## How the code works
 
The browser components never talk to the database directly. They call the API routes with the user's login token, the routes validate the data with the Zod schemas, and then they read or write the `movies` table in Supabase as that user, so the database's row-level security decides what each user is allowed to change.
 
| File | Purpose |
| --- | --- |
| `app/layout.tsx` | Wraps every page with the auth provider, header and footer |
| `app/page.tsx` | Home page; shows the movie list |
| `app/login/page.tsx`, `components/LoginForm.tsx` | Log in / sign up page |
| `components/AuthProvider.tsx` | Shares the logged-in session (and `isAdmin`) with every component |
| `components/MovieList.tsx` | Loads movies and handles Edit, Accept and Withdraw |
| `components/MovieAdd.tsx` | The submit form |
| `components/Header.tsx`, `components/Footer.tsx` | Site header and footer |
| `app/api/movies/route.ts` | `GET` all movies, `POST` a new movie |
| `app/api/movies/[id]/route.ts` | `PATCH` (edit or accept) or `DELETE` (withdraw) one movie |
| `schemas/movie.ts`, `schemas/login.ts` | Validation rules for movies and the login form (Zod) |
| `lib/supabase.ts` | Supabase clients: a shared one, and one that acts as the logged-in user |
| `supabase/auth-levels.sql` | Owner column and row-level security rules; run once in Supabase |
 
## Running it locally
 
1. Go into the app folder and install dependencies:
 
```bash
cd fullstack
npm install
```
 
2. Create a `.env.local` file in `fullstack/` with your Supabase details:
 
```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```
 
   `.env.local` is ignored by git, so the keys are never committed.
 
3. In the Supabase SQL editor, run `supabase/auth-levels.sql` once.
 
4. Start the development server and open http://localhost:3000:
 
```bash
npm run dev
```
 
