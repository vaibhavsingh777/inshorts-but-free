# Graph Report - inshorts-but-free  (2026-12-07)

## Corpus Check
- 54 files · ~20,098 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 354 nodes · 792 edges · 23 communities (15 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.84)
- Token cost: 100,727 input · 0 output

## Graph Freshness
- Built from commit: `7a5f2700`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Supabase Schema & RPCs
- Game Flow Components
- Product Docs & Workflow
- [playId]/page.tsx
- Package & Lint Config
- MusicToggle
- react
- [playId]/opengraph-image.tsx
- WorldMap.tsx
- TypeScript Config
- Graphify Agent Rules
- get_my_play (doc)
- set_nickname (doc)
- take_hint (doc)
- AccountButton.tsx
- dependencies
- scripts
- eslint.config.mjs
- @supabase/ssr

## God Nodes (most connected - your core abstractions)
1. `Game()` - 24 edges
2. `react` - 20 edges
3. `getSupabaseBrowser()` - 19 edges
4. `public.plays` - 18 edges
5. `next` - 18 edges
6. `formatScore()` - 17 edges
7. `ResultScreen()` - 16 edges
8. `compilerOptions` - 16 edges
9. `DashboardContent()` - 15 edges
10. `getSupabaseServer()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `DashboardContent()` --calls--> `AccountButton()`  [EXTRACTED]
  src/app/page.tsx → src/components/game/AccountButton.tsx
- `DashboardContent()` --calls--> `formatScore()`  [EXTRACTED]
  src/app/page.tsx → src/lib/game/share.ts
- `DashboardContent()` --calls--> `squareFor()`  [EXTRACTED]
  src/app/page.tsx → src/lib/game/share.ts
- `YourStats()` --calls--> `formatScore()`  [EXTRACTED]
  src/app/page.tsx → src/lib/game/share.ts
- `TodaysGame()` --calls--> `Game()`  [EXTRACTED]
  src/app/play/page.tsx → src/components/game/Game.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Game RPC surface (only functions browser may call)** — readme_get_puzzle, readme_start_play, readme_take_hint, readme_submit_guess, readme_get_my_play, readme_get_challenge, readme_my_streak, readme_set_nickname, readme_log_event [EXTRACTED 1.00]
- **Rs 0 stack** — readme_nextjs_16, readme_tailwind_v4, readme_supabase, readme_maplibre_globe, readme_openfreemap, readme_vercel [EXTRACTED 1.00]
- **Puzzle content pipeline (curate, summarize, validate, release)** — readme_nightly_puzzle_curation, readme_gemini_summary_prompt, readme_place_name_leak_check, readme_editorial_rules, readme_ist_midnight_release, readme_rounds_table [INFERRED 0.85]

## Communities (23 total, 8 thin omitted)

### Community 0 - "Supabase Schema & RPCs"
Cohesion: 0.10
Nodes (25): plays_challenged_by_idx, plays_date_idx, public.display_name(), public.events, public.feedback, public.get_challenge(), public.get_my_play(), public.get_puzzle() (+17 more)

### Community 1 - "Game Flow Components"
Cohesion: 0.10
Nodes (40): ClueCard(), CompareView(), COLORS, Confetti(), noop(), Piece, Game(), GameProps (+32 more)

### Community 2 - "Product Docs & Workflow"
Cohesion: 0.06
Nodes (25): Next.js Agent Upgrade Reminders (experimental.agentUpgrade), Optional background music (public/audio.mp3), Brief metrics (signups, readers, recurring readers, retention, feedback), Brief: reading pilot at /brief (Google sign-in, ~15 stories), Challenge link + spoiler-free share text, Game metrics G0-G6 (completion, share rate, new players per sharer, D1/D7 retention), Gemini summarization prompt (80-100 words, neutral, Indian reader), get_challenge (+17 more)

### Community 3 - "[playId]/page.tsx"
Cohesion: 0.08
Nodes (44): nextConfig, next, GET(), safePath(), POST(), Brief(), BriefPage(), metadata (+36 more)

### Community 4 - "Package & Lint Config"
Cohesion: 0.13
Nodes (20): devDependencies, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/d3-geo@^3.1.1, @types/geojson@^7946.0.16, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 5 - "MusicToggle"
Cohesion: 0.57
Nodes (6): EVENTS, getAudio(), MusicToggle(), toggle(), snapshot(), subscribe()

### Community 6 - "react"
Cohesion: 0.16
Nodes (16): react, finish(), GoogleReturn(), CaughtUp(), sendFeedback(), Feed(), pad(), FeedbackBox() (+8 more)

### Community 7 - "[playId]/opengraph-image.tsx"
Cohesion: 0.23
Nodes (10): alt, contentType, Image(), size, alt, contentType, Image(), size (+2 more)

### Community 8 - "WorldMap.tsx"
Cohesion: 0.23
Nodes (11): maplibre-gl@^6.21.0, maplibre-gl, answerElement(), boundsOf(), emptyLine(), greatCircle(), lineOf(), MapPhase (+3 more)

### Community 9 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 18 - "AccountButton.tsx"
Cohesion: 0.16
Nodes (17): CallbackError(), ErrorNote(), GoogleButton(), signIn(), GoogleIcon(), LoginPage(), AccountButton(), go() (+9 more)

### Community 19 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, d3-geo@^3.1.2, next@16.5.0, react@19.3.1, react-dom@19.3.1, @supabase/supabase-js@^2.120.0, d3-geo, react-dom (+1 more)

### Community 20 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, prebuild, predev, start

### Community 21 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.0, eslint, eslint-config-next

### Community 22 - "@supabase/ssr"
Cohesion: 0.33
Nodes (4): @supabase/ssr@^0.12.7, @supabase/ssr, config, proxy()

## Knowledge Gaps
- **14 isolated node(s):** `graphify Knowledge Graph (graphify-out/)`, `get_my_play`, `set_nickname`, `take_hint`, `get_challenge` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 100 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Game Flow Components`, `[playId]/page.tsx`, `Package & Lint Config`, `MusicToggle`, `WorldMap.tsx`, `AccountButton.tsx`, `dependencies`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph (graphify-out/)`, `get_my_play`, `set_nickname` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Supabase Schema & RPCs` be split into smaller, more focused modules?**
  _Cohesion score 0.09634551495016612 - nodes in this community are weakly interconnected._
- **Why does `next` connect `[playId]/page.tsx` to `Game Flow Components`, `Package & Lint Config`, `[playId]/opengraph-image.tsx`, `AccountButton.tsx`, `dependencies`, `@supabase/ssr`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `Game Flow Components` be split into smaller, more focused modules?**
  _Cohesion score 0.10407239819004525 - nodes in this community are weakly interconnected._
- **Why does `getSupabaseBrowser()` connect `react` to `Game Flow Components`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `Product Docs & Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.06349206349206349 - nodes in this community are weakly interconnected._