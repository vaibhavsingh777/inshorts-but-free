import { formatScore } from "@/lib/game/share";
import type { Challenge, Clue, Hint } from "@/lib/game/types";

export function ClueCard({
  clue,
  hint,
  firstVisit,
  rounds,
  challenge,
}: {
  clue: Clue;
  hint: Hint | undefined;
  firstVisit: boolean;
  rounds: number;
  challenge: Challenge | null;
}) {
  return (
    <div className="anim-rise-in" key={clue.id}>
      {challenge && clue.position === 1 && (
        <p className="mt-3 rounded-2xl bg-linear-to-r from-g-violet to-g-pink px-4 py-3 text-sm font-medium text-white shadow-lg">
          ⚔️ <b>{challenge.nickname ?? "Your friend"}</b> scored{" "}
          <b>{formatScore(challenge.total_score)}</b>. Can you beat it?
        </p>
      )}
      {firstVisit && !challenge && (
        <p className="mt-3 text-sm text-g-muted">
          Read the news. Drop a pin where it happened. {rounds} rounds, 2 minutes each, easiest first.
        </p>
      )}
      <p className="mt-3 text-pretty font-display text-[1.3rem] font-semibold leading-snug md:text-[1.5rem]">
        {clue.snippet}
      </p>
      {clue.clue && <p className="mt-2 text-sm text-g-muted">💡 {clue.clue}</p>}
      {hint && (
        <p className="mt-3 flex flex-wrap gap-1.5 text-sm">
          <span className="anim-pop rounded-full bg-g-sky/15 px-3 py-1 font-medium text-g-sky">
            🌍 {hint.continent}
          </span>
          {hint.country && (
            <span className="anim-pop rounded-full bg-g-gold/15 px-3 py-1 font-medium text-g-gold">
              🚩 {hint.country}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
