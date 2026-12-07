import { describe, expect, it } from "vitest";
import { COUNT_BY_CHOICES, STEPS } from "./config";
import { multiplesOf, sequenceFor } from "./sequence";

describe("multiplesOf", () => {
  it("counts by the number", () => {
    expect(multiplesOf(2, 5)).toEqual([2, 4, 6, 8, 10]);
    expect(multiplesOf(5, 3)).toEqual([5, 10, 15]);
  });
});

describe("sequenceFor", () => {
  it("counts to the 11th multiple", () => {
    expect(STEPS).toBe(11);
    expect(sequenceFor(2)).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]);
    for (const n of COUNT_BY_CHOICES) {
      const seq = sequenceFor(n);
      expect(seq).toHaveLength(11);
      expect(seq.at(-1)).toBe(n * 11);
    }
  });
});
