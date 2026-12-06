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
