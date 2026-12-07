import { game } from "@/config/site";

/** One square per round, by points. Never reveals where anything was. */
export function squareFor(points: number) {
  if (points >= 900) return "🟩";
  if (points >= 600) return "🟨";
  if (points >= 300) return "🟧";
  return "🟥";
}

/** Same thresholds as squareFor, as colours (for the OG image and UI). */
export function colorFor(points: number) {
  if (points >= 900) return "#22c55e";
  if (points >= 600) return "#eab308";
  if (points >= 300) return "#f97316";
  return "#ef4444";
}

export function formatKm(km: number | null) {
  if (km === null) return "no pin";
  if (km < 1) return "< 1 km";
  return `${km.toLocaleString("en-IN")} km`;
}

export function formatScore(n: number) {
  return n.toLocaleString("en-IN");
}

export function buildShareText({
  number,
  total,
  max,
  points,
  closestKm,
  streak,
  url,
}: {
  number: number;
  total: number;
  max: number;
  points: number[];
  closestKm: number | null;
  streak: number;
  url: string;
}) {
  const lines = [
    `${game.name} #${number} 🌍 ${formatScore(total)}/${formatScore(max)}`,
    points.map(squareFor).join(""),
  ];
  const extras = [
    closestKm !== null ? `📍 closest ${formatKm(closestKm)}` : null,
    streak > 1 ? `🔥 ${streak}-day streak` : null,
  ].filter(Boolean);
  if (extras.length) lines.push(extras.join(" · "));
  lines.push("", `Can you beat me? ${url}`);
  return lines.join("\n");
}
