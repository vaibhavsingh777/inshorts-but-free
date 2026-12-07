"use client";

import { useEffect, useState } from "react";
import { colorFor, formatKm } from "@/lib/game/share";
import type { Reveal } from "@/lib/game/types";

function verdict(points: number, timedOut: boolean) {
  if (timedOut) return "⏰ Time's up!";
  if (points >= 950) return "🎯 Bullseye!";
  if (points >= 800) return "🔥 Superb!";
  if (points >= 500) return "👏 Close!";
  if (points >= 200) return "🙂 Not bad";
  return "🌍 Way off";
}

/** Counts from 0 to `to` with an ease-out, starting after `delay` ms. */
function useCountUp(to: number, duration = 900, delay = 0) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, duration, delay]);
  return value;
}

export function RevealCard({ reveal }: { reveal: Reveal }) {
  const { card } = reveal;
  const timedOut = reveal.guess === null;
  const km = useCountUp(reveal.distance_km ?? 0, 900);
  const points = useCountUp(reveal.points, 900, 500);

  return (
    <div className="mt-3">
      <p className="anim-pop font-display text-2xl font-extrabold" style={{ color: colorFor(reveal.points) }}>
        {verdict(reveal.points, timedOut)}
      </p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="font-display text-4xl font-bold tabular-nums tracking-tight">
          {timedOut ? "No pin" : formatKm(km)}
          {!timedOut && <span className="ml-1.5 text-lg font-medium text-g-muted">away</span>}
        </p>
        <p
          className="rounded-xl px-3 py-1 font-mono text-2xl font-extrabold tabular-nums"
          style={{ color: colorFor(reveal.points), background: `${colorFor(reveal.points)}22` }}
        >
          +{points}
        </p>
      </div>
      <p className="mt-1 text-sm text-g-muted">
        It was <b className="text-g-text">{reveal.answer.place_name}</b>, {reveal.answer.country}
        {reveal.hints_used > 0 && ` · ${reveal.hints_used} hint${reveal.hints_used > 1 ? "s" : ""} used`}
      </p>

      <article className="anim-rise-in mt-4 rounded-2xl border border-g-line bg-g-panel p-4" style={{ animationDelay: "0.35s" }}>
        <p className="font-mono text-[10px] uppercase tracking-widest text-g-accent-ink">The story</p>
        <h2 className="mt-1 text-balance font-display text-lg font-bold leading-snug">{card.headline}</h2>
        <p className="mt-2 text-pretty text-[15px] leading-relaxed text-g-text/90">{card.body}</p>
        {card.source_url && (
          <a
            href={card.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-medium text-g-deep underline-offset-4 hover:underline"
          >
            Read at {card.source_name ?? "source"} ↗
          </a>
        )}
      </article>
    </div>
  );
}
