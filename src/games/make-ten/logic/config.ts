/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { Difficulty, Reward } from "@/lib/coins/wallet";

export const QUESTIONS_PER_ROUND = 10;

export type Target = 10 | 20 | 100;

export const TARGETS: Target[] = [10, 20, 100];

export type TargetConfig = {
  /** The known part is a multiple of this (5 for 100, so it's 35 + ? not 37 + ?). */
  step: number;
  /** Squares per row in the picture: two ten-frames for 20, a hundred square for 100. */
  columns: number;
  /** Harder targets pay more coins. */
  difficulty: Difficulty;
};

export const TARGET_CONFIG: Record<Target, TargetConfig> = {
  10: { step: 1, columns: 5, difficulty: "easy" },
  20: { step: 1, columns: 5, difficulty: "medium" },
  100: { step: 5, columns: 10, difficulty: "hard" },
};

export const MAX_TRIES = 2;
export const MAX_INPUT_DIGITS = 3;

/** The coins each target pays. */
export function rewardFor(target: Target): Reward {
  return { id: `make-ten:${target}`, difficulty: TARGET_CONFIG[target].difficulty };
}
