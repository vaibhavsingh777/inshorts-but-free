# Graph Report - inshorts-but-free  (2026-12-07)

## Corpus Check
- 44 files · ~13,473 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 277 nodes · 608 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.82)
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
- Root Layout & Fonts
- Runtime Dependencies
- Login Page
- NPM Scripts
- Graphify Rules

## God Nodes (most connected - your core abstractions)
1. `getSupabaseBrowser()` - 18 edges
2. `public.plays` - 17 edges
3. `next` - 16 edges
4. `Game()` - 16 edges
5. `compilerOptions` - 16 edges
6. `formatScore()` - 14 edges
7. `game` - 13 edges
8. `react` - 12 edges
9. `getSupabaseServer()` - 12 edges
10. `ResultScreen()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `NotFound()` --calls--> `Message()`  [EXTRACTED]
  src/app/not-found.tsx → src/components/Screens.tsx
- `GET()` --calls--> `getSupabaseServer()`  [EXTRACTED]
  src/app/auth/callback/route.ts → src/lib/supabase/server.ts
- `POST()` --calls--> `getSupabaseServer()`  [EXTRACTED]
  src/app/auth/signout/route.ts → src/lib/supabase/server.ts
- `BriefPage()` --calls--> `Splash()`  [EXTRACTED]
  src/app/brief/page.tsx → src/components/Screens.tsx
- `Brief()` --calls--> `Message()`  [EXTRACTED]
  src/app/brief/page.tsx → src/components/Screens.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **brief Rs-0 tech stack** — readme_nextjs_16, readme_tailwind_v4, readme_supabase, readme_vercel [EXTRACTED 1.00]
- **Manual content pipeline: curate, summarize, insert, read** — readme_daily_curation_workflow, readme_gemini_summary_prompt, readme_stories_table, readme_feed_component [INFERRED 0.85]

## Communities (13 total, 3 thin omitted)

### Community 0 - "Lint & Dev Tooling"
Cohesion: 0.07
Nodes (38): eslintConfig, devDependencies, eslint@^10, eslint-config-next@16.5.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/d3-geo@^3.1.1, @types/d3-selection@^3.0.14 (+30 more)

### Community 1 - "Feed & Home UI"
Cohesion: 0.14
Nodes (23): react, Brief(), BriefPage(), metadata, CallbackError(), ErrorNote(), GoogleButton(), signIn() (+15 more)

### Community 2 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 3 - "Product Docs & Pilot Design"
Cohesion: 0.12
Nodes (15): Next.js Agent Upgrade Reminders (experimental.agentUpgrade), brief (ad-free daily news brief), CaughtUp end card (share, feedback, sign out), Every-morning Curation Workflow, Feed component (swipe cards, J/K keys, progress, visit tracking), Gemini Summarization Prompt, Google OAuth Login (via Supabase provider), Next.js 16 (+7 more)

### Community 4 - "Auth & Supabase Server"
Cohesion: 0.17
Nodes (20): nextConfig, next, GET(), POST(), ChallengeGame(), ChallengePage(), generateMetadata(), Home() (+12 more)

### Community 5 - "Database Schema"
Cohesion: 0.11
Nodes (24): plays_challenged_by_idx, plays_date_idx, public.events, public.feedback, public.get_challenge(), public.get_my_play(), public.get_nickname(), public.get_puzzle() (+16 more)

### Community 6 - "Root Layout & Fonts"
Cohesion: 0.12
Nodes (17): alt, contentType, Image(), size, inter, jetbrains, metadata, newsreader (+9 more)

### Community 7 - "Runtime Dependencies"
Cohesion: 0.10
Nodes (25): dependencies, d3-geo@^3.1.2, d3-selection@^3.0.1, d3-transition@^3.0.2, d3-zoom@^3.0.1, next@16.5.0, react@19.3.1, react-dom@19.3.1 (+17 more)

### Community 8 - "Login Page"
Cohesion: 0.16
Nodes (25): ClueCard(), CompareView(), GameProps, HintButton(), Countdown(), ResultScreen(), RevealCard(), ShareButtons() (+17 more)

### Community 9 - "NPM Scripts"
Cohesion: 0.33
Nodes (4): @supabase/ssr@^0.12.7, @supabase/ssr, config, proxy()

## Knowledge Gaps
- **8 isolated node(s):** `graphify Knowledge Graph (graphify-out/)`, `Next.js Agent Upgrade Reminders (experimental.agentUpgrade)`, `CaughtUp end card (share, feedback, sign out)`, `Gemini Summarization Prompt`, `proxy.ts session refresh + login redirect` (+3 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 71 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Auth & Supabase Server` to `Lint & Dev Tooling`, `Feed & Home UI`, `Root Layout & Fonts`, `Runtime Dependencies`, `Login Page`, `NPM Scripts`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph (graphify-out/)`, `Next.js Agent Upgrade Reminders (experimental.agentUpgrade)`, `CaughtUp end card (share, feedback, sign out)` to the rest of the system?**
  _8 weakly-connected nodes found - possible missing edges._
- **Should `Lint & Dev Tooling` be split into smaller, more focused modules?**
  _Cohesion score 0.06923076923076923 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Feed & Home UI` to `Lint & Dev Tooling`, `Login Page`, `Auth & Supabase Server`, `Runtime Dependencies`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `Feed & Home UI` be split into smaller, more focused modules?**
  _Cohesion score 0.13978494623655913 - nodes in this community are weakly interconnected._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Should `Product Docs & Pilot Design` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._