# Graph Report - inshorts-but-free  (2026-12-07)

## Corpus Check
- 49 files · ~17,974 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 306 nodes · 678 edges · 16 communities (11 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.83)
- Token cost: 47,982 input · 0 output

## Graph Freshness
- Built from commit: `02aeb3f1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Lint & Dev Tooling
- Feed & Home UI
- TypeScript Config
- Product Docs & Pilot Design
- Auth & Supabase Server
- Database Schema
- layout.tsx
- WorldMap.tsx
- Login Page
- Game.tsx
- Graphify Rules
- MusicToggle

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
- `takeHint()` --calls--> `getSupabaseBrowser()`  [EXTRACTED]
  src/components/game/Game.tsx → src/lib/supabase/client.ts
- `next()` --calls--> `getSupabaseBrowser()`  [EXTRACTED]
  src/components/game/Game.tsx → src/lib/supabase/client.ts
- `POST()` --calls--> `getSupabaseServer()`  [EXTRACTED]
  src/app/auth/signout/route.ts → src/lib/supabase/server.ts
- `Brief()` --calls--> `Feed()`  [EXTRACTED]
  src/app/brief/page.tsx → src/components/Feed.tsx
- `Image()` --calls--> `formatScore()`  [EXTRACTED]
  src/app/c/[playId]/opengraph-image.tsx → src/lib/game/share.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **brief Rs-0 tech stack** — readme_nextjs_16, readme_tailwind_v4, readme_supabase, readme_vercel [EXTRACTED 1.00]
- **Manual content pipeline: curate, summarize, insert, read** — readme_daily_curation_workflow, readme_gemini_summary_prompt, readme_stories_table, readme_feed_component [INFERRED 0.85]

## Communities (16 total, 5 thin omitted)

### Community 0 - "Lint & Dev Tooling"
Cohesion: 0.08
Nodes (32): eslintConfig, devDependencies, eslint@^10, eslint-config-next@16.5.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/d3-geo@^3.1.1, @types/geojson@^7946.0.16 (+24 more)

### Community 1 - "Feed & Home UI"
Cohesion: 0.15
Nodes (19): react, CallbackError(), ErrorNote(), GoogleButton(), signIn(), GoogleIcon(), LoginPage(), CaughtUp() (+11 more)

### Community 2 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 3 - "Product Docs & Pilot Design"
Cohesion: 0.12
Nodes (15): Next.js Agent Upgrade Reminders (experimental.agentUpgrade), brief (ad-free daily news brief), CaughtUp end card (share, feedback, sign out), Every-morning Curation Workflow, Feed component (swipe cards, J/K keys, progress, visit tracking), Gemini Summarization Prompt, Google OAuth Login (via Supabase provider), Next.js 16 (+7 more)

### Community 4 - "Auth & Supabase Server"
Cohesion: 0.10
Nodes (36): nextConfig, next, GET(), safePath(), POST(), Brief(), BriefPage(), metadata (+28 more)

### Community 5 - "Database Schema"
Cohesion: 0.10
Nodes (24): plays_challenged_by_idx, plays_date_idx, public.display_name(), public.events, public.feedback, public.get_challenge(), public.get_my_play(), public.get_puzzle() (+16 more)

### Community 6 - "layout.tsx"
Cohesion: 0.22
Nodes (6): bricolage, inter, jetbrains, metadata, newsreader, viewport

### Community 7 - "WorldMap.tsx"
Cohesion: 0.09
Nodes (24): dependencies, d3-geo@^3.1.2, maplibre-gl@^6.21.0, next@16.5.0, react@19.3.1, react-dom@19.3.1, @supabase/ssr@^0.12.7, @supabase/supabase-js@^2.120.0 (+16 more)

### Community 8 - "Login Page"
Cohesion: 0.18
Nodes (20): CompareView(), COLORS, Confetti(), noop(), Piece, Countdown(), ResultScreen(), RevealCard() (+12 more)

### Community 9 - "Game.tsx"
Cohesion: 0.12
Nodes (26): ClueCard(), Game(), next(), takeHint(), GameProps, noSubscribe(), roundDeadline(), RoundDots() (+18 more)

### Community 13 - "MusicToggle"
Cohesion: 0.57
Nodes (6): EVENTS, getAudio(), MusicToggle(), toggle(), snapshot(), subscribe()

## Knowledge Gaps
- **8 isolated node(s):** `graphify Knowledge Graph (graphify-out/)`, `Next.js Agent Upgrade Reminders (experimental.agentUpgrade)`, `CaughtUp end card (share, feedback, sign out)`, `Gemini Summarization Prompt`, `proxy.ts session refresh + login redirect` (+3 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 87 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Auth & Supabase Server` to `Lint & Dev Tooling`, `Feed & Home UI`, `layout.tsx`, `WorldMap.tsx`, `Login Page`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph (graphify-out/)`, `Next.js Agent Upgrade Reminders (experimental.agentUpgrade)`, `CaughtUp end card (share, feedback, sign out)` to the rest of the system?**
  _8 weakly-connected nodes found - possible missing edges._
- **Should `Lint & Dev Tooling` be split into smaller, more focused modules?**
  _Cohesion score 0.0784313725490196 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Feed & Home UI` to `Lint & Dev Tooling`, `Auth & Supabase Server`, `WorldMap.tsx`, `Login Page`, `Game.tsx`, `MusicToggle`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Should `Feed & Home UI` be split into smaller, more focused modules?**
  _Cohesion score 0.14814814814814814 - nodes in this community are weakly interconnected._
- **Why does `Game()` connect `Game.tsx` to `Feed & Home UI`, `Auth & Supabase Server`, `WorldMap.tsx`, `Login Page`, `MusicToggle`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._