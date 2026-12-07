// Everything brand-related lives here. Renaming the product = editing this file.
export const site = {
  name: "brief",
  tagline: "The day's news. No ads. Then you're done.",
  description:
    "A short, finite, ad-free brief of the day's Indian and world news. Around 100 words per story. Takes about 6 minutes.",
  // Optional: paste your WhatsApp Channel link to show a "Follow on WhatsApp" link.
  whatsappChannelUrl: "",
} as const;

// The daily news-map game (the home page).
export const game = {
  // Placeholder name: pick the real one (and check it isn't taken) before launch.
  name: "newspin",
  tagline: "Guess where today's news happened.",
  description:
    "A daily puzzle: read 5 of today's news stories, drop a pin where each one happened, and see how close you got. Two minutes. Free.",
  // Puzzle #1. Every day after this counts up by one (shown in the share text).
  launchDate: "2026-12-08",
} as const;
