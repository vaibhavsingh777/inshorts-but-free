"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { game } from "@/config/site";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { formatScore } from "@/lib/game/share";
import {
  MAX_POINTS_PER_ROUND,
  ROUND_SECONDS,
  type Account,
  type Challenge,
  type Clue,
  type GuessResult,
  type Hint,
  type LngLat,
  type MyPlay,
  type Reveal,
  type Streak,
} from "@/lib/game/types";
import { WorldMap, type MapPhase } from "./WorldMap";
import { ClueCard } from "./ClueCard";
import { HintButton } from "./HintButton";
import { RevealCard } from "./RevealCard";
import { ResultScreen } from "./ResultScreen";
import { RoundTimer } from "./RoundTimer";
import { MusicToggle } from "./MusicToggle";
import { AccountButton } from "./AccountButton";
import { Confetti } from "./Confetti";

export type GameProps = {
  date: string;
  number: number;
  isToday: boolean;
  clues: Clue[];
  initialPlay: MyPlay | null;
  initialStreak: Streak | null;
  initialNickname: string | null;
  account: Account;
  challenge: Challenge | null;
};

// guess → (lock in) → suspense → drawing (map animates) → shown (reveal card)
type Stage = "guess" | "suspense" | "drawing" | "shown";
const SUSPENSE_MS = 1600;
const noSubscribe = () => () => {};

// A deadline that ran out longer ago than this belongs to an abandoned visit
// (closed tab, failed connection), not to a reload mid-round: start afresh.
const STALE_MS = 10 * 60 * 1000;

/**
 * The round's 2-minute deadline, saved so a reload doesn't reset the clock.
 * Only the browser keeps time (the server doesn't enforce it), so this just
 * has to be fair: reloading right after time is up still counts as time up,
 * but coming back later gets a fresh 2 minutes instead of a stuck 0:00.
 */
function roundDeadline(key: string) {
  const now = Date.now();
  const saved = Number(localStorage.getItem(key));
  if (saved > 0 && saved > now - STALE_MS) return saved;
  const value = now + ROUND_SECONDS * 1000;
  localStorage.setItem(key, String(value));
  return value;
}

