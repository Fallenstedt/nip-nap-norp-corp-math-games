/** "How much money is this?" questions: a handful of coins, biggest first. */
import type { LevelId } from "@/components/game/levels";
import { pick, randomInt, uniqueItems, type Random } from "@/lib/random";
import { COIN_ORDER, COINS, LEVELS, QUESTIONS_PER_ROUND, type CoinId } from "./config";

export type Question = {
  /** Sorted biggest value first. */
  coins: CoinId[];
  /** In cents. */
  total: number;
};

export function totalOf(coins: readonly CoinId[]): number {
  return coins.reduce((sum, coin) => sum + COINS[coin].value, 0);
}

/** The total after each coin, e.g. [25, 35, 40, 41]. */
export function runningTotals(coins: readonly CoinId[]): number[] {
  let sum = 0;
  return coins.map((coin) => (sum += COINS[coin].value));
}

export function generateQuestion(level: LevelId, random: Random = Math.random): Question {
  const { coins: kinds, minCoins, maxCoins, maxTotal } = LEVELS[level];
  for (;;) {
    const count = randomInt(minCoins, maxCoins, random);
    const coins = Array.from({ length: count }, () => pick(kinds, random)).sort(
      (a, b) => COIN_ORDER.indexOf(a) - COIN_ORDER.indexOf(b),
    );
    const total = totalOf(coins);
    if (total <= maxTotal) return { coins, total };
  }
}

export function generateRound(level: LevelId, count = QUESTIONS_PER_ROUND, random: Random = Math.random): Question[] {
  return uniqueItems(count, () => generateQuestion(level, random), (q) => q.coins.join());
}
