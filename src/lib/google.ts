// Google sign-in without Supabase's OAuth redirect. That redirect brings the
// browser back to <ref>.supabase.co, which some Indian ISPs block. Instead we
// ask Google for an ID token directly (OpenID Connect implicit flow), land on
// /auth/google on our own domain, and hand the token to Supabase via /sb.

export type GoogleMode = "link" | "switch" | "signin";

const KEY = "google-sign-in";

type Pending = { state: string; nonce: string; mode: GoogleMode; next: string };

function random() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(text: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Sends the whole page to Google; it comes back to /auth/google. */
export async function startGoogleSignIn(mode: GoogleMode, next: string) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set");

  const pending: Pending = { state: random(), nonce: random(), mode, next };
  sessionStorage.setItem(KEY, JSON.stringify(pending));

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${window.location.origin}/auth/google`,
    response_type: "id_token",
    scope: "openid email profile",
    // Google embeds the hash; Supabase gets the raw value and checks it matches.
    nonce: await sha256Hex(pending.nonce),
    state: pending.state,
    prompt: "select_account",
  }).toString();
  window.location.assign(url.toString());
}

/** Reads (and forgets) what startGoogleSignIn saved, if the state matches. */
export function takePending(state: string | null): Pending | null {
  const raw = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  if (!raw || !state) return null;
  try {
    const pending = JSON.parse(raw) as Pending;
    return pending.state === state ? pending : null;
  } catch {
    return null;
  }
}

/** Only same-site paths, never "//evil.com" or full URLs. */
export function safePath(value: string | null | undefined, fallback: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
