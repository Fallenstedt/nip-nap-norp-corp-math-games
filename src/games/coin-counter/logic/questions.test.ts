import { describe, expect, it } from "vitest";
import { LEVEL_ORDER } from "@/components/game/levels";
import { COIN_ORDER, LEVELS } from "./config";
import { generateQuestion, generateRound, runningTotals, totalOf } from "./questions";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("Coin Counter", () => {
  it("adds up coins", () => {
    expect(totalOf(["quarter", "dime", "nickel", "penny"])).toBe(41);
    expect(runningTotals(["quarter", "dime", "nickel", "penny"])).toEqual([25, 35, 40, 41]);
  });

  for (const level of LEVEL_ORDER) {
    it(`${level}: right coins, right count, under the max, biggest first`, () => {
      const { coins, minCoins, maxCoins, maxTotal } = LEVELS[level];
      const random = seeded(7);
      for (let i = 0; i < 500; i++) {
        const q = generateQuestion(level, random);
        expect(q.total).toBe(totalOf(q.coins));
        expect(q.total).toBeLessThanOrEqual(maxTotal);
        expect(q.coins.length).toBeGreaterThanOrEqual(minCoins);
        expect(q.coins.length).toBeLessThanOrEqual(maxCoins);
        for (const c of q.coins) expect(coins).toContain(c);
        const order = q.coins.map((c) => COIN_ORDER.indexOf(c));
        expect(order).toEqual([...order].sort((a, b) => a - b));
      }
    });
  }

  it("a round has no repeated handfuls", () => {
    const round = generateRound("hard", 10, seeded(3));
    expect(new Set(round.map((q) => q.coins.join())).size).toBe(10);
  });
});
