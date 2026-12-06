"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { CaughtUp } from "./CaughtUp";

export type Story = {
  id: string;
  brief_date: string;
  position: number;
  headline: string;
  body: string;
  source_name: string | null;
  source_url: string | null;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function Feed({
  stories,
  dateLabel,
  firstName,
}: {
  stories: Story[];
  dateLabel: string;
  firstName: string;
}) {
  const scroller = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const sent = useRef({ furthest: 0, completed: false });
  const total = stories.length;
  const cards = total + 1; // + "all caught up"
  const onLastCard = index >= total;

  // Track which card is on screen.
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setIndex(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Record today's visit (and how far the reader got) for retention metrics.
  // Only sends when the reader gets further than before, or finishes.
  useEffect(() => {
    const reached = Math.min(index + 1, total);
    const completed = index >= total;
    const s = sent.current;
    if (reached <= s.furthest && (!completed || s.completed)) return;
    s.furthest = Math.max(s.furthest, reached);
    s.completed ||= completed;
    getSupabaseBrowser()
      .rpc("record_visit", { p_furthest: s.furthest, p_completed: s.completed })
      .then(() => {});
  }, [index, total]);

  const goTo = useCallback(
    (i: number) => {
      const target = Math.max(0, Math.min(cards - 1, i));
      scroller.current
        ?.querySelector(`[data-index="${target}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [cards],
  );

  // Laptop: J/K and arrow keys.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === "TEXTAREA" || t.tagName === "INPUT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowDown", "j", "J", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        goTo(index + 1);
      } else if (["ArrowUp", "k", "K", "PageUp"].includes(e.key)) {
        e.preventDefault();
        goTo(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, goTo]);

  return (
    <>
      {/* Progress bar */}
      <div className="fixed inset-x-0 top-0 z-20 h-[2px] bg-line">
        <div
          className="h-full bg-ink transition-[width] duration-300 ease-out"
          style={{ width: `${((index + 1) / cards) * 100}%` }}
        />
      </div>

      {/* Header */}
      <header className="fixed inset-x-0 top-[2px] z-10 flex items-center justify-between bg-paper/85 px-5 py-3 backdrop-blur-sm md:bg-transparent md:px-8 md:py-5 md:backdrop-blur-none">
        <span className="font-serif text-xl tracking-tight">{site.name}</span>
        <span className="font-mono text-xs tabular-nums text-muted">
          {dateLabel} · {onLastCard ? "done" : `${pad(index + 1)} / ${pad(total)}`}
        </span>
      </header>

      <main
        ref={scroller}
        className="no-scrollbar h-dvh snap-y snap-mandatory overflow-y-scroll overscroll-none"
      >
        {stories.map((s, i) => (
          <section
            key={s.id}
            data-index={i}
            className="flex h-dvh snap-start snap-always flex-col items-center justify-center px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16 md:px-6 md:pt-20"
          >
            <article className="flex w-full max-w-[580px] flex-col md:rounded-2xl md:border md:border-line md:bg-card md:p-10 md:shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                {pad(i + 1)} / {pad(total)}
                {s.source_name ? ` · ${s.source_name}` : ""}
              </p>
              <h2 className="mt-3 text-balance font-serif text-[1.75rem] leading-[1.15] tracking-tight md:text-[2.1rem]">
                {s.headline}
              </h2>
              <p className="mt-5 text-pretty text-[16.5px] leading-[1.65] md:text-[17px]">
                {s.body}
              </p>
              {s.source_url && (
                <a
                  href={s.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 self-start border-b border-line pb-0.5 text-sm text-muted transition hover:border-ink hover:text-ink"
                >
                  Read at {s.source_name ?? "source"} ↗
                </a>
              )}
            </article>
          </section>
        ))}

        <section
          data-index={total}
          className="flex h-dvh snap-start snap-always flex-col items-center justify-center px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16 md:px-6 md:pt-20"
        >
          <CaughtUp total={total} firstName={firstName} />
        </section>
      </main>

      {/* Laptop keyboard hint */}
      <p className="pointer-events-none fixed bottom-5 right-8 hidden font-mono text-[11px] text-muted/70 md:block">
        J / K or ↑ ↓ to move
      </p>
    </>
  );
}
