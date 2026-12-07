import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

// Google → Supabase → here. Swap the one-time code for a session cookie,
// then go back to where the player came from (?next=/path).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safePath(searchParams.get("next")) ?? "/brief";
  const back = (login?: "exists" | "failed") =>
    NextResponse.redirect(`${origin}${next}${login ? `${next.includes("?") ? "&" : "?"}login=${login}` : ""}`);

  // e.g. linking a Google account that already belongs to another player.
  const errorCode = searchParams.get("error_code");
  if (errorCode) return back(errorCode === "identity_already_exists" ? "exists" : "failed");

  const code = searchParams.get("code");
  if (code) {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return back();
  }

  // Signing in from the brief's login page keeps its old error display.
  if (next.startsWith("/brief")) return NextResponse.redirect(`${origin}/login?error=auth`);
  return back("failed");
}

/** Only same-site paths, never "//evil.com" or full URLs. */
function safePath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}
