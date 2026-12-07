import { formatKm, formatScore } from "@/lib/game/share";
import type { Challenge, Reveal } from "@/lib/game/types";

export function CompareView({ mine, theirs }: { mine: Reveal[]; theirs: Challenge }) {
  const them = theirs.nickname ?? "Your friend";
  const myTotal = mine.reduce((s, r) => s + r.points, 0);
  const diff = myTotal - theirs.total_score;
  const byPosition = new Map(theirs.rounds.map((r) => [r.position, r]));

  return (
    <section className="anim-rise-in mt-8 rounded-3xl border border-g-line bg-g-panel p-5">
      <p className="text-center font-display text-2xl font-extrabold leading-tight">
        {diff > 0 ? (
          <span className="text-g-good">🏆 You beat {them} by {formatScore(diff)}!</span>
        ) : diff < 0 ? (
          <span className="text-g-accent-ink">
            {them} wins by {formatScore(-diff)}. Rematch tomorrow?
          </span>
        ) : (
          <span className="text-g-accent-ink">🤝 A perfect tie with {them}.</span>
        )}
      </p>
      <table className="mt-4 w-full text-sm tabular-nums">
        <thead>
          <tr className="font-mono text-[11px] uppercase tracking-widest text-g-muted">
            <th className="pb-2 text-left font-normal">Round</th>
            <th className="pb-2 text-right font-normal">You</th>
            <th className="pb-2 text-right font-normal">{them}</th>
          </tr>
        </thead>
        <tbody>
          {mine.map((r) => {
            const t = byPosition.get(r.position);
            const won = t ? r.points > t.points : true;
            const lost = t ? r.points < t.points : false;
            return (
              <tr key={r.round_id} className="border-t border-g-line">
                <td className="py-2">{r.position}</td>
                <td className={`py-2 text-right ${won ? "font-bold text-g-good" : ""}`}>
                  {r.points} <span className="text-xs text-g-muted">({formatKm(r.distance_km)})</span>
                </td>
                <td className={`py-2 text-right ${lost ? "font-bold text-g-good" : ""}`}>
                  {t ? (
                    <>
                      {t.points} <span className="text-xs text-g-muted">({formatKm(t.distance_km)})</span>
                    </>
                  ) : (
                    "–"
                  )}
                </td>
              </tr>
            );
          })}
          <tr className="border-t border-g-line font-bold">
            <td className="py-2">Total</td>
            <td className="py-2 text-right">{formatScore(myTotal)}</td>
            <td className="py-2 text-right">{formatScore(theirs.total_score)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
