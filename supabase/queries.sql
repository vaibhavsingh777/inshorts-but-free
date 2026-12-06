-- Pilot metrics. Paste any block into Supabase → SQL Editor and run it.

-- 1. Total signups and signups per day
select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) as signups
from auth.users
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
