import "server-only";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getSupabasePublic } from "@/lib/supabase/public";
import { UUID_RE } from "./day";
import type { Account, Challenge, Clue, LeaderRow, MyPlay, Stats, Streak } from "./types";

type Server = Awaited<ReturnType<typeof getSupabaseServer>>;

export async function getClues(supabase: Server, date: string) {
  const { data, error } = await supabase.rpc("get_puzzle", { p_date: date });
  if (error) throw new Error(`get_puzzle failed: ${error.message}`);
  return (data ?? []) as Clue[];
}

/** The player's attempt, streak, nickname and account. Empty for new visitors. */
export async function getPlayerState(supabase: Server, date: string) {
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { play: null, streak: null, nickname: null, account: null as Account };

  const [play, streak, nickname] = await Promise.all([
    supabase.rpc("get_my_play", { p_date: date }),
    supabase.rpc("my_streak"),
    supabase.rpc("get_nickname"),
  ]);
  const name = (nickname.data ?? null) as string | null;
  const meta = auth.claims.user_metadata as { full_name?: string } | undefined;
  const account: Account = {
    anonymous: Boolean(auth.claims.is_anonymous),
    name: meta?.full_name?.split(" ")[0] ?? name,
  };
  return {
    play: (play.data ?? null) as MyPlay | null,
    streak: (streak.data ?? null) as Streak | null,
    nickname: name,
    account,
  };
}

/** Dashboard numbers, or null for new visitors (or if my_stats() isn't installed yet). */
export async function getStats(supabase: Server) {
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return null;
  const { data, error } = await supabase.rpc("my_stats");
  return error ? null : ((data ?? null) as Stats | null);
}

/** Today's top 10, or [] (also if today_leaderboard() isn't installed yet). */
export async function getLeaderboard(supabase: Server) {
  const { data, error } = await supabase.rpc("today_leaderboard");
  return error ? [] : ((data ?? []) as LeaderRow[]);
}

/** A friend's play from a challenge link. Pass the server client to get is_mine. */
export async function getChallenge(playId: string, supabase?: Server) {
  if (!UUID_RE.test(playId)) return null;
  const client = supabase ?? getSupabasePublic();
  const { data } = await client.rpc("get_challenge", { p_play_id: playId });
  return (data ?? null) as Challenge | null;
}
