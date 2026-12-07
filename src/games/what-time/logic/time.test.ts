import { describe, expect, it } from "vitest";
import { LEVEL_ORDER } from "@/components/game/levels";
import { CHOICE_COUNT, LEVELS } from "./config";
import { formatTime, generateQuestion, generateRound, handAngles, sayTime, trickyTimes } from "./time";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("time helpers", () => {
  it("formats and says times", () => {
    expect(formatTime({ hour: 3, minute: 5 })).toBe("3:05");
    expect(sayTime({ hour: 3, minute: 0 })).toBe("3 o'clock");
    expect(sayTime({ hour: 3, minute: 30 })).toBe("half past 3");
    expect(sayTime({ hour: 12, minute: 45 })).toBe("quarter to 1");
    expect(sayTime({ hour: 3, minute: 25 })).toBe("3:25");
  });

  it("places the hands", () => {
    expect(handAngles({ hour: 3, minute: 0 })).toEqual({ hour: 90, minute: 0 });
    expect(handAngles({ hour: 12, minute: 30 })).toEqual({ hour: 15, minute: 180 });
  });

  it("makes tricky wrong answers", () => {
    const tricky = trickyTimes({ hour: 3, minute: 45 }).map(formatTime);
    expect(tricky).toEqual(["4:45", "2:45", "9:15"]);
    expect(trickyTimes({ hour: 12, minute: 0 }).map(formatTime)).toEqual(["1:00", "11:00", "12:00"]);
  });
});

describe("questions", () => {
  for (const level of LEVEL_ORDER) {
    it(`${level}: times on the level's steps, ${CHOICE_COUNT} different choices with the answer`, () => {
      const random = seeded(11);
      for (let i = 0; i < 500; i++) {
        const q = generateQuestion(level, random);
        expect(q.time.minute % LEVELS[level].minuteStep).toBe(0);
        expect(q.time.hour).toBeGreaterThanOrEqual(1);
        expect(q.time.hour).toBeLessThanOrEqual(12);
        expect(new Set(q.choices).size).toBe(CHOICE_COUNT);
        expect(q.choices).toContain(formatTime(q.time));
      }
    });
  }

  it("a round has no repeated times", () => {
    const round = generateRound("easy", 10, seeded(2));
    expect(new Set(round.map((q) => formatTime(q.time))).size).toBe(10);
  });
});
