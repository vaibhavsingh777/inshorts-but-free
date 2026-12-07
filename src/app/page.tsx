import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { game } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getClues, getLeaderboard, getPlayerState, getStats } from "@/lib/game/data";
import { formatDate, istToday, puzzleNumber } from "@/lib/game/day";
import { colorFor, formatKm, formatScore } from "@/lib/game/share";
import { badgesFor, levelFor } from "@/lib/game/levels";
import {
  MAX_POINTS_PER_ROUND,
  ROUND_SECONDS,
  type LeaderRow,
  type MyPlay,
  type Stats,
  type Streak,
} from "@/lib/game/types";
import { AccountButton } from "@/components/game/AccountButton";
import { Countdown } from "@/components/game/Countdown";
import { HeroGlobe, type GlobeArc, type GlobePin } from "@/components/game/HeroGlobe";
import { Splash } from "@/components/Screens";

// The home page: every visitor lands here first. Desktop is a symmetric grid:
// profile · today · leaderboard, then six stats, then chart · badges.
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
      <header className="sticky top-0 z-20 border-b border-g-line bg-g-bg/90 backdrop-blur">
        <div className="mx-auto grid h-14 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 lg:px-8">
          <Wordmark />
          <nav className="hidden items-center gap-1 rounded-full border border-g-line bg-g-panel p-1 text-sm font-semibold sm:flex">
            <span className="rounded-full bg-g-text px-4 py-1.5 text-g-bg">Dashboard</span>
            <Link href="/play" className="rounded-full px-4 py-1.5 text-g-muted transition hover:text-g-text">
              Daily puzzle
            </Link>
          </nav>
          <div className="col-start-3 flex items-center justify-end gap-2">
            {(streak?.current ?? 0) > 0 && (
              <span className="flex h-9 items-center gap-1 rounded-full border border-g-line bg-g-panel px-3 font-mono text-sm font-semibold">
                🔥 {streak!.current}
              </span>
            )}
            <AccountButton account={state.account} />
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-4 py-5 lg:grid-cols-12 lg:px-8 lg:py-6">
        <div className="order-2 lg:order-none lg:col-span-3">
          <ProfileCard
            name={state.account?.name ?? null}
            anonymous={!state.account || state.account.anonymous}
            stats={stats}
            streak={streak}
            date={date}
          />
        </div>
        <div className="order-1 lg:order-none lg:col-span-6">
          <TodayCard date={date} rounds={rounds} max={max} play={play} stats={stats} />
        </div>
        <div className="order-3 lg:order-none lg:col-span-3">
          <Leaderboard rows={leaders} finished={Boolean(play?.completed)} stats={stats} />
        </div>

        <div className="order-4 lg:order-none lg:col-span-12">
          <StatTiles stats={stats} />
        </div>

        <div className="order-5 lg:order-none lg:col-span-6">
          {isNew || !stats ? <HowItWorks /> : <LastSevenDays stats={stats} date={date} max={max} />}
        </div>
        <div className="order-6 lg:order-none lg:col-span-6">
          <Badges stats={stats} streak={streak} />
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-7xl items-center justify-between border-t border-g-line px-4 py-4 font-mono text-[11px] text-g-muted lg:px-8">
        <span>New puzzle daily · 00:00 IST</span>
        <span>
          Next in <Countdown />
        </span>
      </footer>
    </main>
  );
}

/* ───────────────────────── Today (centre) ───────────────────────── */

const MYSTERY_PINS: GlobePin[] = [
  { lat: 28.6, lng: 77.2, kind: "mystery" },
  { lat: -1.3, lng: 36.8, kind: "mystery" },
  { lat: 48.9, lng: 2.35, kind: "mystery" },
  { lat: -23.5, lng: -46.6, kind: "mystery" },
  { lat: 35.7, lng: 139.7, kind: "mystery" },
  { lat: 40.7, lng: -74.0, kind: "mystery" },
];

