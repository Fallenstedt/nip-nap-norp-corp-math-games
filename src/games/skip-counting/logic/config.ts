/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { Difficulty, Reward } from "@/lib/coins/wallet";
import type { GameSettings } from "./types";

/** Numbers the player can choose to count by. */
export const COUNT_BY_CHOICES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** The numbers kids learn to count by first. */
const EASY_COUNTS = [1, 2, 5, 10];
const MEDIUM_COUNTS = [3, 4, 6, 11];

function difficultyOf(countBy: number): Difficulty {
  if (EASY_COUNTS.includes(countBy)) return "easy";
  if (MEDIUM_COUNTS.includes(countBy)) return "medium";
  return "hard";
}

/** The coins each number pays. */
export function rewardFor({ countBy }: GameSettings): Reward {
  return { id: `skip-counting:${countBy}`, difficulty: difficultyOf(countBy) };
}

/** How many multiples to count: 11 → 2, 4, … 22. */
export const STEPS = 11;

/** Wrong guesses allowed before the answer is shown. */
export const MAX_TRIES = 2;

/** Longest number a player can type (12 × 11 = 132). */
export const MAX_INPUT_DIGITS = 3;
