// Shapes returned by the Supabase functions in supabase/schema.sql.

export type LngLat = [lng: number, lat: number];

/** A round as players see it before guessing: clues only, no answer. */
export type Clue = {
  id: string;
  play_date: string;
  position: number;
  snippet: string;
  clue: string | null;
};

export type Hint = {
  level: 1 | 2;
  continent: string;
  country: string | null;
};

/** Everything shown after a guess is locked in. */
export type Reveal = {
  round_id: string;
  position: number;
  /** null when the timer ran out before a pin was dropped */
  guess: { lat: number; lng: number } | null;
  answer: { lat: number; lng: number; place_name: string; country: string };
  distance_km: number | null;
  points: number;
  hints_used: number;
  card: {
    headline: string;
    body: string;
    source_name: string | null;
    source_url: string | null;
  };
};

export type PlayTotals = {
  total_score: number;
  rounds_done: number;
  completed: boolean;
};

/** submit_guess() returns the reveal plus the play's new totals. */
export type GuessResult = Reveal & { play: PlayTotals };

/** get_my_play(): your attempt at a puzzle, for resuming after a reload. */
export type MyPlay = PlayTotals & {
  id: string;
  reveals: Reveal[];
  hints: Record<string, Hint>;
};

/** get_challenge(): a friend's play, scores only. */
export type Challenge = {
  id: string;
  play_date: string;
  nickname: string | null;
  total_score: number;
  completed: boolean;
  is_mine: boolean;
  rounds: { position: number; points: number; distance_km: number | null }[];
};

export type Streak = { current: number; best: number };

/** my_stats(): the dashboard numbers. today_rank is null until today's puzzle is done. */
export type Stats = {
  played: number;
  best_score: number;
  avg_score: number;
  /** These four were added later: missing until schema.sql is re-run. */
  total_points?: number;
  rounds_played?: number;
  perfect_rounds?: number;
  closest_km?: number | null;
  recent: { play_date: string; total_score: number; completed: boolean }[];
  today_players: number;
  today_rank: number | null;
};

/** The signed-in account, if any (anonymous players have no name). */
export type Account = { anonymous: boolean; name: string | null } | null;

/** today_leaderboard(): the day's top 10. */
export type LeaderRow = { name: string; score: number; is_me: boolean };

export const MAX_POINTS_PER_ROUND = 1000;
export const ROUND_SECONDS = 120;
