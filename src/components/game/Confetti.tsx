"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const COLORS = ["#f20056", "#ffbad2", "#a3ae7e", "#5c604d", "#c8cfb4", "#c2003f"];

type Piece = { left: number; dx: number; spin: number; delay: number; dur: number; color: string; w: number; h: number };

// A short burst of falling paper for great guesses. No library needed.
const noop = () => () => {};

export function Confetti({ count = 70 }: { count?: number }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [done, setDone] = useState(false);
  const [pieces] = useState<Piece[]>(() =>
    Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        dx: (Math.random() - 0.5) * 30,
        spin: (Math.random() - 0.5) * 1080,
        delay: Math.random() * 0.25,
        dur: 1.6 + Math.random() * 1.2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
      })),
  );

  useEffect(() => {
    const id = setTimeout(() => setDone(true), 3200);
    return () => clearTimeout(id);
  }, []);

  if (!mounted || done) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-[2px]"
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.h,
              background: p.color,
              "--dx": `${p.dx}vw`,
              "--spin": `${p.spin}deg`,
              animation: `confetti-fall ${p.dur}s cubic-bezier(0.2, 0.6, 0.4, 1) ${p.delay}s both`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
