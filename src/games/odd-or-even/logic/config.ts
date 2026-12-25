/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { LevelId } from "@/components/game/levels";
import type { Reward } from "@/lib/coins/wallet";

export const QUESTIONS_PER_ROUND = 10;

/** Only two choices, so one wrong pick shows the answer. */
export const MAX_TRIES = 1;

/** Wait this long after a right answer, then go to the next number by itself. */
export const AUTO_NEXT_MS = 900;

/** Right answers in a row before the streak counter shows. */
export const STREAK_FROM = 3;

export type LevelConfig = {
  min: number;
  max: number;
  /** Show the number as dots in pairs (only sensible for small numbers). */
  dots: boolean;
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  easy: { min: 1, max: 10, dots: true },
  medium: { min: 1, max: 20, dots: true },
  hard: { min: 10, max: 999, dots: false },
};

/** The coins each level pays. */
export function rewardFor(level: LevelId): Reward {
  return { id: `odd-or-even:${level}`, difficulty: level };
}
