import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { game } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getChallenge, getClues, getPlayerState } from "@/lib/game/data";
import { istToday, puzzleNumber } from "@/lib/game/day";
import { formatScore } from "@/lib/game/share";
import { Game } from "@/components/game/Game";
import { Splash } from "@/components/Screens";

// A challenge link: /c/<friend's play id>. Opens the same puzzle and shows
// the friend's score to beat; afterwards, a round-by-round comparison.

export async function generateMetadata({
  params,
}: PageProps<"/c/[playId]">): Promise<Metadata> {
  const { playId } = await params;
  const challenge = await getChallenge(playId);
  if (!challenge) return { title: game.name };
  const title = `${challenge.nickname ?? "A friend"} scored ${formatScore(challenge.total_score)} on ${game.name} #${puzzleNumber(challenge.play_date)}. Can you beat it?`;
  return {
    title,
    description: game.description,
    openGraph: { title, description: game.tagline, type: "website" },
  };
}

export default function ChallengePage({ params }: PageProps<"/c/[playId]">) {
  return (
    <Suspense fallback={<Splash label={game.name} game />}>
      <ChallengeGame params={params} />
    </Suspense>
  );
}

async function ChallengeGame({ params }: { params: Promise<{ playId: string }> }) {
  const { playId } = await params;
  const supabase = await getSupabaseServer();
  const challenge = await getChallenge(playId, supabase);
  if (!challenge) notFound();

  const date = challenge.play_date;
  const clues = await getClues(supabase, date).catch(() => []);
  if (clues.length === 0) notFound();

  const state = await getPlayerState(supabase, date);
  await io(); // read "today" per request
  return (
    <Game
      date={date}
      number={puzzleNumber(date)}
      isToday={date === istToday()}
      clues={clues}
      initialPlay={state.play}
      initialStreak={state.streak}
      initialNickname={state.nickname}
      account={state.account}
      challenge={challenge}
    />
  );
}