function TodayCard({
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
  // After finishing, the globe shows your guesses (olive) and the answers (pink).
  const pins: GlobePin[] = done
    ? play!.reveals.flatMap((r) => [
        { lat: r.answer.lat, lng: r.answer.lng, kind: "answer" as const },
        ...(r.guess ? [{ lat: r.guess.lat, lng: r.guess.lng, kind: "guess" as const }] : []),
      ])
    : MYSTERY_PINS;
  const arcs: GlobeArc[] = done
    ? play!.reveals.flatMap((r) =>
        r.guess
          ? [{ from: [r.guess.lng, r.guess.lat] as [number, number], to: [r.answer.lng, r.answer.lat] as [number, number] }]
          : [],
      )
    : [];
  const start = done && play!.reveals[0] ? play!.reveals[0].answer.lng : 78;

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-g-accent-ink px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
            Puzzle #{puzzleNumber(date)}
          </span>
          <span className="font-mono text-xs text-g-muted">{formatDate(date)}</span>
        </div>
        {stats && stats.today_players > 0 && (
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-g-good">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-g-good" />
            {stats.today_players} finished
          </span>
        )}
      </div>

      <div className="mt-3 grid flex-1 items-center gap-4 sm:grid-cols-[200px_1fr] xl:grid-cols-[230px_1fr]">
        <div className="mx-auto aspect-square w-44 sm:w-full">
          <HeroGlobe pins={pins} arcs={arcs} start={start} />
        </div>

        <div>
          {rounds === 0 ? (
            <>
              <h1 className="font-display text-3xl font-semibold leading-tight">Today&apos;s puzzle is almost ready.</h1>
              <p className="mt-2 text-sm text-g-muted">Check back in a little while.</p>
            </>
          ) : done ? (
            <>
              <p className="font-mono text-[11px] uppercase tracking-wider text-g-muted">Today&apos;s score</p>
              <p className="font-display text-6xl font-semibold leading-none tabular-nums tracking-tight text-g-accent">
                {formatScore(play!.total_score)}
              </p>
              <p className="mt-1 font-mono text-xs text-g-muted">of {formatScore(max)} possible</p>
              <RoundStrip reveals={play!.reveals} />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <PrimaryLink href="/play">See results &amp; challenge</PrimaryLink>
                {stats?.today_rank && (
                  <span className="rounded-full bg-g-blush px-3 py-1.5 text-sm font-semibold text-g-accent-ink">
                    #{stats.today_rank} of {stats.today_players}
                  </span>
                )}
              </div>
            </>
          ) : (
            <>
              <h1 className="font-display text-[1.75rem] font-semibold leading-[1.1] tracking-tight xl:text-[2rem]">
                {play ? (
                  <>
                    You&apos;re <em className="text-g-accent">{play.rounds_done} of {rounds}</em> rounds in.
                  </>
                ) : (
                  <>
                    Where in the world did <em className="text-g-accent">today&apos;s news</em> happen?
                  </>
                )}
              </h1>
              <p className="mt-2 text-sm text-g-muted">
                {play
                  ? "Your timer is waiting. Pick up where you left off."
                  : "Real world-politics stories with the places hidden. Read the clues, drop a pin."}
              </p>
              <dl className="mt-3 grid grid-cols-3 divide-x divide-g-line rounded-xl border border-g-line text-center">
                <Fact label="Rounds" value={String(rounds)} />
                <Fact label="Per round" value={`${ROUND_SECONDS / 60}:00`} />
                <Fact label="Max" value={formatScore(max)} />
              </dl>
              <div className="mt-4">
                <PrimaryLink href="/play" big>
                  {play ? "Continue →" : "Play today's puzzle →"}
                </PrimaryLink>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

function RoundStrip({ reveals }: { reveals: MyPlay["reveals"] }) {
  return (
    <div className="mt-3 grid grid-cols-5 gap-1.5">
      {reveals.map((r) => (
        <div key={r.round_id} className="rounded-lg border border-g-line bg-g-bg px-1 py-1.5 text-center">
          <div className="mx-auto h-1.5 w-6 rounded-full" style={{ background: colorFor(r.points) }} />
          <p className="mt-1 font-mono text-[11px] font-semibold tabular-nums">{r.points}</p>
          <p className="truncate text-[10px] text-g-muted">{formatKm(r.distance_km)}</p>
        </div>
      ))}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-2">
      <dd className="font-mono text-sm font-semibold tabular-nums">{value}</dd>
      <dt className="text-[10px] uppercase tracking-wider text-g-muted">{label}</dt>
    </div>
  );
}

/* ───────────────────────── Profile (left) ───────────────────────── */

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
    <Card className="flex h-full flex-col">
      <CardTitle>Your desk</CardTitle>
      <div className="mt-3 flex items-center gap-3">
        <div className="relative shrink-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-g-deep font-display text-xl font-semibold text-g-bg">
            {name ? name.slice(0, 1).toUpperCase() : "?"}
          </div>
          <span className="absolute -bottom-1 -right-1 rounded-md bg-g-accent-ink px-1 font-mono text-[10px] font-semibold text-white">
            L{lvl.level}
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold">{name ?? "Guest explorer"}</p>
          <p className="truncate text-sm text-g-accent-ink">{lvl.title}</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-g-muted">Career points</span>
          <span className="font-mono text-sm font-semibold tabular-nums">{formatScore(points)}</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-g-raise">
          <div className="h-full rounded-full bg-g-accent" style={{ width: `${Math.max(2, Math.round(lvl.progress * 100))}%` }} />
        </div>
        <p className="mt-1 text-[11px] text-g-muted">
          {lvl.next ? `${formatScore(lvl.toNext)} to ${lvl.next.title}` : "Top of the masthead."}
        </p>
      </div>

      <div className="mt-4 border-t border-g-line pt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-g-muted">Last 7 days</span>
          <span className="font-mono">
            🔥 {streak?.current ?? 0} <span className="text-g-muted">/ best {streak?.best ?? 0}</span>
          </span>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {days.map((d) => (
            <div key={d} className="flex flex-col items-center gap-1">
              <span
                className={`h-6 w-full rounded-md ${
                  done.has(d) ? "bg-g-accent" : d === date ? "border border-dashed border-g-accent/60" : "bg-g-raise"
                }`}
              />
              <span className={`text-[10px] ${d === date ? "font-bold" : "text-g-muted"}`}>{weekday(d)}</span>
            </div>
          ))}
        </div>
      </div>

      {anonymous && (
        <p className="mt-auto pt-4 text-[11px] leading-snug text-g-muted">
          Playing as a guest. <b className="text-g-text">Save progress</b> keeps your level on any device.
        </p>
      )}
    </Card>
  );
}

/* ───────────────────────── Leaderboard (right) ───────────────────────── */

function Leaderboard({ rows, finished, stats }: { rows: LeaderRow[]; finished: boolean; stats: Stats | null }) {
  const meInTop = rows.some((r) => r.is_me);
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <CardTitle>Today&apos;s top 10</CardTitle>
        <span className="font-mono text-[10px] uppercase tracking-wider text-g-muted">live</span>
      </div>
      {rows.length === 0 ? (
        <p className="mt-3 flex flex-1 items-center justify-center rounded-xl border border-dashed border-g-line p-4 text-center text-sm text-g-muted">
          No finishers yet. Be the first name on the board.
        </p>
      ) : (
        <ol className="mt-2 divide-y divide-g-line">
          {rows.map((r, i) => (
            <li key={i} className={`flex items-center gap-2 py-1.5 text-sm ${r.is_me ? "-mx-2 rounded-lg bg-g-blush px-2" : ""}`}>
              <span className={`w-5 font-mono text-xs ${i < 3 ? "font-semibold text-g-accent-ink" : "text-g-muted"}`}>{i + 1}</span>
              <span className={`min-w-0 flex-1 truncate ${r.is_me ? "font-semibold" : ""}`}>
                {r.name}
                {r.is_me && " (you)"}
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums">{formatScore(r.score)}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-auto pt-3 text-xs">
        {!finished ? (
          <Link href="/play" className="font-semibold text-g-accent-ink hover:underline">
            Finish today&apos;s puzzle to get ranked →
          </Link>
        ) : !meInTop && stats?.today_rank ? (
          <p className="text-g-muted">
            You&apos;re <b className="text-g-text">#{stats.today_rank}</b> of {stats.today_players} today.
          </p>
        ) : null}
      </div>
    </Card>
  );
}

/* ───────────────────────── Stats row ───────────────────────── */

function StatTiles({ stats }: { stats: Stats | null }) {
  const has = (stats?.played ?? 0) > 0;
  const tiles = [
    { label: "Games", value: has ? String(stats!.played) : "–" },
    { label: "Average", value: has ? formatScore(stats!.avg_score) : "–" },
    { label: "Best day", value: has ? formatScore(stats!.best_score) : "–" },
    {
      label: "Closest pin",
      value: stats?.closest_km === undefined || stats?.closest_km === null ? "–" : formatKm(stats.closest_km),
    },
    { label: "Rounds", value: stats?.rounds_played ? String(stats.rounds_played) : "–" },
    { label: "Bullseyes", value: stats?.perfect_rounds ? String(stats.perfect_rounds) : "–" },
  ];
  return (
    <section className="grid grid-cols-3 overflow-hidden rounded-2xl border border-g-line bg-g-panel lg:grid-cols-6">
      {tiles.map((t, i) => (
        <div
          key={t.label}
          className={`px-4 py-3 ${i % 3 ? "border-l border-g-line" : ""} ${i >= 3 ? "border-t border-g-line lg:border-t-0" : ""} ${
            i === 3 ? "lg:border-l" : ""
          }`}
        >
          <p className="text-[11px] uppercase tracking-wider text-g-muted">{t.label}</p>
          <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums">{t.value}</p>
        </div>
      ))}
    </section>
  );
}

/* ───────────────────────── Bottom row ───────────────────────── */

function LastSevenDays({ stats, date, max }: { stats: Stats; date: string; max: number }) {
  const byDate = new Map(stats.recent.map((r) => [r.play_date, r]));
  const days = lastDays(date, 7);
  return (
    <Card className="h-full">
      <div className="flex items-center justify-between">
        <CardTitle>Scores, last 7 days</CardTitle>
        <span className="font-mono text-[11px] text-g-muted">max {formatScore(max)}</span>
      </div>
      <div className="mt-3 flex h-36 items-end gap-3">
        {days.map((d) => {
          const r = byDate.get(d);
          const score = r?.completed ? r.total_score : null;
          const pct = score === null ? 0 : Math.max(5, Math.round((score / max) * 100));
          return (
            <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="font-mono text-[10px] tabular-nums text-g-muted">{score === null ? "" : formatScore(score)}</span>
              <div
                className={`w-full rounded-md ${score === null ? "bg-g-raise" : d === date ? "bg-g-accent" : "bg-g-olive"}`}
                style={{ height: score === null ? 4 : `${pct}%` }}
              />
              <span className={`text-[11px] ${d === date ? "font-bold" : "text-g-muted"}`}>{weekday(d)}</span>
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
    <Card className="h-full">
      <div className="flex items-center justify-between">
        <CardTitle>Badges</CardTitle>
        <span className="font-mono text-[11px] text-g-muted">
          {earned}/{badges.length}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {badges.map((b) => (
          <div
            key={b.name}
            title={b.goal}
            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
              b.earned ? "border-g-accent/40 bg-g-blush/50" : "border-g-line bg-g-bg"
            }`}
          >
            <span className={`text-xl ${b.earned ? "" : "opacity-30 grayscale"}`} aria-hidden>
              {b.icon}
            </span>
            <div className="min-w-0">
              <p className={`truncate text-xs font-semibold ${b.earned ? "" : "text-g-muted"}`}>{b.name}</p>
              <p className="truncate text-[10px] text-g-muted">{b.earned ? "Unlocked" : b.goal}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function HowItWorks() {
  const steps = [
    ["01", "Read", "A real world-politics story from today, with the places blanked out."],
    ["02", "Reason", "Currency, neighbours, climate, who's visiting: the clues point somewhere."],
    ["03", "Pin it", "Drop a pin. Up to 1,000 points a round, by how close you got."],
  ];
  return (
    <Card className="h-full">
      <CardTitle>How it works</CardTitle>
      <ol className="mt-3 grid gap-2 sm:grid-cols-3">
        {steps.map(([n, title, body]) => (
          <li key={n} className="rounded-xl border border-g-line bg-g-bg p-3">
            <span className="font-mono text-[11px] text-g-accent-ink">{n}</span>
            <p className="mt-1 font-semibold">{title}</p>
            <p className="mt-0.5 text-xs text-g-muted">{body}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/* ───────────────────────── Bits ───────────────────────── */

function Wordmark() {
  return (
    <span className="font-display text-2xl font-semibold tracking-tight">
      {game.name}
      <span className="text-g-accent">.</span>
    </span>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-g-line bg-g-panel p-4 lg:p-5 ${className}`}>{children}</section>;
}

function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-g-muted">{children}</h2>;
}

function PrimaryLink({ href, children, big = false }: { href: string; children: ReactNode; big?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center rounded-full bg-g-accent-ink font-semibold text-white shadow-[0_8px_20px_-10px_#c2003f] transition hover:bg-g-accent active:scale-[0.98] ${
        big ? "px-6 py-3 text-base" : "px-4 py-2 text-sm"
      }`}
    >
      {children}
    </Link>
  );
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
