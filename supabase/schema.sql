-- brief: pilot schema
-- Run once in Supabase → SQL Editor → New query → paste → Run.

-- ─────────────────────────────────────────────────────────────
-- stories: you add these each morning in Table Editor
-- ─────────────────────────────────────────────────────────────
create table if not exists public.stories (
  id           uuid primary key default gen_random_uuid(),
  brief_date   date not null default ((now() at time zone 'Asia/Kolkata')::date),
  position     smallint not null default 1,
  headline     text not null check (char_length(headline) between 5 and 140),
  body         text not null check (char_length(body) between 20 and 1200),
  source_name  text,
  source_url   text,
  created_at   timestamptz not null default now()
);

create index if not exists stories_brief_idx
  on public.stories (brief_date desc, position asc);

alter table public.stories enable row level security;

-- Signed-in readers can read stories dated today (IST) or earlier.
-- Stories you add tonight with tomorrow's date stay hidden until midnight IST.
drop policy if exists "readers can read published stories" on public.stories;
create policy "readers can read published stories"
  on public.stories for select
  to authenticated
  using (brief_date <= (now() at time zone 'Asia/Kolkata')::date);

grant select on public.stories to authenticated;

-- ─────────────────────────────────────────────────────────────
-- visits: one row per reader per day — this is your retention data
-- ─────────────────────────────────────────────────────────────
create table if not exists public.visits (
  user_id       uuid not null references auth.users (id) on delete cascade,
  visited_on    date not null default ((now() at time zone 'Asia/Kolkata')::date),
  furthest      smallint not null default 0,      -- furthest card reached
  completed     boolean not null default false,   -- reached "all caught up"
  first_seen_at timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  primary key (user_id, visited_on)
);

-- No policies: readers can't read or write this table directly.
-- They can only record their own visit through record_visit() below.
alter table public.visits enable row level security;

