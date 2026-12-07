import { describe, expect, it } from "vitest";
import { TARGETS } from "./config";
import { generateQuestion, generateRound } from "./questions";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("Make 10 questions", () => {
  for (const target of TARGETS) {
    it(`make ${target}: both parts are positive and add up`, () => {
      const random = seeded(target);
      for (let i = 0; i < 1000; i++) {
        const q = generateQuestion(target, random);
        expect(q.part).toBeGreaterThan(0);
        expect(q.answer).toBeGreaterThan(0);
        expect(q.part + q.answer).toBe(target);
      }
    });
  }

  it("make 100 uses multiples of 5", () => {
    const random = seeded(9);
    for (let i = 0; i < 200; i++) expect(generateQuestion(100, random).part % 5).toBe(0);
  });

  it("a round of make 10 uses all 9 parts before repeating", () => {
    const round = generateRound(10, 10, seeded(5));
    expect(new Set(round.slice(0, 9).map((q) => q.part)).size).toBe(9);
    expect(round).toHaveLength(10);
  });
});
