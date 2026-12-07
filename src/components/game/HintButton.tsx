import type { Hint } from "@/lib/game/types";

// Hint 1 shows the continent (round worth up to 80%), hint 2 the country (50%).
export function HintButton({
  hint,
  disabled,
  onTake,
}: {
  hint: Hint | undefined;
  disabled: boolean;
  onTake: () => void;
}) {
  const level = hint?.level ?? 0;
  if (level >= 2) return null;
  return (
    <button
      onClick={onTake}
      disabled={disabled}
      className="shrink-0 rounded-full border border-g-line bg-g-panel px-4 py-3.5 text-sm font-medium text-g-text transition hover:bg-g-raise disabled:opacity-40"
      title={
        level === 0
          ? "Show the continent. This round is then worth up to 80%."
          : "Show the country. This round is then worth up to 50%."
      }
    >
      {level === 0 ? "💡 Hint −20%" : "🚩 Country −50%"}
    </button>
  );
}
