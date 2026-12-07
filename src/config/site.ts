// Everything brand-related lives here. Renaming the game = editing this file.
// The daily news-map game.
export const game = {
  // Placeholder name: pick the real one (and check it isn't taken) before launch.
  name: "newspin",
  tagline: "Guess where today's news happened.",
  description:
    "A daily puzzle: read 5 of today's news stories, drop a pin where each one happened, and see how close you got. Two minutes. Free.",
  // Puzzle #1. Every day after this counts up by one (shown in the share text).
  launchDate: "2026-12-08",
} as const;
