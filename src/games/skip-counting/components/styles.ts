/** Visual styling (kept out of the game logic). */
import type { Outcome } from "../logic/types";

/** Colours for the count-by tiles, used in turn. */
export const COUNT_BY_COLORS = ["bg-sky-400", "bg-rose-400", "bg-amber-400", "bg-emerald-400", "bg-violet-400"];

export const OUTCOME_STYLES: Record<Outcome, { cell: string; label: string }> = {
  "first-try": { cell: "border-emerald-400 bg-emerald-50 text-emerald-600", label: "First try" },
  "second-try": { cell: "border-sky-400 bg-sky-50 text-sky-600", label: "Second try" },
  revealed: { cell: "border-amber-400 bg-amber-50 text-amber-600", label: "Shown" },
};

/** "2s", for "count by 2s". */
export function plural(countBy: number): string {
  return `${countBy}s`;
}
