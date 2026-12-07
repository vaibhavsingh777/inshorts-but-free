"use client";

import { useEffect, useState } from "react";
import { msUntilNextPuzzle } from "@/lib/game/day";

// Client-only so the server-rendered HTML never disagrees with the clock.
export function Countdown() {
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
    <span className="font-mono font-bold tabular-nums text-g-deep">
      {pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}
    </span>
  );
}
