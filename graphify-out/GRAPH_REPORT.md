# Graph Report - inshorts-but-free  (2026-12-07)

## Corpus Check
- 50 files · ~19,281 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 352 nodes · 771 edges · 19 communities (11 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.84)
- Token cost: 100,727 input · 0 output

## Graph Freshness
- Built from commit: `5c28cf1c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Supabase Schema & RPCs
- Game Flow Components
- Product Docs & Workflow
- [playId]/page.tsx
- Package & Lint Config
- MusicToggle
- getSupabaseBrowser
- layout.tsx
- WorldMap.tsx
- TypeScript Config
- Graphify Agent Rules
- get_my_play (doc)
- set_nickname (doc)
- take_hint (doc)
- app/page.tsx

## God Nodes (most connected - your core abstractions)
1. `Game()` - 24 edges
2. `formatScore()` - 20 edges
3. `public.plays` - 19 edges
4. `react` - 17 edges
5. `DashboardContent()` - 16 edges
6. `ResultScreen()` - 16 edges
7. `compilerOptions` - 16 edges
8. `next` - 14 edges
9. `getSupabaseBrowser()` - 14 edges
10. `game` - 13 edges

## Surprising Connections (you probably didn't know these)
- `finish()` --calls--> `getSupabaseBrowser()`  [EXTRACTED]
  src/app/auth/google/page.tsx → src/lib/supabase/client.ts
- `POST()` --calls--> `getSupabaseServer()`  [EXTRACTED]
  src/app/auth/signout/route.ts → src/lib/supabase/server.ts
- `Image()` --calls--> `formatScore()`  [EXTRACTED]
  src/app/c/[playId]/opengraph-image.tsx → src/lib/game/share.ts
- `generateMetadata()` --calls--> `formatScore()`  [EXTRACTED]
  src/app/c/[playId]/page.tsx → src/lib/game/share.ts
- `ChallengeGame()` --calls--> `Game()`  [EXTRACTED]
  src/app/c/[playId]/page.tsx → src/components/game/Game.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Game RPC surface (only functions browser may call)** — readme_get_puzzle, readme_start_play, readme_take_hint, readme_submit_guess, readme_get_my_play, readme_get_challenge, readme_my_streak, readme_set_nickname, readme_log_event [EXTRACTED 1.00]
- **Rs 0 stack** — readme_nextjs_16, readme_tailwind_v4, readme_supabase, readme_maplibre_globe, readme_openfreemap, readme_vercel [EXTRACTED 1.00]
- **Puzzle content pipeline (curate, summarize, validate, release)** — readme_nightly_puzzle_curation, readme_gemini_summary_prompt, readme_place_name_leak_check, readme_editorial_rules, readme_ist_midnight_release, readme_rounds_table [INFERRED 0.85]

## Communities (19 total, 8 thin omitted)

### Community 0 - "Supabase Schema & RPCs"
Cohesion: 0.10
Nodes (22): plays_challenged_by_idx, plays_date_idx, public.display_name(), public.events, public.feedback, public.get_challenge(), public.get_my_play(), public.get_puzzle() (+14 more)

### Community 1 - "Game Flow Components"
Cohesion: 0.09
Nodes (46): TodayHero(), ClueCard(), CompareView(), COLORS, Confetti(), noop(), Piece, FeedbackBox() (+38 more)

### Community 2 - "Product Docs & Workflow"
Cohesion: 0.06
Nodes (25): Next.js Agent Upgrade Reminders (experimental.agentUpgrade), Optional background music (public/audio.mp3), Brief metrics (signups, readers, recurring readers, retention, feedback), Brief: reading pilot at /brief (Google sign-in, ~15 stories), Challenge link + spoiler-free share text, Game metrics G0-G6 (completion, share rate, new players per sharer, D1/D7 retention), Gemini summarization prompt (80-100 words, neutral, Indian reader), get_challenge (+17 more)

### Community 3 - "[playId]/page.tsx"
Cohesion: 0.11
Nodes (31): nextConfig, next, POST(), alt, contentType, Image(), size, ChallengeGame() (+23 more)

### Community 4 - "Package & Lint Config"
Cohesion: 0.06
Nodes (41): eslintConfig, react-dom@19.3.1, @supabase/ssr@^0.12.7, @supabase/supabase-js@^2.120.0, devDependencies, eslint@^10, eslint-config-next@16.5.0, tailwindcss@4.3.3 (+33 more)

### Community 5 - "MusicToggle"
Cohesion: 0.57
Nodes (6): EVENTS, getAudio(), MusicToggle(), toggle(), snapshot(), subscribe()

### Community 6 - "getSupabaseBrowser"
Cohesion: 0.17
Nodes (15): finish(), GoogleReturn(), AccountButton(), go(), GoogleIcon(), loginProblem(), noSubscribe(), signInWithGoogle() (+7 more)

### Community 7 - "layout.tsx"
Cohesion: 0.22
Nodes (6): bricolage, inter, jetbrains, metadata, newsreader, viewport

### Community 8 - "WorldMap.tsx"
Cohesion: 0.09
Nodes (26): dependencies, d3-geo@^3.1.2, maplibre-gl@^6.21.0, next@16.5.0, react@19.3.1, topojson-client@^3.1.0, world-atlas@^2.0.2, d3-geo (+18 more)

### Community 9 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 18 - "app/page.tsx"
Cohesion: 0.14
Nodes (24): Badges(), Card(), Dashboard(), DashboardContent(), HowItWorks(), lastDays(), LastSevenDays(), Leaderboard() (+16 more)

## Knowledge Gaps
- **14 isolated node(s):** `graphify Knowledge Graph (graphify-out/)`, `get_my_play`, `set_nickname`, `take_hint`, `get_challenge` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 105 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `WorldMap.tsx` to `Game Flow Components`, `[playId]/page.tsx`, `Package & Lint Config`, `MusicToggle`, `getSupabaseBrowser`, `app/page.tsx`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph (graphify-out/)`, `get_my_play`, `set_nickname` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Supabase Schema & RPCs` be split into smaller, more focused modules?**
  _Cohesion score 0.10384615384615385 - nodes in this community are weakly interconnected._
- **Why does `next` connect `[playId]/page.tsx` to `Game Flow Components`, `Package & Lint Config`, `layout.tsx`, `WorldMap.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `Game Flow Components` be split into smaller, more focused modules?**
  _Cohesion score 0.09096045197740113 - nodes in this community are weakly interconnected._
- **Why does `Game()` connect `Game Flow Components` to `WorldMap.tsx`, `[playId]/page.tsx`, `MusicToggle`, `getSupabaseBrowser`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `Product Docs & Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.06349206349206349 - nodes in this community are weakly interconnected._