# newspin (working name)

**The home page is a daily news-map game.** Read 5 of today's news stories with the
place names hidden, drop a pin where each one happened, and score up to 1,000 points
per round by how close you got. After each guess, the real news card is shown. You can
play without signing up. Finish to get a streak, a share text that doesn't give away the answers, and a
challenge link that pits your friends against your score on the same puzzle.

The original reading pilot (sign in with Google, swipe ~15 stories) lives on at **`/brief`**.

Each round has a **2-minute timer** (no pin when time runs out = 0 points). Locking in is followed by a
short suspense beat, then the map flies to both points, draws the line and drops the answer pin, with
confetti for great guesses. Players can **save progress with Google** at any time: it attaches Google to
their anonymous account, so nothing is lost. Optional background music plays from `public/audio.mp3`.

Stack: Next.js 16 · Tailwind v4 · Supabase (Postgres + anonymous & Google auth) · MapLibre GL globe with
free [OpenFreeMap](https://openfreemap.org) tiles (no API key) · Vercel. Costs ₹0.

---

## Game setup (on top of the setup below)

1. **SQL Editor → New query**: paste the whole [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
   It's safe to re-run: the brief tables stay as they are, and the game tables and functions are added.
2. Optional: run [`supabase/seed.sql`](supabase/seed.sql) for 5 sample rounds dated today (famous places, not news).
   Delete them before launch: `delete from public.rounds where source_name = 'Sample round';`
3. **Authentication → Sign In / Providers → Allow anonymous sign-ins: ON.** Players get a
   silent anonymous account on their first guess, which is what saves their score, streak and challenge link.
   Supabase rate-limits anonymous sign-ins per IP by default. If bots ever become a problem, turn on CAPTCHA
   (Cloudflare Turnstile is free) under **Authentication → Attack Protection**.
4. **Authentication → Sign In / Providers → "Allow manual linking": ON.** This is what lets "Save progress"
   attach Google to an anonymous player. Google sign-in itself is set up in step 2 of the one-time setup below.
5. **Music (optional):** drop your track at `public/audio.mp3`. If the file isn't there, the 🔊 button hides itself.
6. Pick the real name in [`src/config/site.ts`](src/config/site.ts) (`game.name`) and set
   `game.launchDate` to the day of puzzle #1.

## Every night: tomorrow's 5 rounds (~20 min)

Either write a SQL file like [`supabase/puzzles/2026-12-07.sql`](supabase/puzzles/2026-12-07.sql) and run it
in the SQL Editor, or use **Table Editor → rounds → Insert row** 5 times (or import a CSV with these columns):

| column | example | notes |
|---|---|---|
| `play_date` | 2026-12-09 | the day it goes live (midnight IST) |
| `position` | 1 … 5 | **1 = easiest, 5 = hardest** |
| `snippet` | Floods cut off ███ after the river burst its banks overnight… | what players read. **No place names.** |
| `clue` | Monsoon season ended weeks ago. | optional extra line |
| `place_name` | Kochi | the answer, shown after the guess |
| `country` | India | full name ("United States", not "US") |
| `continent` | Asia | Africa, Asia, Europe, North America, South America, Oceania, Antarctica |
| `lat`, `lng` | 9.9312, 76.2673 | right-click the spot in Google Maps and click the numbers to copy them |
| `headline`, `body` | the news card shown after guessing | ~80 words, same Gemini prompt as the brief |
| `source_name`, `source_url` | The Hindu, https://… | |

The database refuses a row if the snippet or clue names the place or country (whole words), if the
coordinates are out of range, or if that day already has that position. Demonyms ("Kenyan police")
slip past the check, so watch for them yourself.

**Editorial rules:** skip stories about deaths, attacks and disasters with casualties ("guess where 200
people died" is not a game). Mix India, world, business, tech and science. Double-check every pin, because a
wrong answer is the fastest way to lose trust.

**Before bed**, run query `G0` in [`supabase/queries.sql`](supabase/queries.sql): you want 5 rows for tomorrow.

## Is the game working?

[`supabase/queries.sql`](supabase/queries.sql) → the **GAME METRICS** block: daily players and completion
rate (G1), **share rate** (G2), **new players per sharer** (G3), **D1 / D7 retention** (G4),
which rounds were too hard (G5), and today's top scores (G6).

---

## One-time setup (~30–45 min)

### 1. Supabase project
1. Create a free project at [supabase.com](https://supabase.com). Pick the **Mumbai (ap-south-1)** region.
2. **SQL Editor → New query**: paste [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. Optional: run [`supabase/seed.sql`](supabase/seed.sql) for a 4-card "how this works" brief.
4. **Project Settings → API keys**: copy the **Project URL** and the **publishable** (or `anon`) key.

### 2. Google login
1. [Google Cloud Console](https://console.cloud.google.com) → create a project.
2. **APIs & Services → OAuth consent screen**: External, app name `brief`, your email as support contact. Scopes: just the defaults (email, profile, openid). **Publish the app** (switch from "Testing" to "In production"; basic scopes need no Google review), otherwise only test users can sign in.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** → Web application.
   - **Authorized redirect URI:** `https://<your-project-ref>.supabase.co/auth/v1/callback`
     (Supabase shows this exact URL on the Google provider page.)
   - **Also add** `https://<your-app>.vercel.app/auth/google` and `http://localhost:3000/auth/google`.
     The app gets Google's ID token on its own domain (see "Why /sb" below).
4. Copy the **Client ID** and **Client secret**. The Client ID also goes in `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
5. Supabase → **Authentication → Sign In / Providers → Google**: enable, paste both, save.

### 3. Run locally
```bash
cp .env.example .env.local   # fill in the two Supabase values
npm install
npm run dev                  # http://localhost:3000
```
Supabase → **Authentication → URL Configuration**: add `http://localhost:3000/**` to **Redirect URLs**.

### 4. Deploy to Vercel
1. Push this repo to GitHub, then **vercel.com → Add New → Project → import it**.
2. Add the same two environment variables → **Deploy**.
3. Back in Supabase → **Authentication → URL Configuration**:
   - **Site URL:** `https://<your-app>.vercel.app`
   - **Redirect URLs:** add `https://<your-app>.vercel.app/**`
4. Open the live URL on your phone, sign in, and you're ready to post on LinkedIn.

---

## Brief: every morning (~15 min)

1. Pick 10–15 stories from public news sites.
2. Summarize each one in the Gemini app with this prompt:

   > Summarize this news article in 80–100 words for an Indian reader. Neutral,
   > factual tone, no opinions, no clickbait, no emojis. Lead with what happened,
   > then why it matters. Also give a headline under 12 words, sentence case.
   > [paste article text or link]

3. Supabase → **Table Editor → stories → Insert row** for each one:

   | column | example |
   |---|---|
   | `brief_date` | defaults to today (IST). Set tomorrow's date to prepare the night before. |
   | `position` | 1, 2, 3… (order in the brief) |
   | `headline` | RBI holds repo rate at 5.5% |
   | `body` | the 80–100 word summary |
   | `source_name` | The Hindu |
   | `source_url` | link to the public article |

   Tip: for speed, fill a Google Sheet with those columns and use **Insert → Import data from CSV**.

The app always shows the latest day that has stories, so if you skip a morning,
readers see yesterday's brief.
Stories dated in the future stay hidden until that day starts (midnight IST).

---

## Is the brief working?

[`supabase/queries.sql`](supabase/queries.sql) has ready-made queries for the SQL Editor:
signups per day, daily readers and completion rate, **recurring readers (2+ days in the last week)**,
next-day and 7-day retention by signup day, all feedback with names, and your most loyal readers.

Every Google sign-up also appears under **Authentication → Users**.

---

## Why /sb (ISP blocking)

Several Indian ISPs (ACT/Beam, Jio, Airtel) block `*.supabase.co`. So the browser never calls Supabase
directly: it calls `/sb/...` on our own domain, and `next.config.ts` forwards that to Supabase from
Vercel's servers. Google sign-in also skips Supabase's OAuth redirect (it returns to `supabase.co`):
`src/lib/google.ts` gets an ID token straight from Google, lands on `/auth/google`, and passes it to
Supabase through `/sb`. If your own connection blocks Supabase, local `npm run dev` can't reach it
either; switch your Mac's DNS to DNS-over-HTTPS (e.g. Cloudflare 1.1.1.1 app) or use a hotspot.

## Where things live

| Path | What |
|---|---|
| `src/config/site.ts` | Game name, tagline and launch date; brief name and tagline |
| `src/app/page.tsx` | Player dashboard (home): today's status, stats, last 7 days, rank; new visitors see how it works |
| `src/app/play/page.tsx` | Today's game (loads clues only, never answers) |
| `src/app/c/[playId]/` | Challenge links + their WhatsApp/LinkedIn preview image |
| `src/components/game/Game.tsx` | Game flow: clue → pin → reveal → next → results |
| `src/components/game/WorldMap.tsx` | MapLibre globe: tap/drag your pin, suspense pulse, animated line + answer drop |
| `src/components/game/RoundTimer.tsx` | 2-minute countdown per round (survives reloads) |
| `src/components/game/AccountButton.tsx` | "Save progress" with Google (links the anonymous account) |
| `src/components/game/MusicToggle.tsx` | Background music from `public/audio.mp3` |
| `scripts/copy-maplibre-worker.mjs` | Copies MapLibre's worker into `public/` before dev/build |
| `supabase/puzzles/` | One SQL file per day's puzzle |
| `src/components/game/ResultScreen.tsx` | Score, streak, share/challenge, friend comparison, countdown |
| `src/lib/game/` | Server data loaders, IST dates and puzzle number, share text, OG image layout |
| `src/app/brief/` + `src/components/Feed.tsx` | The reading brief (Google sign-in) |
| `src/app/login/`, `src/app/auth/` | Google sign-in for the brief |
| `src/proxy.ts` | Refreshes sessions; only `/brief` requires Google sign-in |
| `supabase/schema.sql` | All tables + the game functions (scoring happens in the database) |
| `supabase/queries.sql` | Brief and game metrics |

## How the game keeps answers secret

The `rounds` table has no read access. The browser only ever calls these functions:
`get_puzzle` (clues), `start_play`, `take_hint`, `submit_guess` (scores the guess and only then
returns the answer), `get_my_play` (resume after reload), `get_challenge` (a friend's scores,
no locations), `my_streak`, `my_stats` (dashboard), `set_nickname`, `log_event`. Each player gets one attempt per puzzle and one guess per round.