create or replace function public.record_visit(
  p_furthest  int     default 0,
  p_completed boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  insert into public.visits (user_id, furthest, completed)
  values (auth.uid(), least(greatest(p_furthest, 0), 999), p_completed)
  on conflict (user_id, visited_on) do update
    set furthest     = greatest(public.visits.furthest, excluded.furthest),
        completed    = public.visits.completed or excluded.completed,
        last_seen_at = now();
end;
$$;

revoke all on function public.record_visit(int, boolean) from public, anon;
grant execute on function public.record_visit(int, boolean) to authenticated;

-- ─────────────────────────────────────────────────────────────
-- feedback: the box on the "all caught up" card
-- ─────────────────────────────────────────────────────────────
create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  message    text not null check (char_length(message) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

drop policy if exists "readers can send feedback" on public.feedback;
create policy "readers can send feedback"
  on public.feedback for insert
  to authenticated
  with check (user_id = auth.uid());

grant insert on public.feedback to authenticated;

-- ═════════════════════════════════════════════════════════════
-- THE GAME: drop a pin where today's news happened
-- Safe to re-run. Answers never leave the database until a player
-- has guessed: the browser only ever gets clues, then a reveal.
-- Needs: Authentication → Sign In / Providers → "Allow anonymous sign-ins" ON.
-- ═════════════════════════════════════════════════════════════

create or replace function public.ist_today()
returns date
language sql stable
set search_path = ''
as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

-- True if `term` appears in `txt` as a whole word or phrase (case-insensitive).
create or replace function public.mentions(txt text, term text)
returns boolean
language sql immutable
set search_path = ''
as $$
  select txt ~* ('\m' || regexp_replace(term, '([.*+?^${}()|\[\]\\])', '\\\1', 'g') || '\M')
$$;

-- ─────────────────────────────────────────────────────────────
-- rounds: the only table you fill in (Table Editor), 5 rows per day
-- ─────────────────────────────────────────────────────────────
create table if not exists public.rounds (
  id          uuid primary key default gen_random_uuid(),
  play_date   date not null,                       -- the day it goes live (midnight IST)
  position    smallint not null check (position between 1 and 5),  -- 1 = easiest
  snippet     text not null check (char_length(snippet) between 20 and 400),
  clue        text check (clue is null or char_length(clue) <= 160),
  place_name  text not null check (char_length(place_name) between 2 and 80),
  country     text not null check (char_length(country) between 2 and 60),
  continent   text not null check (continent in
                ('Africa','Asia','Europe','North America','South America','Oceania','Antarctica')),
  lat         double precision not null check (lat between -90 and 90),
  lng         double precision not null check (lng between -180 and 180),
  headline    text not null check (char_length(headline) between 5 and 140),
  body        text not null check (char_length(body) between 20 and 800),
  source_name text,
  source_url  text,
  created_at  timestamptz not null default now(),
  unique (play_date, position),
  -- Leak guard: the answer can't appear (as a whole word) in what players see
  -- before guessing. Demonyms like "Kenyan" are on you to catch.
  constraint rounds_no_answer_in_snippet check (
    not public.mentions(snippet || ' ' || coalesce(clue, ''), place_name) and
    not public.mentions(snippet || ' ' || coalesce(clue, ''), country)
  )
);

-- No policies: nobody reads rounds directly. Clues come from get_puzzle(),
-- answers only from submit_guess() after a guess is locked in.
alter table public.rounds enable row level security;

-- ─────────────────────────────────────────────────────────────
-- players / plays / hints / guesses / events: written by the app
-- ─────────────────────────────────────────────────────────────
create table if not exists public.players (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  nickname   text not null check (char_length(nickname) between 1 and 24),
  updated_at timestamptz not null default now()
);

create table if not exists public.plays (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  play_date     date not null,                        -- which day's puzzle
  played_on     date not null default public.ist_today(), -- when it was played (streaks)
  challenged_by uuid references public.plays (id) on delete set null,
  total_score   int not null default 0,
  rounds_done   smallint not null default 0,
  completed     boolean not null default false,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz,
  unique (user_id, play_date)                         -- one attempt per puzzle
);
create index if not exists plays_date_idx on public.plays (play_date);
create index if not exists plays_challenged_by_idx on public.plays (challenged_by);

create table if not exists public.hints (
  play_id  uuid not null references public.plays (id) on delete cascade,
  round_id uuid not null references public.rounds (id) on delete cascade,
  level    smallint not null check (level between 1 and 2), -- 1 continent, 2 country
  primary key (play_id, round_id)
);

create table if not exists public.guesses (
  play_id     uuid not null references public.plays (id) on delete cascade,
  round_id    uuid not null references public.rounds (id) on delete cascade,
  guess_lat   double precision,              -- null = time ran out with no pin
  guess_lng   double precision,
  distance_km int,
  hints_used  smallint not null default 0,
  points      int not null,
  created_at  timestamptz not null default now(),
  primary key (play_id, round_id)                     -- one guess per round
);

-- Upgrade for databases created before the 2-minute timer existed.
alter table public.guesses
  alter column guess_lat drop not null,
  alter column guess_lng drop not null,
  alter column distance_km drop not null;

create table if not exists public.events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  play_id    uuid references public.plays (id) on delete set null,
  kind       text not null check (kind in ('share', 'copy')),
  created_at timestamptz not null default now()
);

-- Locked down: the app only goes through the functions below.
alter table public.players enable row level security;
alter table public.plays   enable row level security;
alter table public.hints   enable row level security;
alter table public.guesses enable row level security;
alter table public.events  enable row level security;

-- ─────────────────────────────────────────────────────────────
-- Scoring: full 1,000 within 25 km, then decays (500 km ≈ 620, 1,000 km ≈ 380).
-- Hints cap the round: continent ×0.8, country ×0.5.
-- ─────────────────────────────────────────────────────────────
create or replace function public.distance_km(
  lat1 double precision, lng1 double precision,
  lat2 double precision, lng2 double precision
)
returns double precision
language sql immutable
set search_path = ''
as $$
  select 2 * 6371 * asin(least(1, sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  )))
$$;

create or replace function public.round_points(p_km double precision, p_hints int)
returns int
language sql immutable
set search_path = ''
as $$
  select round(
    (case when p_km <= 25 then 1000 else 1000 * exp(-(p_km - 25) / 1000.0) end)
    * (case p_hints when 0 then 1.0 when 1 then 0.8 else 0.5 end)
  )::int
$$;

