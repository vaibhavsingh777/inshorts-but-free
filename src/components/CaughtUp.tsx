"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { getSupabaseBrowser } from "@/lib/supabase/client";

export function CaughtUp({ total, firstName }: { total: number; firstName: string }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [shareLabel, setShareLabel] = useState("Share with a friend");

  async function sendFeedback(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    setStatus("sending");
    const { error } = await getSupabaseBrowser()
      .from("feedback")
      .insert({ message: text.slice(0, 1000) });
    setStatus(error ? "error" : "sent");
    if (!error) setMessage("");
  }

  async function share() {
    const url = window.location.origin;
    const text = `${site.name}: the day's news in ~6 minutes. No ads.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: site.name, text, url });
      } catch {
        /* user cancelled */
      }
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    setShareLabel("Link copied");
    setTimeout(() => setShareLabel("Share with a friend"), 2000);
  }

  return (
    <div className="w-full max-w-[580px] md:rounded-2xl md:border md:border-line md:bg-card md:p-10">
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
        {total} of {total} read
      </p>
      <h2 className="mt-3 font-serif text-4xl leading-tight tracking-tight">
        You&apos;re all caught up{firstName ? `, ${firstName}` : ""}.
      </h2>
      <p className="mt-3 text-muted">That&apos;s today. See you tomorrow morning.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={share}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition active:scale-[0.98]"
        >
          {shareLabel}
        </button>
        {site.whatsappChannelUrl && (
          <a
            href={site.whatsappChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium transition hover:border-ink/40"
          >
            Follow on WhatsApp
          </a>
        )}
      </div>

      <form onSubmit={sendFeedback} className="mt-8 border-t border-line pt-6">
        <label htmlFor="feedback" className="text-sm">
          Building this in public. Tell me one thing to improve.
        </label>
        {status === "sent" ? (
          <p className="mt-3 text-sm text-muted">Thank you. I read every message.</p>
        ) : (
          <>
            <textarea
              id="feedback"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Less politics, more tech…"
              className="mt-3 w-full resize-none rounded-xl border border-line bg-paper px-4 py-3 text-[15px] outline-none placeholder:text-muted/70 focus:border-ink/40"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-red-600 dark:text-red-400">
                {status === "error" ? "Couldn't send. Try again?" : ""}
              </span>
              <button
                type="submit"
                disabled={!message.trim() || status === "sending"}
                className="rounded-full border border-line px-4 py-2 text-sm transition hover:border-ink/40 disabled:opacity-40"
              >
                {status === "sending" ? "Sending…" : "Send"}
              </button>
            </div>
          </>
        )}
      </form>

      <form action="/auth/signout" method="post" className="mt-6">
        <button type="submit" className="text-xs text-muted underline-offset-4 hover:underline">
          Sign out
        </button>
      </form>
    </div>
  );
}
