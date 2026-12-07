import { ImageResponse } from "next/og";
import { game } from "@/config/site";
import { OG_SIZE, OgCard } from "@/lib/game/og";

export const alt = `${game.name}: ${game.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="Daily puzzle"
        title={game.tagline}
        points={[1000, 750, 950, 400, 100]}
        footer="5 news stories · drop a pin · 2 minutes · free"
      />
    ),
    size,
  );
}