-- Everything the player sees after guessing one round.
create or replace function public.round_reveal(p_play_id uuid, p_round_id uuid)
returns jsonb
language sql stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'round_id',    r.id,
    'position',    r.position,
    'guess',       case when g.guess_lat is null then null
                        else jsonb_build_object('lat', g.guess_lat, 'lng', g.guess_lng) end,
    'answer',      jsonb_build_object('lat', r.lat, 'lng', r.lng,
                                      'place_name', r.place_name, 'country', r.country),
    'distance_km', g.distance_km,
    'points',      g.points,
    'hints_used',  g.hints_used,
    'card',        jsonb_build_object('headline', r.headline, 'body', r.body,
                                      'source_name', r.source_name, 'source_url', r.source_url)
  )
  from public.guesses g
  join public.rounds r on r.id = g.round_id
  where g.play_id = p_play_id and g.round_id = p_round_id
$$;

-- ─────────────────────────────────────────────────────────────
-- Functions the app calls
-- ─────────────────────────────────────────────────────────────

-- Clues only (no answers). Today by default; past days for challenge links.
create or replace function public.get_puzzle(p_date date default null)
returns table (id uuid, play_date date, "position" smallint, snippet text, clue text)
language sql stable
security definer
set search_path = ''
as $$
  select r.id, r.play_date, r.position, r.snippet, r.clue
  from public.rounds r
  where r.play_date = coalesce(p_date, public.ist_today())
    and r.play_date <= public.ist_today()
  order by r.position
$$;

