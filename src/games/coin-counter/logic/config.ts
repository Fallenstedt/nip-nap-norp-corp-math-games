/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { LevelId } from "@/components/game/levels";
import type { Reward } from "@/lib/coins/wallet";

export const QUESTIONS_PER_ROUND = 10;
export const MAX_TRIES = 2;
/** Totals stay under a dollar, so answers are at most 2 digits of cents. */
export const MAX_INPUT_DIGITS = 2;

export type CoinId = "quarter" | "dime" | "nickel" | "penny";

export const COINS: Record<CoinId, { value: number; name: string }> = {
  quarter: { value: 25, name: "quarter" },
  dime: { value: 10, name: "dime" },
  nickel: { value: 5, name: "nickel" },
  penny: { value: 1, name: "penny" },
};

/** Biggest first: the order coins are laid out and counted in. */
export const COIN_ORDER: CoinId[] = ["quarter", "dime", "nickel", "penny"];

export type LevelConfig = {
  coins: CoinId[];
  minCoins: number;
  maxCoins: number;
  /** Highest total, in cents. */
  maxTotal: number;
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  easy: { coins: ["nickel", "penny"], minCoins: 2, maxCoins: 6, maxTotal: 30 },
  medium: { coins: ["dime", "nickel", "penny"], minCoins: 3, maxCoins: 7, maxTotal: 70 },
  hard: { coins: ["quarter", "dime", "nickel", "penny"], minCoins: 3, maxCoins: 8, maxTotal: 99 },
};

/** The coins each level pays. */
export function rewardFor(level: LevelId): Reward {
  return { id: `coin-counter:${level}`, difficulty: level };
}
