-- Brief (reading) metrics. Paste any block into Supabase → SQL Editor and run it.
-- Game metrics are further down.

-- 1. Google signups per day (anonymous game players excluded)
select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) as signups
from auth.users
where not is_anonymous
group by 1 order by 1 desc;

-- 2. Daily active readers, how many finished the brief, and average furthest card
select visited_on,
       count(*)                                   as readers,
       count(*) filter (where completed)          as finished,
       round(avg(furthest), 1)                    as avg_furthest_card
from public.visits
group by 1 order by 1 desc;

-- 3. Weekly "recurring" readers: opened the brief on 2+ days in the last 7 days
select count(*) as recurring_readers_7d
from (
  select user_id
  from public.visits
  where visited_on > (now() at time zone 'Asia/Kolkata')::date - 7
  group by user_id
  having count(*) >= 2
) t;

-- 4. Next-day and day-7 retention by signup day (the key pilot number)
with first_visit as (
  select user_id, min(visited_on) as d0 from public.visits group by user_id
)
select f.d0                                                        as cohort_day,
       count(*)                                                    as new_readers,
       count(*) filter (where exists (select 1 from public.visits v
              where v.user_id = f.user_id and v.visited_on = f.d0 + 1)) as came_back_d1,
       count(*) filter (where exists (select 1 from public.visits v
              where v.user_id = f.user_id and v.visited_on between f.d0 + 1 and f.d0 + 7)) as came_back_within_7d
from first_visit f
group by 1 order by 1 desc;

-- 5. Feedback, newest first, with who sent it
select f.created_at, u.email, u.raw_user_meta_data ->> 'full_name' as name, f.message
from public.feedback f
join auth.users u on u.id = f.user_id
order by f.created_at desc;

-- 6. Your most loyal readers
select u.email, count(*) as days_read, max(v.visited_on) as last_read
from public.visits v join auth.users u on u.id = v.user_id
group by u.email order by days_read desc limit 50;


-- ═════════════════════════════════════════════════════════════
-- GAME METRICS
-- ═════════════════════════════════════════════════════════════

-- G0. Is tomorrow's puzzle ready? Run this every night. You want 5 rows.
select position, place_name, country, lat, lng, left(snippet, 60) as snippet
from public.rounds
where play_date = public.ist_today() + 1
order by position;

-- G1. Daily players, completion rate, average score
select play_date,
       count(*)                                              as players,
       count(*) filter (where completed)                     as finished,
       round(100.0 * count(*) filter (where completed) / count(*)) as completion_pct,
       round(avg(total_score) filter (where completed))      as avg_score
from public.plays
group by 1 order by 1 desc;

-- G2. Share rate: finishers who tapped share or copy
select p.play_date,
       count(distinct p.id) filter (where p.completed)       as finished,
       count(distinct e.play_id)                             as shared,
       round(100.0 * count(distinct e.play_id) / nullif(count(distinct p.id) filter (where p.completed), 0)) as share_pct
from public.plays p
left join public.events e on e.play_id = p.id
group by 1 order by 1 desc;

-- G3. Virality: new players who arrived through a friend's challenge link,
--     and new players per sharer (the "k-factor"; above 0.3 means sharing pulls its weight)
with firsts as (
  select distinct on (user_id) user_id, play_date, challenged_by
  from public.plays order by user_id, started_at
)
select f.play_date,
       count(*)                                     as new_players,
       count(*) filter (where challenged_by is not null) as via_challenge,
       round(count(*) filter (where challenged_by is not null)::numeric
             / nullif((select count(distinct e.play_id) from public.events e
                       join public.plays p on p.id = e.play_id
                       where p.play_date = f.play_date), 0), 2) as new_players_per_sharer
from firsts f
group by 1 order by 1 desc;

-- G4. Retention: of players whose first day was D0, how many came back on D1 / within 7 days
with first_day as (
  select user_id, min(played_on) as d0 from public.plays group by user_id
)
select f.d0                                                         as cohort_day,
       count(*)                                                     as new_players,
       count(*) filter (where exists (select 1 from public.plays p
              where p.user_id = f.user_id and p.played_on = f.d0 + 1)) as back_d1,
       count(*) filter (where exists (select 1 from public.plays p
              where p.user_id = f.user_id and p.played_on between f.d0 + 1 and f.d0 + 7)) as back_within_7d
from first_day f
group by 1 order by 1 desc;

-- G5. Which rounds were too hard or too easy (average distance and points)
select r.play_date, r.position, r.place_name,
       count(g.*) as guesses, round(avg(g.distance_km)) as avg_km, round(avg(g.points)) as avg_points,
       round(avg(g.hints_used), 2) as avg_hints
from public.rounds r
left join public.guesses g on g.round_id = r.id
group by r.id order by r.play_date desc, r.position;

-- G6. Top scorers today (with nicknames)
select coalesce(pl.nickname, '(no name)') as player, p.total_score
from public.plays p left join public.players pl on pl.user_id = p.user_id
where p.play_date = public.ist_today() and p.completed
order by p.total_score desc limit 20;