-- Start (or resume) your attempt at a puzzle. Returns the play id.
create or replace function public.start_play(p_date date, p_challenged_by uuid default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id  uuid;
  v_ref uuid;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if p_date is null or p_date > public.ist_today()
     or not exists (select 1 from public.rounds where play_date = p_date) then
    raise exception 'no puzzle for %', p_date;
  end if;

  select id into v_id from public.plays where user_id = v_uid and play_date = p_date;
  if v_id is not null then return v_id; end if;

  -- Credit the friend who sent the link (same puzzle, not yourself).
  if p_challenged_by is not null then
    select id into v_ref from public.plays
    where id = p_challenged_by and play_date = p_date and user_id <> v_uid;
  end if;

  insert into public.plays (user_id, play_date, challenged_by)
  values (v_uid, p_date, v_ref)
  on conflict (user_id, play_date) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id from public.plays where user_id = v_uid and play_date = p_date;
  end if;
  return v_id;
end;
$$;

-- Reveal a hint for a round you haven't guessed yet: level 1 continent, 2 country.
create or replace function public.take_hint(p_play_id uuid, p_round_id uuid, p_level int)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_play  public.plays;
  v_round public.rounds;
  v_level smallint;
begin
  select * into v_play from public.plays where id = p_play_id and user_id = auth.uid();
  if not found then raise exception 'play not found'; end if;
  select * into v_round from public.rounds where id = p_round_id and play_date = v_play.play_date;
  if not found then raise exception 'round not found'; end if;
  if exists (select 1 from public.guesses where play_id = p_play_id and round_id = p_round_id) then
    raise exception 'round already guessed';
  end if;

  insert into public.hints (play_id, round_id, level)
  values (p_play_id, p_round_id, least(greatest(p_level, 1), 2))
  on conflict (play_id, round_id)
    do update set level = greatest(public.hints.level, excluded.level)
  returning level into v_level;

  return jsonb_build_object(
    'level',     v_level,
    'continent', v_round.continent,
    'country',   case when v_level >= 2 then v_round.country end
  );
end;
$$;

-- Lock in a guess. Scores it, saves it, returns the reveal + updated totals.
create or replace function public.submit_guess(
  p_play_id uuid, p_round_id uuid, p_lat double precision, p_lng double precision
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_play  public.plays;
  v_round public.rounds;
  v_hints int;
  v_km    double precision;
  v_total int;
begin
  -- Both null = the 2-minute timer ran out before a pin was dropped (0 points).
  if (p_lat is null) <> (p_lng is null)
     or (p_lat is not null and (p_lat not between -90 and 90 or p_lng not between -180 and 180)) then
    raise exception 'invalid coordinates';
  end if;

  select * into v_play from public.plays where id = p_play_id and user_id = auth.uid();
  if not found then raise exception 'play not found'; end if;
  select * into v_round from public.rounds where id = p_round_id and play_date = v_play.play_date;
  if not found then raise exception 'round not found'; end if;

  if not exists (select 1 from public.guesses where play_id = p_play_id and round_id = p_round_id) then
    select coalesce(max(level), 0) into v_hints
    from public.hints where play_id = p_play_id and round_id = p_round_id;
    v_km := case when p_lat is null then null
                 else public.distance_km(p_lat, p_lng, v_round.lat, v_round.lng) end;

    insert into public.guesses (play_id, round_id, guess_lat, guess_lng, distance_km, hints_used, points)
    values (p_play_id, p_round_id, p_lat, p_lng, round(v_km)::int, v_hints,
            coalesce(public.round_points(v_km, v_hints), 0))
    on conflict (play_id, round_id) do nothing;

    select count(*) into v_total from public.rounds where play_date = v_play.play_date;
    update public.plays p
    set total_score = s.total,
        rounds_done = s.done,
        completed   = s.done >= v_total,
        finished_at = case when s.done >= v_total then coalesce(p.finished_at, now()) end
    from (select coalesce(sum(points), 0)::int as total, count(*)::int as done
          from public.guesses where play_id = p_play_id) s
    where p.id = p_play_id
    returning p.* into v_play;
  end if;

  return public.round_reveal(p_play_id, p_round_id) || jsonb_build_object(
    'play', jsonb_build_object('total_score', v_play.total_score,
                               'rounds_done', v_play.rounds_done,
                               'completed',   v_play.completed)
  );
end;
$$;

-- Your attempt at a puzzle (to resume after a reload), or null.
create or replace function public.get_my_play(p_date date)
returns jsonb
language sql stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id',          p.id,
    'total_score', p.total_score,
    'rounds_done', p.rounds_done,
    'completed',   p.completed,
    'reveals', coalesce((
      select jsonb_agg(public.round_reveal(p.id, g.round_id) order by r.position)
      from public.guesses g join public.rounds r on r.id = g.round_id
      where g.play_id = p.id), '[]'::jsonb),
    'hints', coalesce((
      select jsonb_object_agg(h.round_id, jsonb_build_object(
        'level', h.level, 'continent', r.continent,
        'country', case when h.level >= 2 then r.country end))
      from public.hints h join public.rounds r on r.id = h.round_id
      where h.play_id = p.id), '{}'::jsonb)
  )
  from public.plays p
  where p.user_id = auth.uid() and p.play_date = p_date
$$;

-- A player's display name: their chosen nickname, else their Google first name.
create or replace function public.display_name(p_user_id uuid)
returns text
language sql stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select nickname from public.players where user_id = p_user_id),
    nullif(split_part(coalesce(
      (select u.raw_user_meta_data ->> 'full_name' from auth.users u where u.id = p_user_id),
      (select i.identity_data ->> 'full_name' from auth.identities i
       where i.user_id = p_user_id and i.provider = 'google' limit 1),
      ''), ' ', 1), '')
  )
$$;

-- Public view of someone's play, for challenge links. Scores only, no locations.
create or replace function public.get_challenge(p_play_id uuid)
returns jsonb
language sql stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id',          p.id,
    'play_date',   p.play_date,
    'nickname',    public.display_name(p.user_id),
    'total_score', p.total_score,
    'completed',   p.completed,
    'is_mine',     coalesce(p.user_id = auth.uid(), false),
    'rounds', coalesce((
      select jsonb_agg(jsonb_build_object(
        'position', r.position, 'points', g.points, 'distance_km', g.distance_km)
        order by r.position)
      from public.guesses g join public.rounds r on r.id = g.round_id
      where g.play_id = p.id), '[]'::jsonb)
  )
  from public.plays p
  where p.id = p_play_id
$$;

-- Current and best daily streak (only puzzles finished on their own day count).
create or replace function public.my_streak()
returns jsonb
language sql stable
security definer
set search_path = ''
as $$
  with days as (
    select distinct play_date as d
    from public.plays
    where user_id = auth.uid() and completed and play_date = played_on
  ),
  runs as (
    select max(d) as last_day, count(*)::int as len
    from (select d, d - (row_number() over (order by d))::int as grp from days) t
    group by grp
  )
  select jsonb_build_object(
    'current', coalesce((select len from runs
                         where last_day >= public.ist_today() - 1
                         order by last_day desc limit 1), 0),
    'best',    coalesce((select max(len) from runs), 0)
  )