/** Forget deadlines saved on other days (keys end in :<date>:<round id>). */
function purgeOldDeadlines(prefix: string, date: string) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k?.startsWith(prefix) && !k.startsWith(`${prefix}${date}:`)) localStorage.removeItem(k);
    }
  } catch {
    /* storage unavailable: nothing to clean */
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Game(props: GameProps) {
  const { date, number, clues, challenge, account } = props;
  const [playId, setPlayId] = useState<string | null>(props.initialPlay?.id ?? null);
  const playRef = useRef(playId);
  const [reveals, setReveals] = useState<Record<string, Reveal>>(() =>
    Object.fromEntries((props.initialPlay?.reveals ?? []).map((r) => [r.round_id, r])),
  );
  const [hints, setHints] = useState<Record<string, Hint>>(props.initialPlay?.hints ?? {});
  const [streak, setStreak] = useState(props.initialStreak);
  const [index, setIndex] = useState(() => {
    const i = clues.findIndex((c) => !reveals[c.id]);
    return i === -1 ? clues.length : i;
  });
  const [stage, setStage] = useState<Stage>("guess");
  const [pin, setPin] = useState<LngLat | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const max = clues.length * MAX_POINTS_PER_ROUND;
  const clue = clues[index];
  const reveal = clue ? reveals[clue.id] : undefined;
  // Results only count once their reveal animation has played (no spoilers).
  const visible = (i: number) => i < index || (i === index && stage === "shown");
  const total = clues.reduce((sum, c, i) => sum + (visible(i) ? (reveals[c.id]?.points ?? 0) : 0), 0);
  const isLast = index === clues.length - 1;

  // 2 minutes per round (not shown during server rendering).
  const deadlineKey = clue ? `${game.name}:deadline:${date}:${clue.id}` : null;
  useEffect(() => purgeOldDeadlines(`${game.name}:deadline:`, date), [date]);
  // Which round's clock has run out (so "continue" works even if the
  // automatic time-up submit failed).
  const [expiredKey, setExpiredKey] = useState<string | null>(null);
  const timeUp = deadlineKey !== null && expiredKey === deadlineKey;
  const deadline = useSyncExternalStore(
    noSubscribe,
    () => (deadlineKey ? roundDeadline(deadlineKey) : null),
    () => null,
  );

  // First action creates an anonymous player (no login) and today's attempt.
  const ensurePlay = useCallback(async () => {
    if (playRef.current) return playRef.current;
    const supabase = getSupabaseBrowser();
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
    }
    const { data, error } = await supabase.rpc("start_play", {
      p_date: date,
      p_challenged_by: challenge && !challenge.is_mine ? challenge.id : null,
    });
    if (error || !data) throw error ?? new Error("start_play returned nothing");
    playRef.current = data as string;
    setPlayId(data as string);
    return data as string;
  }, [date, challenge]);

  const lockIn = useCallback(
    async (timedOut = false) => {
      if (!clue || stage !== "guess" || busy) return;
      if (!pin && !timedOut) return;
      setBusy(true);
      setError(null);
      setStage("suspense");
      try {
        const id = await ensurePlay();
        // Hold the suspense for a beat, even when the server is fast.
        const [{ data, error }] = await Promise.all([
          getSupabaseBrowser().rpc("submit_guess", {
            p_play_id: id,
            p_round_id: clue.id,
            p_lat: pin ? pin[1] : null,
            p_lng: pin ? pin[0] : null,
          }),
          sleep(SUSPENSE_MS),
        ]);
        if (error) throw error;
        const result = data as GuessResult;
        setReveals((r) => ({ ...r, [clue.id]: result }));
        setStage("drawing");
      } catch {
        setStage("guess");
        setError("Couldn't lock that in. Check your connection and try again.");
      } finally {
        setBusy(false);
      }
    },
    [clue, stage, busy, pin, ensurePlay],
  );

  const onTimeUp = useCallback(() => {
    setExpiredKey(deadlineKey);
    lockIn(true);
  }, [lockIn, deadlineKey]);

  async function takeHint() {
    if (!clue || busy || stage !== "guess") return;
    const level = (hints[clue.id]?.level ?? 0) + 1;
    if (level > 2) return;
    setBusy(true);
    setError(null);
    try {
      const id = await ensurePlay();
      const { data, error } = await getSupabaseBrowser().rpc("take_hint", {
        p_play_id: id,
        p_round_id: clue.id,
        p_level: level,
      });
      if (error) throw error;
      setHints((h) => ({ ...h, [clue.id]: data as Hint }));
    } catch {
      setError("Couldn't load the hint. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function next() {
    setPin(null);
    setError(null);
    setStage("guess");
    const n = index + 1;
    setIndex(n);
    if (n >= clues.length) {
      const { data } = await getSupabaseBrowser().rpc("my_streak");
      if (data) setStreak(data as Streak);
    }
  }

  if (!clue) {
    return (
      <ResultScreen
        {...props}
        playId={playId}
        reveals={clues.map((c) => reveals[c.id]).filter(Boolean)}
        total={total}
        max={max}
        streak={streak}
      />
    );
  }

  const shown = stage === "shown" && reveal;
  const mapPhase: MapPhase = stage === "guess" ? "guess" : stage === "suspense" ? "suspense" : "reveal";
  const mapPin: LngLat | null =
    reveal && stage !== "guess" ? (reveal.guess ? [reveal.guess.lng, reveal.guess.lat] : null) : pin;
  const answer: LngLat | null = reveal ? [reveal.answer.lng, reveal.answer.lat] : null;
  const firstVisit = index === 0 && !playId;

  return (
    <main className="grid h-dvh grid-cols-1 grid-rows-[auto_auto_minmax(36dvh,1fr)_auto] bg-g-bg text-g-text md:grid-cols-[420px_minmax(0,1fr)] md:grid-rows-[auto_minmax(0,1fr)_auto]">
      {/* Header */}
      <header className="flex items-center justify-between gap-2 border-b border-g-line px-4 py-2.5 md:col-start-1 md:px-6 md:py-4">
        <div className="flex items-baseline gap-2">
          <span className="bg-linear-to-r from-g-gold via-g-pink to-g-violet bg-clip-text font-display text-2xl font-extrabold tracking-tight text-transparent">
            {game.name}
          </span>
          <span className="font-mono text-xs text-g-muted">#{number}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-g-raise px-3 py-1 font-mono text-sm font-semibold tabular-nums text-g-gold">
            {formatScore(total)}
          </span>
          <MusicToggle />
          <AccountButton account={account} compact />
        </div>
      </header>

      {/* Top panel: clue, or how close you got */}
      <section className="relative overflow-y-auto border-b border-g-line px-4 py-3 md:col-start-1 md:row-start-2 md:border-b-0 md:px-6 md:py-6">
        <RoundDots clues={clues} reveals={reveals} index={index} visible={visible} />
        {shown ? (
          <RevealCard reveal={reveal} />
        ) : (
          <div className={stage === "guess" ? "" : "opacity-60 transition-opacity"}>
            <div className="mt-3 flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-widest text-g-muted">
                Round {index + 1} of {clues.length}
              </p>
              {deadline && (
                <RoundTimer deadline={deadline} running={stage === "guess"} onTimeUp={onTimeUp} />
              )}
            </div>
            <ClueCard
              clue={clue}
              hint={hints[clue.id]}
              firstVisit={firstVisit}
              rounds={clues.length}
              challenge={challenge && !challenge.is_mine ? challenge : null}
            />
          </div>
        )}
      </section>

      {/* Map */}
      <section className="relative min-h-0 md:col-start-2 md:row-span-3 md:row-start-1">
        <WorldMap
          phase={mapPhase}
          pin={mapPin}
          answer={stage === "drawing" || stage === "shown" ? answer : null}
          onPick={setPin}
          roundKey={clue.id}
          onRevealDone={() => setStage("shown")}
        />
        {stage === "suspense" && <SuspenseBanner />}
        {stage === "guess" && !pin && (
          <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-g-bg/80 px-4 py-2 text-sm font-medium text-g-text shadow-lg backdrop-blur">
            👆 Tap the map to drop your pin
          </p>
        )}
      </section>

      {/* Bottom bar */}
      <footer className="border-t border-g-line px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:col-start-1 md:row-start-3 md:px-6 md:pb-6">
        {error && <p className="mb-2 text-sm text-g-red">{error}</p>}
        {shown ? (
          <button
            onClick={next}
            className="w-full rounded-full bg-linear-to-r from-g-violet to-g-pink py-3.5 text-[15px] font-bold text-white shadow-[0_8px_24px_-8px_#ec4899] transition active:scale-[0.98] anim-rise-in"
          >
            {isLast ? "See your score 🏁" : "Next round →"}
          </button>
        ) : stage === "guess" ? (
          <div className="flex gap-2">
            <HintButton hint={hints[clue.id]} disabled={busy} onTake={takeHint} />
            <button
              onClick={() => lockIn(timeUp)}
              disabled={(!pin && !timeUp) || busy}
              className="flex-1 rounded-full bg-linear-to-r from-g-violet to-g-pink py-3.5 text-[15px] font-bold text-white shadow-[0_8px_24px_-8px_#ec4899] transition active:scale-[0.98] disabled:from-g-raise disabled:to-g-raise disabled:text-g-muted disabled:shadow-none"
            >
              {pin ? "Lock in guess 📍" : timeUp ? "Time's up · continue →" : "Drop a pin first"}
            </button>
          </div>
        ) : (
          <div className="anim-shimmer w-full rounded-full bg-[linear-gradient(90deg,#2a2170,#8b5cf6,#2a2170)] py-3.5 text-center text-[15px] font-bold text-white">
            {stage === "suspense" ? "Measuring the distance…" : "Revealing…"}
          </div>
        )}
      </footer>

      {shown && reveal.points >= 800 && <Confetti key={reveal.round_id} />}
    </main>
  );
}

function SuspenseBanner() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-center">
      <div className="anim-pop flex items-center gap-3 rounded-full border border-g-line bg-g-bg/85 px-5 py-2.5 shadow-2xl backdrop-blur">
        <span className="relative flex h-3 w-3">
          <span className="anim-radar absolute inline-flex h-full w-full rounded-full bg-g-pink" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-g-pink" />
        </span>
        <span className="font-display text-lg font-bold">Locked in. Where was it…?</span>
      </div>
    </div>
  );
}

function RoundDots({
  clues,
  reveals,
  index,
  visible,
}: {
  clues: Clue[];
  reveals: Record<string, Reveal>;
  index: number;
  visible: (i: number) => boolean;
}) {
  return (
    <div className="flex gap-1.5">
      {clues.map((c, i) => {
        const r = visible(i) ? reveals[c.id] : undefined;
        const color = r
          ? r.points >= 900
            ? "bg-g-green"
            : r.points >= 600
              ? "bg-g-gold"
              : r.points >= 300
                ? "bg-orange-400"
                : "bg-g-red"
          : i === index
            ? "bg-g-text"
            : "bg-g-raise";
        return <span key={c.id} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${color}`} />;
      })}
    </div>
  );
}
