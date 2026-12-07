import { describe, expect, it } from "vitest";
import { LEVEL_ORDER } from "@/components/game/levels";
import { LEVELS } from "./config";
import { currentStreak, generateRound, parityOf } from "./questions";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("Odd or Even", () => {
  it("knows odd from even", () => {
    expect(parityOf(0)).toBe("even");
    expect(parityOf(7)).toBe("odd");
    expect(parityOf(998)).toBe("even");
  });

  for (const level of LEVEL_ORDER) {
    it(`${level}: unique numbers in the level's range`, () => {
      const { min, max } = LEVELS[level];
      const round = generateRound(level, 10, seeded(1));
      expect(new Set(round).size).toBe(10);
      for (const n of round) {
        expect(n).toBeGreaterThanOrEqual(min);
        expect(n).toBeLessThanOrEqual(max);
      }
    });
  }

  it("counts the streak at the end", () => {
    expect(currentStreak(["first-try", "revealed", "first-try", "first-try"])).toBe(2);
    expect(currentStreak(["first-try", "revealed"])).toBe(0);
    expect(currentStreak([])).toBe(0);
  });
});