$$;

-- Dashboard: your totals, last 7 puzzles, and where you rank today.
create or replace function public.my_stats()
returns jsonb
language sql stable
security definer
set search_path = ''
as $$
  with mine as (
    select play_date, total_score, completed
    from public.plays
    where user_id = auth.uid()
  ),
  today as (
    select total_score from mine where play_date = public.ist_today() and completed
  )
  select jsonb_build_object(
    'played',     (select count(*) from mine where completed),
    'best_score', coalesce((select max(total_score) from mine where completed), 0),
    'avg_score',  coalesce((select round(avg(total_score))::int from mine where completed), 0),
    'recent', coalesce((
      select jsonb_agg(jsonb_build_object(
        'play_date', r.play_date, 'total_score', r.total_score, 'completed', r.completed)
        order by r.play_date desc)
      from (select * from mine order by play_date desc limit 7) r), '[]'::jsonb),
    'today_players', (select count(*) from public.plays
                      where play_date = public.ist_today() and completed),
    'today_rank', (select 1 + count(*) from public.plays p, today t
                   where p.play_date = public.ist_today() and p.completed
                     and p.total_score > t.total_score
                   having (select count(*) from today) > 0)
  )
$$;

create or replace function public.get_nickname()
returns text
language sql stable
security definer
set search_path = ''
as $$ select public.display_name(auth.uid()) $$;

create or replace function public.set_nickname(p_nickname text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_name text := left(btrim(coalesce(p_nickname, '')), 24);
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if v_name = '' then return; end if;
  insert into public.players (user_id, nickname) values (auth.uid(), v_name)
  on conflict (user_id) do update set nickname = excluded.nickname, updated_at = now();
end;
$$;

create or replace function public.log_event(p_kind text, p_play_id uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then return; end if;
  insert into public.events (user_id, play_id, kind)
  values (auth.uid(),
          (select id from public.plays where id = p_play_id and user_id = auth.uid()),
          p_kind);
end;
$$;

-- Permissions: helpers are private; anyone can read clues and challenges;
-- signed-in players (anonymous ones included) can play.
revoke all on function public.distance_km(double precision, double precision, double precision, double precision) from public, anon, authenticated;
revoke all on function public.round_points(double precision, int) from public, anon, authenticated;
revoke all on function public.round_reveal(uuid, uuid) from public, anon, authenticated;
revoke all on function public.mentions(text, text) from public, anon, authenticated;
revoke all on function public.display_name(uuid) from public, anon, authenticated;
revoke all on function public.get_puzzle(date) from public;
revoke all on function public.get_challenge(uuid) from public;
revoke all on function public.start_play(date, uuid) from public, anon;
revoke all on function public.take_hint(uuid, uuid, int) from public, anon;
revoke all on function public.submit_guess(uuid, uuid, double precision, double precision) from public, anon;
revoke all on function public.get_my_play(date) from public, anon;
revoke all on function public.my_streak() from public, anon;
revoke all on function public.my_stats() from public, anon;
revoke all on function public.get_nickname() from public, anon;
revoke all on function public.set_nickname(text) from public, anon;
revoke all on function public.log_event(text, uuid) from public, anon;

grant execute on function public.get_puzzle(date)     to anon, authenticated;
grant execute on function public.get_challenge(uuid)  to anon, authenticated;
grant execute on function public.start_play(date, uuid) to authenticated;
grant execute on function public.take_hint(uuid, uuid, int) to authenticated;
grant execute on function public.submit_guess(uuid, uuid, double precision, double precision) to authenticated;
grant execute on function public.get_my_play(date)    to authenticated;
grant execute on function public.my_streak()          to authenticated;
grant execute on function public.my_stats()           to authenticated;
grant execute on function public.get_nickname()       to authenticated;
grant execute on function public.set_nickname(text)   to authenticated;
grant execute on function public.log_event(text, uuid) to authenticated;
