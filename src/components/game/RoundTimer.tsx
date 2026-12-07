"use client";

import { useEffect, useRef, useState } from "react";
import { ROUND_SECONDS } from "@/lib/game/types";

// Countdown pill with a draining ring. Turns red and pulses in the last 15 s.
// Calls onTimeUp once when it hits zero while running.
export function RoundTimer({
  deadline,
  running,
  onTimeUp,
}: {
  deadline: number;
  running: boolean;
  onTimeUp: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);
  const latest = useRef(onTimeUp);
  useEffect(() => {
    latest.current = onTimeUp;
  });

  useEffect(() => {
    fired.current = false;
  }, [deadline]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline && !fired.current) {
        fired.current = true;
        latest.current();
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [deadline, running]);

  const left = Math.max(0, Math.ceil((deadline - now) / 1000));
  const fraction = Math.min(1, left / ROUND_SECONDS);
  const urgent = left <= 15;
  const r = 9;
  const c = 2 * Math.PI * r;

  return (
    <span
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${
        urgent ? "bg-g-accent/20 text-g-accent-ink" : "bg-g-raise text-g-deep"
      } ${urgent && running ? "anim-timer-pulse" : ""}`}
      aria-label={`${left} seconds left`}
    >
      <svg width="22" height="22" viewBox="0 0 22 22" className="-rotate-90" aria-hidden="true">
        <circle cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
        <circle
          cx="11"
          cy="11"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - fraction)}
          style={{ transition: "stroke-dashoffset 0.25s linear" }}
        />
      </svg>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}
