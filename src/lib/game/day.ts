import { game } from "@/config/site";

const DAY_MS = 86_400_000;

/** Today's date in India as YYYY-MM-DD (puzzles change at midnight IST). */
export function istToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Puzzle #1 is game.launchDate; each later day adds one. */
export function puzzleNumber(isoDate: string) {
  const days = Math.round(
    (Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${game.launchDate}T00:00:00Z`)) / DAY_MS,
  );
  return Math.max(1, days + 1);
}

export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Milliseconds until the next midnight in India. */
export function msUntilNextPuzzle(now = new Date()) {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const istNow = now.getTime() + IST_OFFSET_MS;
  const nextIstMidnight = (Math.floor(istNow / DAY_MS) + 1) * DAY_MS;
  return nextIstMidnight - istNow;
}

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
