import { describe, expect, it } from "vitest";
import { MAX_INPUT_DIGITS } from "./config";
import { createRound, isPerfect, roundReducer, type RoundAction, type RoundState } from "./round";
import type { Question } from "./types";

const questions: Question[] = [
  { operation: "add", left: 3, right: 4, result: 7, hidden: "result" }, // 7
  { operation: "subtract", left: 9, right: 4, result: 5, hidden: "left" }, // 9
];

const run = (state: RoundState, ...actions: RoundAction[]) => actions.reduce(roundReducer, state);
const type = (text: string): RoundAction[] => [...text].map((digit) => ({ type: "digit", digit }));

describe("roundReducer", () => {
  it("records a first-try answer", () => {
    const s = run(createRound(questions), ...type("7"), { type: "submit" });
    expect(s.phase).toBe("correct");
    expect(s.outcomes).toEqual(["first-try"]);
  });

  it("allows a second try after a wrong answer", () => {
    let s = run(createRound(questions), ...type("6"), { type: "submit" });
    expect(s.phase).toBe("wrong");
    expect(s.input).toBe("6");

    s = run(s, ...type("7"));
    expect(s.input).toBe("7"); // typing after a wrong guess starts fresh
    s = run(s, { type: "submit" });
    expect(s.outcomes).toEqual(["second-try"]);
  });

  it("reveals the answer after two wrong tries", () => {
    const s = run(createRound(questions), ...type("1"), { type: "submit" }, ...type("2"), { type: "submit" });
    expect(s.phase).toBe("revealed");
    expect(s.outcomes).toEqual(["revealed"]);
  });

  it("ignores input once a question is answered, and ignores empty submits", () => {
    let s = run(createRound(questions), { type: "submit" });
    expect(s.phase).toBe("answering");
    s = run(s, ...type("7"), { type: "submit" }, ...type("5"), { type: "backspace" });
    expect(s.input).toBe("7");
  });

  it("does not resubmit a wrong answer without changes", () => {
    const s = run(createRound(questions), ...type("1"), { type: "submit" }, { type: "submit" });
    expect(s.tries).toBe(1);
  });

  it("moves to the next question and resets", () => {
    const s = run(createRound(questions), ...type("7"), { type: "submit" }, { type: "next" });
    expect(s.index).toBe(1);
    expect(s).toMatchObject({ input: "", tries: 0, phase: "answering" });
  });

  it("won't skip an unanswered question or go past the end", () => {
    let s = run(createRound(questions), { type: "next" });
    expect(s.index).toBe(0);
    s = run(s, ...type("7"), { type: "submit" }, { type: "next" }, ...type("9"), { type: "submit" }, { type: "next" });
    expect(s.index).toBe(1);
    expect(s.outcomes).toEqual(["first-try", "first-try"]);
  });

  it("limits input length and drops leading zeros", () => {
    let s = run(createRound(questions), ...type("0"), ...type("3"));
    expect(s.input).toBe("3");
    s = run(s, ...type("9".repeat(10)));
    expect(s.input).toHaveLength(MAX_INPUT_DIGITS);
  });
});

describe("isPerfect", () => {
  it("is true only when every answer was first try", () => {
    expect(isPerfect(["first-try", "first-try"])).toBe(true);
    expect(isPerfect(["first-try", "second-try"])).toBe(false);
    expect(isPerfect([])).toBe(false);
  });
});
