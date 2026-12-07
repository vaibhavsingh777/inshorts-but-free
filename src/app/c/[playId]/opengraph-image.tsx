import { ImageResponse } from "next/og";
import { game } from "@/config/site";
import { getChallenge } from "@/lib/game/data";
import { puzzleNumber } from "@/lib/game/day";
import { OG_SIZE, OgCard } from "@/lib/game/og";
import { formatScore } from "@/lib/game/share";

export const alt = `A friend's ${game.name} score. Can you beat it?`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ playId: string }> }) {
  const { playId } = await params;
  const challenge = await getChallenge(playId);

  const title = challenge
    ? `${challenge.nickname ?? "Your friend"} scored ${formatScore(challenge.total_score)}. Can you beat it?`
    : game.tagline;

  return new ImageResponse(
    (
      <OgCard
        eyebrow={challenge ? `#${puzzleNumber(challenge.play_date)}` : "Daily puzzle"}
        title={title}
        points={challenge ? challenge.rounds.map((r) => r.points) : [1000, 750, 950, 400, 100]}
        footer={game.tagline}
      />
    ),
    size,
  );
}
