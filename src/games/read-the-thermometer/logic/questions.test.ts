import { describe, expect, it } from "vitest";
import { DEGREES_PER_LINE, MAX_ON_LABEL, MAX_TEMP, MIN_TEMP, QUESTIONS_PER_ROUND } from "./config";
import { countUpFrom, generateRound, isLabelled, lines, missKind } from "./questions";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("Read the Thermometer", () => {
  it("has a line every 2 degrees", () => {
    expect(lines()).toEqual(Array.from({ length: 51 }, (_, i) => i * 2));
  });

  it("even, inside the range, no repeats, few on a number", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const round = generateRound(QUESTIONS_PER_ROUND, seeded(seed));
      expect(round).toHaveLength(QUESTIONS_PER_ROUND);
      const temps = round.map((q) => q.temperature);
      expect(new Set(temps).size).toBe(temps.length);
      for (const t of temps) {
        expect(t % DEGREES_PER_LINE).toBe(0);
        expect(t).toBeGreaterThan(MIN_TEMP);
        expect(t).toBeLessThan(MAX_TEMP);
      }
      expect(temps.filter((t) => isLabelled(t)).length).toBeLessThanOrEqual(MAX_ON_LABEL);
    }
  });

  it("counts up from the number below", () => {
    expect(countUpFrom(46, 10)).toEqual([40, 42, 44, 46]);
    expect(countUpFrom(40, 10)).toEqual([40]);
    expect(countUpFrom(54, 20)).toEqual([40, 42, 44, 46, 48, 50, 52, 54]);
  });

  it("picks the right hint", () => {
    expect(missKind(46, "45")).toBe("odd");
    expect(missKind(46, "44")).toBe("close");
    expect(missKind(46, "48")).toBe("close");
    expect(missKind(46, "60")).toBe("other");
  });
});
