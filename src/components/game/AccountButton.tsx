"use client";

import { useState, useSyncExternalStore } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import type { Account } from "@/lib/game/types";

// "Save progress": attach Google to the anonymous player, keeping the same
// account (and so every score, streak and challenge). If that Google account
// already has its own progress, offer to switch to it instead.

export async function signInWithGoogle(mode: "link" | "switch") {
  const supabase = getSupabaseBrowser();
  const next = window.location.pathname;
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  if (mode === "link") {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.is_anonymous) {
      const { error } = await supabase.auth.linkIdentity({
        provider: "google",
        options: { redirectTo },
      });
      if (!error) return; // on its way to Google
    }
  }
  await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
}

// The OAuth callback reports problems as ?login=exists|failed (or in the hash).
function loginProblem(): "exists" | "failed" | null {
  const url = new URL(window.location.href);
  const fromHash = new URLSearchParams(url.hash.slice(1)).get("error_code");
  const login =
    url.searchParams.get("login") ??
    (fromHash ? (fromHash === "identity_already_exists" ? "exists" : "failed") : null);
  return login === "exists" || login === "failed" ? login : null;
}
const noSubscribe = () => () => {};

export function AccountButton({ account, compact = false }: { account: Account; compact?: boolean }) {
  const fromUrl = useSyncExternalStore(noSubscribe, loginProblem, () => null);
  const [dismissed, setDismissed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const notice = failed ? "failed" : dismissed ? null : fromUrl;

  function dismiss() {
    setDismissed(true);
    setFailed(false);
    const url = new URL(window.location.href);
    url.searchParams.delete("login");
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  async function go(mode: "link" | "switch") {
    setBusy(true);
    try {
      await signInWithGoogle(mode);
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  const signedIn = account && !account.anonymous;

  return (
    <div className="relative">
      {signedIn ? (
        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          className="flex h-9 items-center gap-2 rounded-full border border-g-line bg-g-panel pl-1 pr-3 text-sm transition hover:bg-g-raise"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-g-violet to-g-pink text-xs font-bold">
            {(account.name ?? "?").slice(0, 1).toUpperCase()}
          </span>
          {!compact && <span className="max-w-24 truncate">{account.name ?? "You"}</span>}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => go("link")}
          disabled={busy}
          className="flex h-9 items-center gap-2 rounded-full bg-g-gold px-3.5 text-sm font-semibold text-g-bg transition hover:brightness-110 disabled:opacity-60"
        >
          <GoogleIcon />
          {busy ? "Opening…" : compact ? "Save" : "Save progress"}
        </button>
      )}

      {menu && signedIn && (
        <div className="absolute right-0 top-11 z-30 w-48 rounded-2xl border border-g-line bg-g-panel p-2 shadow-xl">
          <p className="px-3 py-2 text-xs text-g-muted">Progress saved to your Google account.</p>
          <form action={`/auth/signout?next=${encodeURIComponent("/")}`} method="post">
            <button className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-g-raise">Sign out</button>
          </form>
        </div>
      )}

      {notice && (
        <div className="fixed inset-x-4 top-4 z-40 mx-auto max-w-md rounded-2xl border border-g-line bg-g-panel p-4 text-sm text-g-text shadow-2xl anim-rise-in">
          {notice === "exists" ? (
            <>
              <p>
                That Google account already has its own progress. Sign in to it instead? This
                device&apos;s progress from today won&apos;t carry over.
              </p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => go("switch")} className="rounded-full bg-g-gold px-4 py-2 font-semibold text-g-bg">
                  Sign in
                </button>
                <button onClick={dismiss} className="rounded-full border border-g-line px-4 py-2">
                  Not now
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <p>Sign-in didn&apos;t complete. Please try again.</p>
              <button onClick={dismiss} aria-label="Dismiss" className="text-g-muted">
                ✕
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
