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
        <p className="mt-3 rounded-2xl bg-g-deep px-4 py-3 text-sm font-medium text-g-bg shadow-lg">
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
          <span className="anim-pop rounded-full bg-g-deep/15 px-3 py-1 font-medium text-g-deep">
            🌍 {hint.continent}
          </span>
          {hint.country && (
            <span className="anim-pop rounded-full bg-g-blush/70 px-3 py-1 font-medium text-g-accent-ink">
              🚩 {hint.country}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
