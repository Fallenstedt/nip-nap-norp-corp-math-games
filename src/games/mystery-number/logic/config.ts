/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { Reward } from "@/lib/coins/wallet";
import type { GameSettings, LevelId, Operation, Slot } from "./types";

export const QUESTIONS_PER_ROUND = 10;

/** Wrong guesses allowed before the answer is shown. */
export const MAX_TRIES = 2;

/** Longest number a player can type (hard ÷ can need 100 × 100 = 10000). */
export const MAX_INPUT_DIGITS = 5;

export type LevelConfig = {
  id: LevelId;
  label: string;
  /** Smallest and largest number used to build a question (inclusive). */
  min: number;
  max: number;
  /** Which numbers in `left ○ right = result` can be the mystery number. */
  hiddenSlots: readonly Slot[];
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  // Every level asks for the answer at the end, e.g. 3 + 4 = ?
  easy: { id: "easy", label: "Level 1", min: 1, max: 10, hiddenSlots: ["result"] },
  medium: { id: "medium", label: "Level 2", min: 1, max: 20, hiddenSlots: ["result"] },
  hard: { id: "hard", label: "Level 3", min: 1, max: 100, hiddenSlots: ["result"] },
};

export const LEVEL_ORDER: LevelId[] = ["easy", "medium", "hard"];

/**
 * Multiply and divide reuse the add/subtract ranges for easy and medium, but
 * hard's 1–100 (reasonable for addition, e.g. 47 + 68) would let both factors
 * reach 100, giving products up to 10,000 — way past what a kid can reason
 * about for × or ÷. Hard caps multiply/divide at a smaller range instead,
 * still harder than medium's 1–20.
 */
const HARD_RANGE_FOR_MULTIPLY_DIVIDE: Pick<LevelConfig, "min" | "max"> = { min: 1, max: 25 };

export function rangeFor(operation: Operation, level: LevelId): Pick<LevelConfig, "min" | "max"> {
  if (level === "hard" && (operation === "multiply" || operation === "divide")) {
    return HARD_RANGE_FOR_MULTIPLY_DIVIDE;
  }
  return LEVELS[level];
}

export type OperationConfig = {
  id: Operation;
  label: string;
  symbol: string;
  /** Word used when reading the equation aloud, e.g. "3 plus 4". */
  spoken: string;
};

export const OPERATIONS: Record<Operation, OperationConfig> = {
  add: { id: "add", label: "Addition", symbol: "+", spoken: "plus" },
  subtract: { id: "subtract", label: "Subtraction", symbol: "−", spoken: "minus" },
  multiply: { id: "multiply", label: "Multiplication", symbol: "×", spoken: "times" },
  divide: { id: "divide", label: "Division", symbol: "÷", spoken: "divided by" },
};

/** The order kids usually learn them in. */
export const OPERATION_ORDER: Operation[] = ["add", "subtract", "multiply", "divide"];

/** The coins each level pays. Every operation has its own three levels to earn from. */
export function rewardFor({ operation, level }: GameSettings): Reward {
  return { id: `mystery-number:${operation}:${level}`, difficulty: level };
}
