import { game } from "@/config/site";
import { Message } from "@/components/Screens";

export default function NotFound() {
  return (
    <Message
      game
      eyebrow={game.name}
      title="That link doesn't lead anywhere."
      body="The challenge may have been mistyped or removed."
      link={{ href: "/", label: "Play today's puzzle →" }}
    />
  );
}
