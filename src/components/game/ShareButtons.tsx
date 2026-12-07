"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { buildShareText } from "@/lib/game/share";

// Every share is a challenge: the link opens the same puzzle for friends
// and shows them your score to beat.
export function ShareButtons({
  playId,
  number,
  total,
  max,
  points,
  closestKm,
  streak,
  initialNickname,
}: {
  playId: string;
  number: number;
  total: number;
  max: number;
  points: number[];
  closestKm: number | null;
  streak: number;
  initialNickname: string | null;
}) {
  const [nickname, setNickname] = useState(initialNickname ?? "");
  const [savedNickname, setSavedNickname] = useState(initialNickname ?? "");
  const [copied, setCopied] = useState(false);

  async function share(kind: "share" | "copy") {
    const supabase = getSupabaseBrowser();
    const name = nickname.trim();
    // Don't await network calls before navigator.share / clipboard: browsers
    // (Safari especially) only allow them right after the tap.
    if (name && name !== savedNickname) {
      void supabase.rpc("set_nickname", { p_nickname: name });
      setSavedNickname(name);
    }
    const text = buildShareText({
      number,
      total,
      max,
      points,
      closestKm,
      streak,
      url: `${window.location.origin}/c/${playId}`,
    });

    const useSheet = kind === "share" && typeof navigator.share === "function";
    void supabase.rpc("log_event", { p_kind: useSheet ? "share" : "copy", p_play_id: playId });

    if (useSheet) {
      try {
        await navigator.share({ text });
      } catch {
        /* closed the share sheet */
      }
      return;
    }
    await copyText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="mt-8">
      <label htmlFor="nickname" className="text-sm text-g-muted">
        Your name (friends see this when you challenge them)
      </label>
      <input
        id="nickname"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        maxLength={24}
        placeholder="e.g. Vaibhav"
        autoComplete="given-name"
        className="mt-2 w-full rounded-xl border border-g-line bg-g-panel px-4 py-3 text-[15px] text-g-text outline-none placeholder:text-g-muted/60 focus:border-g-violet"
      />
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => share("share")}
          className="flex-1 rounded-full bg-linear-to-r from-g-violet to-g-pink py-3.5 text-[15px] font-bold text-white shadow-[0_8px_24px_-8px_#ec4899] transition active:scale-[0.98]"
        >
          ⚔️ Challenge friends
        </button>
        <button
          onClick={() => share("copy")}
          className="rounded-full border border-g-line bg-g-panel px-5 py-3.5 text-[15px] font-medium transition hover:bg-g-raise"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}

// navigator.clipboard only exists on https (and localhost); fall back for plain http.
async function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}
