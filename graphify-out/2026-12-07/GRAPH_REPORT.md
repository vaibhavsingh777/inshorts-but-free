# Graph Report - inshorts-but-free  (2026-12-07)

## Corpus Check
- Corpus is ~17,974 words - fits in a single context window. You may not need a graph.

## Summary
- 327 nodes · 700 edges · 18 communities (10 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.84)
- Token cost: 52,745 input · 0 output

## Community Hubs (Navigation)
- Supabase Schema & RPCs
- Game Flow Components
- Product Docs & Workflow
- Challenge Pages & OG Images
- Package & Lint Config
- Account & Result UI
- Brief & Login Pages
- Auth Routes & Layout
- Map & Runtime Deps
- TypeScript Config
- Graphify Agent Rules
- get_my_play (doc)
- set_nickname (doc)
- take_hint (doc)

## God Nodes (most connected - your core abstractions)
1. `Game()` - 24 edges
2. `getSupabaseBrowser()` - 18 edges
3. `next` - 17 edges
4. `react` - 17 edges
5. `public.plays` - 17 edges
6. `compilerOptions` - 16 edges
7. `ResultScreen()` - 15 edges
8. `formatScore()` - 14 edges
9. `game` - 13 edges
10. `getSupabaseServer()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `getSupabaseServer()`  [EXTRACTED]
  src/app/auth/signout/route.ts → src/lib/supabase/server.ts
- `BriefPage()` --calls--> `Splash()`  [EXTRACTED]
  src/app/brief/page.tsx → src/components/Screens.tsx
- `Brief()` --calls--> `Message()`  [EXTRACTED]
  src/app/brief/page.tsx → src/components/Screens.tsx
- `Brief()` --calls--> `getSupabaseServer()`  [EXTRACTED]
  src/app/brief/page.tsx → src/lib/supabase/server.ts
- `ChallengeGame()` --calls--> `Game()`  [EXTRACTED]
  src/app/c/[playId]/page.tsx → src/components/game/Game.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Game RPC surface (only functions browser may call)** — readme_get_puzzle, readme_start_play, readme_take_hint, readme_submit_guess, readme_get_my_play, readme_get_challenge, readme_my_streak, readme_set_nickname, readme_log_event [EXTRACTED 1.00]
- **Rs 0 stack** — readme_nextjs_16, readme_tailwind_v4, readme_supabase, readme_maplibre_globe, readme_openfreemap, readme_vercel [EXTRACTED 1.00]
- **Puzzle content pipeline (curate, summarize, validate, release)** — readme_nightly_puzzle_curation, readme_gemini_summary_prompt, readme_place_name_leak_check, readme_editorial_rules, readme_ist_midnight_release, readme_rounds_table [INFERRED 0.85]

## Communities (18 total, 8 thin omitted)

### Community 0 - "Supabase Schema & RPCs"
Cohesion: 0.10
Nodes (24): plays_challenged_by_idx, plays_date_idx, public.display_name(), public.events, public.feedback, public.get_challenge(), public.get_my_play(), public.get_puzzle() (+16 more)

### Community 1 - "Game Flow Components"
Cohesion: 0.11
Nodes (28): ClueCard(), Game(), noSubscribe(), roundDeadline(), RoundDots(), sleep(), Stage, SuspenseBanner() (+20 more)

### Community 2 - "Product Docs & Workflow"
Cohesion: 0.06
Nodes (25): Next.js Agent Upgrade Reminders (experimental.agentUpgrade), Optional background music (public/audio.mp3), Brief metrics (signups, readers, recurring readers, retention, feedback), Brief: reading pilot at /brief (Google sign-in, ~15 stories), Challenge link + spoiler-free share text, Game metrics G0-G6 (completion, share rate, new players per sharer, D1/D7 retention), Gemini summarization prompt (80-100 words, neutral, Indian reader), get_challenge (+17 more)

### Community 3 - "Challenge Pages & OG Images"
Cohesion: 0.15
Nodes (26): alt, contentType, Image(), size, ChallengeGame(), ChallengePage(), generateMetadata(), NotFound() (+18 more)

### Community 4 - "Package & Lint Config"
Cohesion: 0.08
Nodes (32): eslintConfig, devDependencies, eslint@^10, eslint-config-next@16.5.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/d3-geo@^3.1.1, @types/geojson@^7946.0.16 (+24 more)

### Community 5 - "Account & Result UI"
Cohesion: 0.12
Nodes (27): AccountButton(), go(), GoogleIcon(), loginProblem(), noSubscribe(), signInWithGoogle(), CompareView(), COLORS (+19 more)

### Community 6 - "Brief & Login Pages"
Cohesion: 0.15
Nodes (20): react, Brief(), BriefPage(), metadata, CallbackError(), ErrorNote(), GoogleButton(), signIn() (+12 more)

### Community 7 - "Auth Routes & Layout"
Cohesion: 0.10
Nodes (16): nextConfig, @supabase/ssr@^0.12.7, next, @supabase/ssr, GET(), safePath(), POST(), bricolage (+8 more)

### Community 8 - "Map & Runtime Deps"
Cohesion: 0.12
Nodes (20): dependencies, d3-geo@^3.1.2, maplibre-gl@^6.21.0, next@16.5.0, react@19.3.1, react-dom@19.3.1, @supabase/supabase-js@^2.120.0, d3-geo (+12 more)

### Community 9 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

## Knowledge Gaps
- **14 isolated node(s):** `Next.js Agent Upgrade Reminders (experimental.agentUpgrade)`, `graphify Knowledge Graph (graphify-out/)`, `Optional background music (public/audio.mp3)`, `Tailwind v4`, `Vercel deployment` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 97 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Auth Routes & Layout` to `Challenge Pages & OG Images`, `Package & Lint Config`, `Account & Result UI`, `Brief & Login Pages`, `Map & Runtime Deps`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `Next.js Agent Upgrade Reminders (experimental.agentUpgrade)`, `graphify Knowledge Graph (graphify-out/)`, `Optional background music (public/audio.mp3)` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Supabase Schema & RPCs` be split into smaller, more focused modules?**
  _Cohesion score 0.09872241579558652 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Brief & Login Pages` to `Game Flow Components`, `Challenge Pages & OG Images`, `Package & Lint Config`, `Account & Result UI`, `Map & Runtime Deps`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `Game Flow Components` be split into smaller, more focused modules?**
  _Cohesion score 0.11201079622132254 - nodes in this community are weakly interconnected._
- **Why does `Game()` connect `Game Flow Components` to `Map & Runtime Deps`, `Challenge Pages & OG Images`, `Account & Result UI`, `Brief & Login Pages`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Product Docs & Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.06349206349206349 - nodes in this community are weakly interconnected._