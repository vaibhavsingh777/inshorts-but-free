import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | undefined;

/** The cookie the server-side clients read (Supabase's default name for this project). */
export function authCookieName() {
  const ref = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0];
  return `sb-${ref}-auth-token`;
}

// Several Indian ISPs block *.supabase.co, so the browser never calls it
// directly: requests go to /sb/... on our own domain and next.config.ts
// forwards them to Supabase. Server code still talks to Supabase directly.
export function getSupabaseBrowser() {
  client ??= createBrowserClient(
    `${window.location.origin}/sb`,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    // The proxied URL would change the default cookie name; keep the server's.
    { cookieOptions: { name: authCookieName() } },
  );
  return client;
}
