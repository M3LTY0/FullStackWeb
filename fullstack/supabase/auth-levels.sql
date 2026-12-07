-- Author:      jerry
-- Description: Database changes for auth levels. Run once in the Supabase
--              SQL editor. Adds an owner (user_id) to each movie and row
--              level security rules that match the API routes:
--              guests can read, users can submit and change their own
--              movies, admins can change any movie, and only admins can
--              accept a movie (set "Added").

-- ---- Owner column: who submitted each movie (older movies stay null) ----
alter table movies
  add column if not exists user_id uuid references auth.users (id) default auth.uid();

-- ---- Row level security ----
-- Policies are combined with OR, so any older "allow all" policy on movies
-- would override these. Check with:
--   select policyname, cmd from pg_policies where tablename = 'movies';
-- and drop any that are not listed below.
alter table movies enable row level security;

-- Drop first so this file can be run again safely
drop policy if exists "Anyone can read movies" on movies;
drop policy if exists "Logged in users can submit movies" on movies;
drop policy if exists "Owners and admins can update movies" on movies;
drop policy if exists "Owners and admins can delete movies" on movies;

create policy "Anyone can read movies"
  on movies for select
  using (true);

create policy "Logged in users can submit movies"
  on movies for insert to authenticated
  with check (user_id = auth.uid());

create policy "Owners and admins can update movies"
  on movies for update to authenticated
  using (user_id = auth.uid() or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Owners and admins can delete movies"
  on movies for delete to authenticated
  using (user_id = auth.uid() or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ---- Only admins can accept: block changes to "Added" from anyone else ----
-- Row level security works on whole rows, so it cannot stop an owner from
-- changing just this one column. This trigger runs before every insert and
-- update and rejects it if a non-admin tries to set or change "Added".
-- Requests from the app run as "anon" or "authenticated"; the Supabase
-- dashboard and SQL editor run as other roles, so they are not blocked.
create or replace function only_admins_accept()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated')
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin'
     and (
       (tg_op = 'INSERT' and new."Added" is true)
       or (tg_op = 'UPDATE' and new."Added" is distinct from old."Added")
     )
  then
    raise exception 'Only admins can accept movies'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists only_admins_accept on movies;
create trigger only_admins_accept
  before insert or update on movies
  for each row execute function only_admins_accept();

-- ---- Make someone an admin (they must log out and back in afterwards) ----
-- update auth.users
--   set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
--   where email = 'someone@example.com';
