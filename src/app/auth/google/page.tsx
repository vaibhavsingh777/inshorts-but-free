"use client";

import { useEffect } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { safePath, takePending } from "@/lib/google";

// Google → here with #id_token=…&state=… in the URL hash.
// Give the token to Supabase, then go back to where the player came from.
export default function GoogleReturn() {
  useEffect(() => {
    finish().then((to) => window.location.replace(to));
  }, []);

  return (
    <main className="flex min-h-dvh items-center justify-center text-sm opacity-70">Signing you in…</main>
  );
}

async function finish(): Promise<string> {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const pending = takePending(hash.get("state"));
  const next = safePath(pending?.next, "/");
  const brief = next.startsWith("/brief");
  const fail = (login: "failed" | "exists") =>
    brief ? "/login?error=auth" : `${next}${next.includes("?") ? "&" : "?"}login=${login}`;

  const token = hash.get("id_token");
  if (!pending || !token) return fail("failed");

  const supabase = getSupabaseBrowser();
  const credentials = { provider: "google" as const, token, nonce: pending.nonce };

  if (pending.mode === "link") {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.is_anonymous) {
      // Attach Google to the anonymous player, keeping all their progress.
      const { error } = await supabase.auth.linkIdentity(credentials);
      if (!error) return next;
      return fail(error.code === "identity_already_exists" ? "exists" : "failed");
    }
  }

  const { error } = await supabase.auth.signInWithIdToken(credentials);
  return error ? fail("failed") : next;
}
