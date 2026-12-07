import { describe, expect, it } from "vitest";
import { pick, randomInt, shuffle, uniqueItems } from "./random";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("random helpers", () => {
  it("randomInt stays in range and reaches both ends", () => {
    const random = seeded(1);
    const values = Array.from({ length: 2000 }, () => randomInt(3, 7, random));
    expect(Math.min(...values)).toBe(3);
    expect(Math.max(...values)).toBe(7);
  });

  it("pick and shuffle use the given items", () => {
    const random = seeded(2);
    expect(["a", "b"]).toContain(pick(["a", "b"], random));
    expect(shuffle([1, 2, 3, 4], random).sort()).toEqual([1, 2, 3, 4]);
  });

  it("uniqueItems avoids repeats when it can", () => {
    const random = seeded(3);
    const items = uniqueItems(5, () => randomInt(1, 100, random), String);
    expect(new Set(items).size).toBe(5);
  });

  it("uniqueItems fills up with repeats, not back to back, when it must", () => {
    const random = seeded(4);
    const items = uniqueItems(10, () => randomInt(1, 3, random), String);
    expect(items).toHaveLength(10);
    for (let i = 1; i < items.length; i++) expect(items[i]).not.toBe(items[i - 1]);
  });
});
