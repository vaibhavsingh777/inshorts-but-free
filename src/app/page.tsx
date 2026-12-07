import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { game } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getClues, getPlayerState, getStats } from "@/lib/game/data";
import { formatDate, istToday, puzzleNumber } from "@/lib/game/day";
import { formatScore, squareFor } from "@/lib/game/share";
import { MAX_POINTS_PER_ROUND, type Stats } from "@/lib/game/types";
import { AccountButton } from "@/components/game/AccountButton";
import { Countdown } from "@/components/game/Countdown";
import { Splash } from "@/components/Screens";

// The home page: every visitor lands here first, sees today's status and
// their stats, then goes to /play. New visitors get a quick "how it works".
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

  const [clues, state, stats] = await Promise.all([
    getClues(supabase, date).catch(() => null),
    getPlayerState(supabase, date),
    getStats(supabase),
  ]);

  const play = state.play;
  const isNew = !stats || (stats.played === 0 && !play);
  const rounds = clues?.length ?? 0;
  const max = (rounds || 5) * MAX_POINTS_PER_ROUND;
  const name = state.account?.name;

  return (
    <main className="min-h-dvh bg-g-bg text-g-text">
      <div className="mx-auto flex w-full max-w-[560px] flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5">
        <header className="flex items-center justify-between gap-2">
          <span className="bg-linear-to-r from-g-gold via-g-pink to-g-violet bg-clip-text font-display text-2xl font-extrabold tracking-tight text-transparent">
            {game.name}
          </span>
          <AccountButton account={state.account} />
        </header>

        <section className="anim-rise-in mt-8">
          <p className="font-mono text-xs uppercase tracking-widest text-g-pink">
            Puzzle #{puzzleNumber(date)} · {formatDate(date)}
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight tracking-tight">
            {isNew ? "Where in the world did today's news happen?" : `Welcome back${name ? `, ${name}` : ""}.`}
          </h1>
        </section>

        {/* Today */}
        <section className="anim-pop mt-6 rounded-3xl bg-linear-to-br from-g-violet via-fuchsia-600 to-g-pink p-6 text-white shadow-[0_20px_60px_-20px_#ec4899]">
          {rounds === 0 ? (
            <>
              <p className="font-display text-2xl font-bold">Today&apos;s puzzle is almost ready.</p>
              <p className="mt-1 text-white/80">Check back in a little while.</p>
            </>
          ) : play?.completed ? (
            <>
              <p className="font-mono text-[11px] uppercase tracking-widest text-white/80">Today&apos;s score</p>
              <p className="mt-1 font-display text-6xl font-extrabold tabular-nums tracking-tight">
                {formatScore(play.total_score)}
                <span className="ml-2 text-xl font-semibold text-white/70">/ {formatScore(max)}</span>
              </p>
              <p className="mt-3 text-2xl tracking-[0.25em]">
                {play.reveals.map((r) => squareFor(r.points)).join("")}
              </p>
              {stats?.today_rank && (
                <p className="mt-3 inline-block rounded-full bg-black/20 px-4 py-1.5 text-sm font-semibold">
                  #{stats.today_rank} of {stats.today_players} player{stats.today_players === 1 ? "" : "s"} today
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link href="/play" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-g-bg">
                  See results &amp; share
                </Link>
                <span className="text-sm text-white/80">
                  Next puzzle in <Countdown />
                </span>
              </div>
            </>
          ) : (
            <>
              <p className="font-display text-2xl font-bold">
                {play ? `You're ${play.rounds_done} of ${rounds} rounds in.` : `${rounds} stories. ${rounds} pins.`}
              </p>
              <p className="mt-1 text-white/80">
                {play
                  ? "Your timer is waiting. Pick up where you left off."
                  : "Read the news with the place names hidden, then drop a pin where it happened."}
              </p>
              <Link
                href="/play"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-bold text-g-bg transition active:scale-[0.98]"
              >
                {play ? "Continue playing →" : "Play today's puzzle →"}
              </Link>
              {!play && <p className="mt-3 text-xs text-white/70">~6 minutes · no sign-up needed</p>}
            </>
          )}
        </section>

        {isNew ? <HowItWorks /> : stats && <YourStats stats={stats} streak={state.streak} date={date} max={max} />}

        <p className="mt-10 text-center text-xs text-g-muted">
          New puzzle every day at midnight IST.{" "}
          <Link href="/brief" className="underline underline-offset-4">
            Prefer just reading? Try the brief.
          </Link>
        </p>
      </div>
    </main>
  );
}

function HowItWorks() {
  const steps = [
    ["📰", "Read", "A real news story from today, with the place names blanked out."],
    ["📍", "Pin it", "Drop a pin on the globe. You have 2 minutes per round."],
    ["🎯", "Score", "Up to 1,000 points a round, by how close you got. Then see the full story."],
  ];
  return (
    <section className="mt-8">
      <h2 className="font-mono text-xs uppercase tracking-widest text-g-muted">How it works</h2>
      <ol className="mt-3 space-y-2">
        {steps.map(([icon, title, body]) => (
          <li key={title} className="flex gap-4 rounded-2xl border border-g-line bg-g-panel p-4">
            <span className="text-2xl" aria-hidden>
              {icon}
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-g-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function YourStats({
  stats,
  streak,
  date,
  max,
}: {
  stats: Stats;
  streak: { current: number; best: number } | null;
  date: string;
  max: number;
}) {
  const tiles = [
    { label: "Played", value: String(stats.played) },
    { label: "Average", value: formatScore(stats.avg_score) },
    { label: "Best", value: formatScore(stats.best_score) },
    { label: "Streak", value: `${streak?.current ?? 0}🔥`, sub: streak?.best ? `best ${streak.best}` : undefined },
  ];
  const byDate = new Map(stats.recent.map((r) => [r.play_date, r]));
  const days = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));

  return (
    <>
      <section className="mt-8">
        <h2 className="font-mono text-xs uppercase tracking-widest text-g-muted">Your stats</h2>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {tiles.map((t) => (
            <div key={t.label} className="rounded-2xl border border-g-line bg-g-panel px-2 py-3 text-center">
              <p className="font-display text-xl font-bold tabular-nums">{t.value}</p>
              <p className="text-[11px] text-g-muted">{t.label}</p>
              {t.sub && <p className="text-[10px] text-g-muted">{t.sub}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-mono text-xs uppercase tracking-widest text-g-muted">Last 7 days</h2>
        <div className="mt-3 flex h-36 items-end gap-2 rounded-2xl border border-g-line bg-g-panel p-3">
          {days.map((d) => {
            const r = byDate.get(d);
            const score = r?.completed ? r.total_score : null;
            const pct = score === null ? 0 : Math.max(6, Math.round((score / max) * 100));
            return (
              <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="font-mono text-[10px] tabular-nums text-g-muted">
                  {score === null ? "–" : formatScore(score)}
                </span>
                <div
                  className={`w-full rounded-md ${score === null ? "bg-g-raise" : "bg-linear-to-t from-g-violet to-g-pink"}`}
                  style={{ height: score === null ? 4 : `${pct}%` }}
                />
                <span className={`text-[10px] ${d === date ? "font-bold text-g-text" : "text-g-muted"}`}>
                  {weekday(d)}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

function addDays(iso: string, n: number) {
  const t = Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

function weekday(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "narrow", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
