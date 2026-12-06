# brief (working name)

A minimal, ad-free daily news brief. Sign in with Google, swipe through ~15
hand-picked stories of ~100 words each, reach "You're all caught up", done.

**Pilot goal:** find out if people come back tomorrow.

Stack: Next.js 16 · Tailwind v4 · Supabase (Google login + Postgres) · Vercel. Costs ₹0.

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
4. Copy the **Client ID** and **Client secret**.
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

## Every morning (~15 min)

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

## Is it working? (pilot metrics)

[`supabase/queries.sql`](supabase/queries.sql) has ready-made queries for the SQL Editor:
signups per day, daily readers and completion rate, **recurring readers (2+ days in the last week)**,
next-day and 7-day retention by signup day, all feedback with names, and your most loyal readers.

Every Google sign-up also appears under **Authentication → Users**.

---

## Where things live

| Path | What |
|---|---|
| `src/config/site.ts` | Product name, tagline, WhatsApp Channel link (rename here) |
| `src/app/page.tsx` | Loads today's brief on the server |
| `src/components/Feed.tsx` | Swipe/scroll-snap cards, J/K keys, progress bar, visit tracking |
| `src/components/CaughtUp.tsx` | End card: share, feedback, sign out |
| `src/app/login/` | Login page with Google button |
| `src/app/auth/` | OAuth callback and sign-out |
| `src/proxy.ts` | Refreshes the session; signed-out visitors go to `/login` |
| `supabase/` | Schema, optional seed, metrics queries |

## Deliberately not in the pilot
RSS/LLM pipeline, admin page, push notifications, bookmarks, streaks, analytics SDK,
installable app, per-story share previews, games. Add them once the pilot shows people come back.
