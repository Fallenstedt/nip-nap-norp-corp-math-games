import type { LevelId } from "@/components/game/levels";
import { randomInt, uniqueItems, type Random } from "@/lib/random";
import { LEVELS, QUESTIONS_PER_ROUND } from "./config";

export type Parity = "odd" | "even";

export function parityOf(n: number): Parity {
  return n % 2 === 0 ? "even" : "odd";
}

/** A round of numbers to sort, with no repeats when the level allows. */
export function generateRound(level: LevelId, count = QUESTIONS_PER_ROUND, random: Random = Math.random): number[] {
  const { min, max } = LEVELS[level];
  return uniqueItems(count, () => randomInt(min, max, random), String);
}

/** The streak of right-first-time answers at the end of the list so far. */
export function currentStreak(outcomes: readonly string[]): number {
  let streak = 0;
  for (let i = outcomes.length - 1; i >= 0 && outcomes[i] === "first-try"; i--) streak++;
  return streak;
}
