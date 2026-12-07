"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { game } from "@/config/site";
import { formatDate, msUntilNextPuzzle } from "@/lib/game/day";
import { colorFor, formatKm, formatScore, squareFor } from "@/lib/game/share";
import type { Reveal, Streak } from "@/lib/game/types";
import type { GameProps } from "./Game";
import { CompareView } from "./CompareView";
import { ShareButtons } from "./ShareButtons";
import { MusicToggle } from "./MusicToggle";
import { AccountButton, signInWithGoogle } from "./AccountButton";
import { Confetti } from "./Confetti";
import { FeedbackBox } from "./FeedbackBox";

export function ResultScreen({
  date,
  number,
  isToday,
  challenge,
  initialNickname,
  account,
  playId,
  reveals,
  total,
  max,
  streak,
}: GameProps & {
  playId: string | null;
  reveals: Reveal[];
  total: number;
  max: number;
  streak: Streak | null;
}) {
  const pins = reveals.filter((r) => r.distance_km !== null);
  const closest = pins.length ? Math.min(...pins.map((r) => r.distance_km!)) : null;
  const versus = challenge && !challenge.is_mine && challenge.completed ? challenge : null;
  const won = versus ? total > versus.total_score : false;
  const anonymous = !account || account.anonymous;

  return (
    <main className="min-h-dvh bg-g-bg text-g-text">
      <div className="mx-auto flex w-full max-w-[560px] flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5">
        <header className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="bg-linear-to-r from-g-gold via-g-pink to-g-violet bg-clip-text font-display text-2xl font-extrabold tracking-tight text-transparent"
          >
            {game.name}
          </Link>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-g-muted">
              #{number} · {formatDate(date)}
            </span>
            <MusicToggle />
            <AccountButton account={account} compact />
          </div>
        </header>

        <section className="anim-pop mt-8 rounded-3xl bg-linear-to-br from-g-violet via-fuchsia-600 to-g-pink p-6 text-center text-white shadow-[0_20px_60px_-20px_#ec4899]">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/80">Your score</p>
          <p className="mt-1 font-display text-7xl font-extrabold tabular-nums tracking-tight">
            {formatScore(total)}
          </p>
          <p className="text-white/80">out of {formatScore(max)}</p>
          <p className="mt-4 text-3xl tracking-[0.25em]">{reveals.map((r) => squareFor(r.points)).join("")}</p>
          {streak && streak.current > 0 && isToday && (
            <p className="mt-3 inline-block rounded-full bg-black/20 px-4 py-1.5 text-sm font-semibold">
              🔥 {streak.current}-day streak
              {streak.best > streak.current && <span className="font-normal text-white/80"> · best {streak.best}</span>}
            </p>
          )}
        </section>

        {anonymous && (
          <section className="anim-rise-in mt-5 flex items-center gap-4 rounded-2xl border border-g-gold/40 bg-g-gold/10 p-4" style={{ animationDelay: "0.2s" }}>
            <div className="flex-1 text-sm">
              <p className="font-semibold text-g-gold">Don&apos;t lose your streak</p>
              <p className="mt-0.5 text-g-muted">Sign in with Google to keep your scores on any device.</p>
            </div>
            <button
              onClick={() => signInWithGoogle("link")}
              className="shrink-0 rounded-full bg-g-gold px-4 py-2.5 text-sm font-bold text-g-bg transition hover:brightness-110"
            >
              Save progress
            </button>
          </section>
        )}

        {playId && (
          <ShareButtons
            playId={playId}
            number={number}
            total={total}
            max={max}
            points={reveals.map((r) => r.points)}
            closestKm={closest}
            streak={isToday ? (streak?.current ?? 0) : 0}
            initialNickname={initialNickname}
          />
        )}

        {versus && <CompareView mine={reveals} theirs={versus} />}

        <ol className="mt-8 space-y-2">
          {reveals.map((r) => (
            <li key={r.round_id} className="flex items-center gap-3 rounded-2xl border border-g-line bg-g-panel px-4 py-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-g-raise font-mono text-xs">
                {r.position}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium">{r.card.headline}</p>
                <p className="text-xs text-g-muted">
                  {r.answer.place_name}, {r.answer.country} · {formatKm(r.distance_km)}
                  {r.distance_km !== null && " off"}
                </p>
              </div>
              <span className="font-mono text-sm font-bold tabular-nums" style={{ color: colorFor(r.points) }}>
                +{r.points}
              </span>
            </li>
          ))}
        </ol>

        {playId && <FeedbackBox />}

        <section className="mt-8 text-center text-sm text-g-muted">
          {isToday ? (
            <p>
              Next puzzle in <Countdown />
            </p>
          ) : (
            <Link href="/" className="font-semibold text-g-gold underline underline-offset-4">
              Play today&apos;s puzzle →
            </Link>
          )}
        </section>
      </div>
      {won && <Confetti count={110} />}
    </main>
  );
}

// Client-only so the server-rendered HTML never disagrees with the clock.
function Countdown() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMs(msUntilNextPuzzle());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (ms === null) return <span className="font-mono">--:--:--</span>;
  const s = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="font-mono font-bold tabular-nums text-g-sky">
      {pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}
    </span>
  );
}
