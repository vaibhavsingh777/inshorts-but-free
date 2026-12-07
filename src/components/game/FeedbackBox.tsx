"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

// Same public.feedback table as the brief. Players reach the result screen
// already signed in (anonymously or with Google), so the insert policy passes.
export function FeedbackBox() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    setStatus("sending");
    const { error } = await getSupabaseBrowser()
      .from("feedback")
      .insert({ message: `[game] ${text}`.slice(0, 1000) });
    setStatus(error ? "error" : "sent");
    if (!error) setMessage("");
  }

  return (
    <form onSubmit={send} className="mt-8 rounded-2xl border border-g-line bg-g-panel p-4">
      <label htmlFor="game-feedback" className="text-sm font-semibold">
        Early tester? Tell me one thing to change.
      </label>
      {status === "sent" ? (
        <p className="mt-2 text-sm text-g-muted">Thank you. I read every message.</p>
      ) : (
        <>
          <textarea
            id="game-feedback"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={950}
            rows={3}
            placeholder="Round 4 was way too hard…"
            className="mt-3 w-full resize-none rounded-xl border border-g-line bg-g-bg px-4 py-3 text-[15px] outline-none placeholder:text-g-muted/70 focus:border-g-gold/60"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-red-400">{status === "error" ? "Couldn't send. Try again?" : ""}</span>
            <button
              type="submit"
              disabled={!message.trim() || status === "sending"}
              className="rounded-full bg-g-gold px-4 py-2 text-sm font-bold text-g-bg transition hover:brightness-110 disabled:opacity-40"
            >
              {status === "sending" ? "Sending…" : "Send"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
