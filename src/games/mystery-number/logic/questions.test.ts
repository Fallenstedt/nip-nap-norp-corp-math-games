import { describe, expect, it } from "vitest";
import { LEVEL_ORDER, LEVELS, OPERATION_ORDER, rangeFor } from "./config";
import { answerOf, generateQuestion, generateRound, isCorrectAnswer, isValidEquation } from "./questions";
import type { Question } from "./types";

/** Small deterministic PRNG so failures are reproducible. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("generateQuestion", () => {
  for (const operation of OPERATION_ORDER) {
    for (const level of LEVEL_ORDER) {
      it(`${operation} / ${level}: whole, positive, valid, built from the level range`, () => {
        const { min, max } = LEVELS[level];
        const random = seeded(42);
        for (let i = 0; i < 2000; i++) {
          const q = generateQuestion(operation, level, random);
          for (const n of [q.left, q.right, q.result]) {
            expect(Number.isInteger(n)).toBe(true);
            expect(n).toBeGreaterThanOrEqual(1);
          }
          expect(isValidEquation(q)).toBe(true);

          // The two "building block" numbers always come from the range.
          const [a, b] = operation === "add" || operation === "multiply" ? [q.left, q.right] : [q.result, q.right];
          expect(a).toBeGreaterThanOrEqual(min);
          expect(a).toBeLessThanOrEqual(max);
          expect(b).toBeGreaterThanOrEqual(min);
          expect(b).toBeLessThanOrEqual(max);
        }
      });
    }
  }

  for (const level of LEVEL_ORDER) {
    it(`${level}: hides only (and every one of) the level's slots`, () => {
      const random = seeded(7);
      const hidden = new Set(Array.from({ length: 200 }, () => generateQuestion("add", level, random).hidden));
      expect(hidden).toEqual(new Set(LEVELS[level].hiddenSlots));
    });
  }

  it("easy always asks for the answer", () => {
    expect(LEVELS.easy.hiddenSlots).toEqual(["result"]);
  });

  it("reaches both ends of the range", () => {
    const random = seeded(3);
    const lefts = Array.from({ length: 3000 }, () => generateQuestion("multiply", "easy", random).left);
    expect(Math.min(...lefts)).toBe(1);
    expect(Math.max(...lefts)).toBe(10);
  });

  it("multiply/divide hard uses a smaller range than add/subtract (100 × 100 is too hard to reason about)", () => {
    expect(rangeFor("multiply", "hard")).toEqual({ min: 1, max: 25 });
    expect(rangeFor("divide", "hard")).toEqual({ min: 1, max: 25 });
    // Still harder than medium, and add/subtract/easy/medium are untouched.
    expect(rangeFor("multiply", "hard").max).toBeGreaterThan(LEVELS.medium.max);
    expect(rangeFor("add", "hard")).toEqual(LEVELS.hard);
    expect(rangeFor("multiply", "medium")).toEqual(LEVELS.medium);
  });

  it("multiply hard never produces a factor past its smaller range", () => {
    const random = seeded(99);
    const factors = Array.from({ length: 3000 }, () => generateQuestion("multiply", "hard", random).left);
    expect(Math.max(...factors)).toBeLessThanOrEqual(25);
    expect(Math.max(...factors)).toBeGreaterThan(20);
  });
});

describe("generateRound", () => {
  it("returns the requested number of unique questions", () => {
    const round = generateRound("divide", "medium", 10, seeded(1));
    expect(round).toHaveLength(10);
    const keys = round.map((q) => `${q.left}${q.right}${q.hidden}`);
    expect(new Set(keys).size).toBe(10);
  });
});

describe("answer checking", () => {
  const q: Question = { operation: "add", left: 3, right: 4, result: 7, hidden: "right" };

  it("finds the hidden number", () => {
    expect(answerOf(q)).toBe(4);
    expect(answerOf({ ...q, hidden: "result" })).toBe(7);
  });

  it("accepts only the right number", () => {
    expect(isCorrectAnswer(q, "4")).toBe(true);
    expect(isCorrectAnswer(q, "04")).toBe(true);
    expect(isCorrectAnswer(q, "5")).toBe(false);
    expect(isCorrectAnswer(q, "")).toBe(false);
  });
});
