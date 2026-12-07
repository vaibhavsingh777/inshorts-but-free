// Career ladder for the dashboard: every point ever scored counts.
export const LEVELS = [
  { min: 0, title: "Cub Reporter" },
  { min: 5_000, title: "Stringer" },
  { min: 15_000, title: "Correspondent" },
  { min: 35_000, title: "Foreign Correspondent" },
  { min: 75_000, title: "Bureau Chief" },
  { min: 150_000, title: "Editor-in-Chief" },
] as const;

export function levelFor(points: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && points >= LEVELS[i + 1].min) i++;
  const current = LEVELS[i];
  const next = LEVELS[i + 1] ?? null;
  const progress = next ? (points - current.min) / (next.min - current.min) : 1;
  return {
    level: i + 1,
    title: current.title,
    next,
    progress: Math.min(1, Math.max(0, progress)),
    toNext: next ? next.min - points : 0,
  };
}

export type Badge = { icon: string; name: string; goal: string; earned: boolean };

export function badgesFor(s: {
  played: number;
  bestScore: number;
  perfectRounds: number;
  roundsPlayed: number;
  bestStreak: number;
}): Badge[] {
  return [
    { icon: "📍", name: "First pin", goal: "Finish your first puzzle", earned: s.played >= 1 },
    { icon: "🎯", name: "Bullseye", goal: "Land a pin within 25 km", earned: s.perfectRounds >= 1 },
    { icon: "🔥", name: "On fire", goal: "Play 3 days in a row", earned: s.bestStreak >= 3 },
    { icon: "🏆", name: "4K club", goal: "Score 4,000+ in a day", earned: s.bestScore >= 4000 },
    { icon: "🌍", name: "Globetrotter", goal: "Play 25 rounds", earned: s.roundsPlayed >= 25 },
    { icon: "🗓️", name: "Week warrior", goal: "Play 7 days in a row", earned: s.bestStreak >= 7 },
  ];
}
