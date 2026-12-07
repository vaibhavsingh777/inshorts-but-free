import { Suspense } from "react";
import { io } from "next/cache";
import { game } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getClues, getPlayerState } from "@/lib/game/data";
import { istToday, puzzleNumber } from "@/lib/game/day";
import { Game } from "@/components/game/Game";
import { Message, Splash } from "@/components/Screens";

export default function PlayPage() {
  return (
    <Suspense fallback={<Splash label={game.name} game />}>
      <TodaysGame />
    </Suspense>
  );
}

async function TodaysGame() {
  const supabase = await getSupabaseServer();
  await io(); // "today" must be read per request, never baked in at build time
  const date = istToday();

  let clues;
  try {
    clues = await getClues(supabase, date);
  } catch {
    return (
      <Message
        game
        eyebrow={game.name}
        title="Couldn't load today's puzzle."
        body="Please refresh in a moment."
      />
    );
  }
  if (clues.length === 0) {
    return (
      <Message
        game
        eyebrow={game.name}
        title="Today's puzzle is almost ready."
        body="Check back in a little while."
      />
    );
  }

  const state = await getPlayerState(supabase, date);
  return (
    <Game
      date={date}
      number={puzzleNumber(date)}
      isToday
      clues={clues}
      initialPlay={state.play}
      initialStreak={state.streak}
      initialNickname={state.nickname}
      account={state.account}
      challenge={null}
    />
  );
}
