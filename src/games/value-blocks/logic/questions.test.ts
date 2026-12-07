import { describe, expect, it } from "vitest";
import { LEVEL_ORDER } from "@/components/game/levels";
import { boxStarts, locate, questionOutcomes, questionsDone } from "./boxes";
import { LEVELS, QUESTIONS_PER_ROUND } from "./config";
import { hintFor, prompt, reveal } from "./hints";
import { answersFor, generateRound, hasEmptyGroup, makeQuestion } from "./questions";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

const q234 = makeQuestion({ hundreds: 2, tens: 3, ones: 4 });
const q506 = makeQuestion({ hundreds: 5, tens: 0, ones: 6 });

describe("Value Blocks questions", () => {
  it("builds the sum from the blocks", () => {
    expect(answersFor(q234)).toEqual([200, 30, 4, 234]);
    expect(answersFor(q506)).toEqual([500, 6, 506]);
    expect(q506.places).toEqual(["hundreds", "ones"]);
    expect(q234.blocks).toHaveLength(9);
  });

  for (const level of LEVEL_ORDER) {
    it(`${level}: parts add up, counts in range, no repeats`, () => {
      const { counts, minWithEmpty } = LEVELS[level];
      for (let seed = 1; seed <= 50; seed++) {
        const round = generateRound(level, QUESTIONS_PER_ROUND, seeded(seed));
        expect(round).toHaveLength(QUESTIONS_PER_ROUND);
        expect(new Set(round.map((q) => q.total)).size).toBe(QUESTIONS_PER_ROUND);
        for (const q of round) {
          expect(q.parts.reduce((a, b) => a + b, 0)).toBe(q.total);
          expect(q.parts.length).toBeGreaterThanOrEqual(2);
          expect(q.blocks).toHaveLength(q.counts.hundreds + q.counts.tens + q.counts.ones);
          for (const [place, n] of Object.entries(q.counts)) {
            const range = counts[place as keyof typeof counts];
            if (!range) expect(n).toBe(0);
            else {
              expect(n).toBeGreaterThanOrEqual(range[0]);
              expect(n).toBeLessThanOrEqual(range[1]);
            }
          }
        }
        const withEmpty = round.filter((q) => hasEmptyGroup(q, level)).length;
        expect(withEmpty).toBeGreaterThanOrEqual(minWithEmpty);
        if (minWithEmpty === 0 && level !== "hard") expect(withEmpty).toBe(0);
      }
    });
  }
});

describe("Value Blocks boxes", () => {
  // Questions with 3, 4 and 2 boxes.
  const starts = boxStarts([3, 4, 2]);

  it("maps flat box numbers to questions", () => {
    expect(starts).toEqual([0, 3, 7, 9]);
    expect(locate(starts, 0)).toEqual({ question: 0, box: 0, boxes: 3 });
    expect(locate(starts, 2)).toEqual({ question: 0, box: 2, boxes: 3 });
    expect(locate(starts, 3)).toEqual({ question: 1, box: 0, boxes: 4 });
    expect(locate(starts, 8)).toEqual({ question: 2, box: 1, boxes: 2 });
  });

  it("counts finished questions", () => {
    expect(questionsDone(starts, 0)).toBe(0);
    expect(questionsDone(starts, 2)).toBe(0);
    expect(questionsDone(starts, 3)).toBe(1);
    expect(questionsDone(starts, 9)).toBe(3);
  });

  it("scores each question by its worst box", () => {
    expect(
      questionOutcomes(
        ["first-try", "first-try", "first-try", "first-try", "second-try", "first-try", "first-try", "revealed", "second-try"],
        starts,
      ),
    ).toEqual(["first-try", "second-try", "revealed"]);
    expect(questionOutcomes(["first-try", "first-try", "first-try", "revealed"], starts)).toEqual(["first-try"]);
  });
});

describe("Value Blocks hints", () => {
  it("spots the count typed instead of the value", () => {
    expect(hintFor(q234, 0, "2")).toBe("There are 2 hundreds. What are 2 hundreds worth?");
    expect(hintFor(q234, 1, "3")).toBe("There are 3 tens. What are 3 tens worth?");
    expect(hintFor(makeQuestion({ hundreds: 1, tens: 1, ones: 1 }), 0, "1")).toBe(
      "There is 1 hundred. What is 1 hundred worth?",
    );
  });

  it("spots an answer one block off", () => {
    expect(hintFor(q234, 0, "300")).toBe("So close! Count the big squares again.");
    expect(hintFor(q234, 1, "20")).toBe("So close! Count the rods again.");
    expect(hintFor(q234, 2, "5")).toBe("So close! Count the little cubes again.");
  });

  it("helps with the total and other misses", () => {
    expect(hintFor(q234, 3, "200")).toBe("Not quite. Add the parts: 200 + 30 + 4.");
    expect(hintFor(q506, 0, "50")).toBe("Not quite. Each big square is 100, each little cube is 1.");
  });

  it("prompts and reveals", () => {
    expect(prompt(q234, 0, false)).toBe("What are the big squares worth?");
    expect(prompt(q234, 1, true)).toBe("Each rod is 10. Count by 10s!");
    expect(prompt(q234, 3, false)).toBe("Now add them up!");
    expect(reveal(q234, 0)).toBe("It's 200: 2 hundreds are 200.");
    expect(reveal(q506, 2)).toBe("It's 506: 500 + 6 = 506.");
  });
});
