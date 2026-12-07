import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { game } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getClues, getLeaderboard, getPlayerState, getStats } from "@/lib/game/data";
import { formatDate, istToday, puzzleNumber } from "@/lib/game/day";
import { formatKm, formatScore, squareFor } from "@/lib/game/share";
import { badgesFor, levelFor } from "@/lib/game/levels";
import { MAX_POINTS_PER_ROUND, type LeaderRow, type MyPlay, type Stats, type Streak } from "@/lib/game/types";
import { AccountButton } from "@/components/game/AccountButton";
import { Countdown } from "@/components/game/Countdown";
import { HeroGlobe, type GlobeArc, type GlobePin } from "@/components/game/HeroGlobe";
import { Splash } from "@/components/Screens";

// The home page: every visitor lands here first, sees today's puzzle, their
// level, stats and today's leaderboard, then goes to /play.
export default function Dashboard() {
  return (
    <Suspense fallback={<Splash label={game.name} game />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const supabase = await getSupabaseServer();
  await io(); // "today" must be read per request, never baked in at build time
  const date = istToday();

  const [clues, state, stats, leaders] = await Promise.all([
    getClues(supabase, date).catch(() => null),
    getPlayerState(supabase, date),
    getStats(supabase),
    getLeaderboard(supabase),
  ]);

  const play = state.play;
  const isNew = !stats || (stats.played === 0 && !play);
  const rounds = clues?.length ?? 0;
  const max = (rounds || 5) * MAX_POINTS_PER_ROUND;
  const streak = state.streak;

  return (
    <main className="min-h-dvh bg-g-bg text-g-text">
      {/* Soft colour wash behind everything */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(60rem_30rem_at_10%_-10%,#8b5cf633,transparent),radial-gradient(50rem_30rem_at_110%_10%,#ec489926,transparent)]"
      />

      <header className="sticky top-0 z-20 border-b border-g-line/60 bg-g-bg/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 lg:px-8">
          <div className="flex items-center gap-8">
            <span className="bg-linear-to-r from-g-gold via-g-pink to-g-violet bg-clip-text font-display text-2xl font-extrabold tracking-tight text-transparent">
              {game.name}
            </span>
            <nav className="hidden items-center gap-1 text-sm font-semibold sm:flex">
              <span className="rounded-full bg-g-raise px-4 py-2">Dashboard</span>
              <Link href="/play" className="rounded-full px-4 py-2 text-g-muted transition hover:bg-g-panel hover:text-g-text">
                Daily puzzle
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            {(streak?.current ?? 0) > 0 && (
              <span className="flex h-9 items-center gap-1.5 rounded-full border border-g-line bg-g-panel px-3 text-sm font-bold">
                🔥 <span className="tabular-nums">{streak!.current}</span>
              </span>
            )}
            <AccountButton account={state.account} />
          </div>
        </div>
      </header>

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-6 lg:grid-cols-12 lg:gap-6 lg:px-8 lg:pt-8">
        {/* Left column; on mobile its children interleave with the right column via order-* */}
        <div className="contents lg:col-span-8 lg:flex lg:flex-col lg:gap-6">
          <div className="order-1">
            <TodayHero date={date} rounds={rounds} max={max} play={play} stats={stats} />
          </div>
          <div className="order-3 flex flex-col gap-5 lg:gap-6">
            {isNew || !stats ? (
              <HowItWorks />
            ) : (
              <>
                <StatTiles stats={stats} />
                <LastSevenDays stats={stats} date={date} max={max} />
              </>
            )}
            <Badges stats={stats} streak={streak} />
          </div>
        </div>

        <aside className="order-2 flex flex-col gap-5 lg:col-span-4 lg:gap-6">
          <ProfileCard name={state.account?.name ?? null} anonymous={!state.account || state.account.anonymous} stats={stats} streak={streak} date={date} />
          <Leaderboard rows={leaders} finished={Boolean(play?.completed)} />
        </aside>
      </div>

      <p className="relative pb-8 text-center text-xs text-g-muted">New puzzle every day at midnight IST.</p>
    </main>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

const MYSTERY_PINS: GlobePin[] = [
  { lat: 28.6, lng: 77.2, kind: "mystery" },
  { lat: -1.3, lng: 36.8, kind: "mystery" },
  { lat: 48.9, lng: 2.35, kind: "mystery" },
  { lat: -23.5, lng: -46.6, kind: "mystery" },
  { lat: 35.7, lng: 139.7, kind: "mystery" },
  { lat: 40.7, lng: -74.0, kind: "mystery" },
];

function TodayHero({
  date,
  rounds,
  max,
  play,
  stats,
}: {
  date: string;
  rounds: number;
  max: number;
  play: MyPlay | null;
  stats: Stats | null;
}) {
  const done = Boolean(play?.completed);
  // After finishing, the globe shows your guesses (blue) and the answers (gold).
  const pins: GlobePin[] = done
    ? play!.reveals.flatMap((r) => [
        { lat: r.answer.lat, lng: r.answer.lng, kind: "answer" as const },
        ...(r.guess ? [{ lat: r.guess.lat, lng: r.guess.lng, kind: "guess" as const }] : []),
      ])
    : MYSTERY_PINS;
  const arcs: GlobeArc[] = done
    ? play!.reveals.flatMap((r) =>
        r.guess ? [{ from: [r.guess.lng, r.guess.lat] as [number, number], to: [r.answer.lng, r.answer.lat] as [number, number] }] : [],
      )
    : [];
  const start = done && play!.reveals[0] ? play!.reveals[0].answer.lng : 78;

  return (
    <section className="anim-rise-in relative overflow-hidden rounded-[2rem] border border-g-line bg-g-panel">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(40rem_20rem_at_85%_50%,#8b5cf655,transparent),radial-gradient(30rem_18rem_at_0%_100%,#ec489933,transparent)]"
      />
      <div className="relative grid items-center gap-2 p-6 sm:p-8 md:grid-cols-[1fr_minmax(0,300px)] lg:grid-cols-[1fr_minmax(0,340px)]">
        <div className="order-2 md:order-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-g-pink/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-g-pink">
              Daily puzzle #{puzzleNumber(date)}
            </span>
            <span className="font-mono text-xs text-g-muted">{formatDate(date)}</span>
            {stats && stats.today_players > 0 && (
              <span className="flex items-center gap-1.5 font-mono text-xs text-g-green">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-g-green" />
                {stats.today_players} finished today
              </span>
            )}
          </div>

          {rounds === 0 ? (
            <>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                Today&apos;s puzzle is almost ready.
              </h1>
              <p className="mt-3 text-g-muted">Check back in a little while.</p>
            </>
          ) : done ? (
            <>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-widest text-g-muted">Today&apos;s score</p>
              <p className="mt-1 font-display text-6xl font-extrabold tabular-nums tracking-tight sm:text-7xl">
                {formatScore(play!.total_score)}
                <span className="ml-2 text-xl font-semibold text-g-muted">/ {formatScore(max)}</span>
              </p>
              <p className="mt-3 text-2xl tracking-[0.25em]">{play!.reveals.map((r) => squareFor(r.points)).join("")}</p>
              {stats?.today_rank && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-g-gold/15 px-4 py-1.5 text-sm font-bold text-g-gold">
                  🏅 #{stats.today_rank} of {stats.today_players} today
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href="/play"
                  className="rounded-full bg-linear-to-r from-g-gold to-g-pink px-6 py-3 font-bold text-g-bg shadow-[0_10px_30px_-10px_#ec4899] transition hover:brightness-110 active:scale-[0.98]"
                >
                  See results &amp; challenge friends
                </Link>
                <span className="text-sm text-g-muted">
                  Next puzzle in <Countdown />
                </span>
              </div>
            </>
          ) : (
            <>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                {play ? (
                  <>
                    You&apos;re <span className="text-g-gold">{play.rounds_done} of {rounds}</span> rounds in.
                  </>
                ) : (
                  <>
                    Where in the world did <span className="bg-linear-to-r from-g-gold to-g-pink bg-clip-text text-transparent">today&apos;s news</span> happen?
                  </>
                )}
              </h1>
              <p className="mt-3 max-w-md text-g-muted">
                {play
                  ? "Your timer is waiting. Pick up where you left off."
                  : `${rounds} real stories with the place names hidden. Drop a pin, score up to ${formatScore(max)}.`}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href="/play"
                  className="group inline-flex items-center gap-2 rounded-full bg-linear-to-r from-g-gold to-g-pink px-7 py-3.5 text-lg font-extrabold text-g-bg shadow-[0_12px_40px_-10px_#ec4899] transition hover:brightness-110 active:scale-[0.98]"
                >
                  {play ? "Continue" : "Play now"}
                  <span className="transition group-hover:translate-x-1">→</span>
                </Link>
                {!play && <span className="text-sm text-g-muted">~6 min · 2 min a round · no sign-up</span>}
              </div>
            </>
          )}
        </div>

        <div className="order-1 mx-auto aspect-square w-52 sm:w-64 md:order-2 md:w-full">
          <HeroGlobe pins={pins} arcs={arcs} start={start} />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Right column ───────────────────────── */

function ProfileCard({
  name,
  anonymous,
  stats,
  streak,
  date,
}: {
  name: string | null;
  anonymous: boolean;
  stats: Stats | null;
  streak: Streak | null;
  date: string;
}) {
  const points = stats?.total_points ?? 0;
  const lvl = levelFor(points);
  const done = new Set((stats?.recent ?? []).filter((r) => r.completed).map((r) => r.play_date));
  const days = lastDays(date, 7);

  return (
    <Card>
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-g-violet to-g-pink font-display text-2xl font-extrabold">
            {name ? name.slice(0, 1).toUpperCase() : "🧭"}
          </div>
          <span className="absolute -bottom-1.5 -right-1.5 rounded-full border-2 border-g-panel bg-g-gold px-1.5 font-mono text-[10px] font-extrabold text-g-bg">
            {lvl.level}
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold">{name ?? "Explorer"}</p>
          <p className="text-sm text-g-gold">{lvl.title}</p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-mono uppercase tracking-widest text-g-muted">Career points</span>
          <span className="font-display text-base font-bold tabular-nums">{formatScore(points)}</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-g-raise">
          <div
            className="h-full rounded-full bg-linear-to-r from-g-violet via-g-pink to-g-gold"
            style={{ width: `${Math.max(3, Math.round(lvl.progress * 100))}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-g-muted">
          {lvl.next ? `${formatScore(lvl.toNext)} pts to ${lvl.next.title}` : "Top of the masthead."}
        </p>
      </div>

      <div className="mt-5 border-t border-g-line pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono uppercase tracking-widest text-g-muted">This week</span>
          <span className="text-g-muted">
            best streak <b className="text-g-text">{streak?.best ?? 0}</b>
          </span>
        </div>
        <div className="mt-3 flex justify-between">
          {days.map((d) => (
            <div key={d} className="flex flex-col items-center gap-1">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-base ${
                  done.has(d) ? "bg-g-gold/20" : d === date ? "border border-dashed border-g-gold/60" : "bg-g-raise"
                }`}
              >
                {done.has(d) ? "🔥" : ""}
              </span>
              <span className={`text-[10px] ${d === date ? "font-bold text-g-text" : "text-g-muted"}`}>{weekday(d)}</span>
            </div>
          ))}
        </div>
      </div>

      {anonymous && (stats?.played ?? 0) > 0 && (
        <p className="mt-4 rounded-xl bg-g-gold/10 p-3 text-xs text-g-gold">
          Playing as a guest. Tap <b>Save progress</b> above to keep your level on any device.
        </p>
      )}
    </Card>
  );
}

function Leaderboard({ rows, finished }: { rows: LeaderRow[]; finished: boolean }) {
  const medal = ["🥇", "🥈", "🥉"];
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Today&apos;s top explorers</h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-g-muted">Live</span>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-g-line p-4 text-center text-sm text-g-muted">
          No finishers yet. Be the first name on the board.
        </p>
      ) : (
        <ol className="mt-3 space-y-1">
          {rows.map((r, i) => (
            <li
              key={i}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 ${r.is_me ? "bg-g-gold/15 ring-1 ring-g-gold/50" : i % 2 ? "" : "bg-g-raise/40"}`}
            >
              <span className="w-6 text-center font-mono text-sm font-bold text-g-muted">{medal[i] ?? i + 1}</span>
              <span className={`min-w-0 flex-1 truncate text-sm ${r.is_me ? "font-bold text-g-gold" : ""}`}>
                {r.is_me ? `${r.name} (you)` : r.name}
              </span>
              <span className="font-mono text-sm font-bold tabular-nums">{formatScore(r.score)}</span>
            </li>
          ))}
        </ol>
      )}
      {!finished && (
        <Link href="/play" className="mt-4 block text-center text-sm font-semibold text-g-sky hover:underline">
          Finish today&apos;s puzzle to get on the board →
        </Link>
      )}
    </Card>
  );
}

/* ───────────────────────── Left column ───────────────────────── */

function StatTiles({ stats }: { stats: Stats }) {
  const tiles = [
    { icon: "🎮", label: "Games played", value: String(stats.played) },
    { icon: "📊", label: "Average score", value: formatScore(stats.avg_score) },
    { icon: "🏆", label: "Best score", value: formatScore(stats.best_score) },
    {
      icon: "🎯",
      label: "Closest pin",
      value: stats.closest_km === undefined || stats.closest_km === null ? "–" : formatKm(stats.closest_km),
    },
  ];
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-2xl border border-g-line bg-g-panel/80 p-4 transition hover:-translate-y-0.5 hover:border-g-violet">
          <span className="text-xl" aria-hidden>
            {t.icon}
          </span>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums tracking-tight">{t.value}</p>
          <p className="text-xs text-g-muted">{t.label}</p>
        </div>
      ))}
    </section>
  );
}

function LastSevenDays({ stats, date, max }: { stats: Stats; date: string; max: number }) {
  const byDate = new Map(stats.recent.map((r) => [r.play_date, r]));
  const days = lastDays(date, 7);
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Last 7 days</h2>
        <span className="text-xs text-g-muted">out of {formatScore(max)}</span>
      </div>
      <div className="mt-4 flex h-44 items-end gap-2 sm:gap-4">
        {days.map((d) => {
          const r = byDate.get(d);
          const score = r?.completed ? r.total_score : null;
          const pct = score === null ? 0 : Math.max(6, Math.round((score / max) * 100));
          return (
            <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="font-mono text-[11px] tabular-nums text-g-muted">{score === null ? "–" : formatScore(score)}</span>
              <div
                className={`w-full max-w-14 rounded-lg ${score === null ? "bg-g-raise" : "bg-linear-to-t from-g-violet to-g-pink"}`}
                style={{ height: score === null ? 6 : `${pct}%` }}
              />
              <span className={`text-xs ${d === date ? "font-bold text-g-text" : "text-g-muted"}`}>{weekday(d)}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Badges({ stats, streak }: { stats: Stats | null; streak: Streak | null }) {
  const badges = badgesFor({
    played: stats?.played ?? 0,
    bestScore: stats?.best_score ?? 0,
    perfectRounds: stats?.perfect_rounds ?? 0,
    roundsPlayed: stats?.rounds_played ?? 0,
    bestStreak: streak?.best ?? 0,
  });
  const earned = badges.filter((b) => b.earned).length;
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Badges</h2>
        <span className="font-mono text-xs text-g-muted">
          {earned}/{badges.length}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {badges.map((b) => (
          <div
            key={b.name}
            title={b.goal}
            className={`flex flex-col items-center rounded-2xl p-3 text-center ${
              b.earned ? "bg-linear-to-b from-g-gold/20 to-transparent ring-1 ring-g-gold/40" : "bg-g-raise/40"
            }`}
          >
            <span className={`text-3xl ${b.earned ? "" : "opacity-30 grayscale"}`} aria-hidden>
              {b.icon}
            </span>
            <p className={`mt-1.5 text-xs font-bold ${b.earned ? "" : "text-g-muted"}`}>{b.name}</p>
            <p className="mt-0.5 text-[10px] leading-tight text-g-muted">{b.earned ? "Unlocked" : b.goal}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function HowItWorks() {
  const steps = [
    ["📰", "Read", "A real story from today, with the place names blanked out."],
    ["📍", "Pin it", "Spin the globe and drop a pin. 2 minutes per round."],
    ["🎯", "Score", "Up to 1,000 points a round, by how close you got."],
  ];
  return (
    <section className="grid gap-3 sm:grid-cols-3 lg:gap-4">
      {steps.map(([icon, title, body], i) => (
        <div key={title} className="rounded-2xl border border-g-line bg-g-panel/80 p-5">
          <div className="flex items-center justify-between">
            <span className="text-3xl" aria-hidden>
              {icon}
            </span>
            <span className="font-mono text-xs text-g-muted">0{i + 1}</span>
          </div>
          <p className="mt-3 font-display text-lg font-bold">{title}</p>
          <p className="mt-1 text-sm text-g-muted">{body}</p>
        </div>
      ))}
    </section>
  );
}

/* ───────────────────────── Bits ───────────────────────── */

function Card({ children }: { children: ReactNode }) {
  return <section className="anim-rise-in rounded-3xl border border-g-line bg-g-panel/80 p-5 sm:p-6">{children}</section>;
}

function lastDays(today: string, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = Date.parse(`${today}T00:00:00Z`) + (i - (n - 1)) * 86_400_000;
    return new Date(t).toISOString().slice(0, 10);
  });
}

function weekday(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "narrow", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
