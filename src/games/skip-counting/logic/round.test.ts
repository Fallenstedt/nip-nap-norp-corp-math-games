import { describe, expect, it } from "vitest";
import { MAX_INPUT_DIGITS } from "./config";
import { createRound, isPerfect, previousNumber, roundReducer, type RoundAction, type RoundState } from "./round";

const start = () => createRound(2, [2, 4, 6]);
const run = (state: RoundState, ...actions: RoundAction[]) => actions.reduce(roundReducer, state);
const type = (text: string): RoundAction[] => [...text].map((digit) => ({ type: "digit" as const, digit }));
const answer = (text: string): RoundAction[] => [...type(text), { type: "submit" }];

describe("roundReducer", () => {
  it("moves straight on after a right answer", () => {
    const s = run(start(), ...answer("2"));
    expect(s).toMatchObject({ index: 1, input: "", tries: 0, phase: "answering", outcomes: ["first-try"] });
    expect(previousNumber(s)).toBe(2);
  });

  it("accepts a right answer as soon as it's typed, without a submit", () => {
    const s = run(createRound(5, [5, 10, 15]), ...type("5"), ...type("10"));
    expect(s).toMatchObject({ index: 2, input: "", phase: "answering", outcomes: ["first-try", "first-try"] });
  });

  it("waits for more digits while the answer is incomplete", () => {
    const s = run(createRound(5, [5, 10, 15]), ...type("5"), ...type("1"));
    expect(s).toMatchObject({ index: 1, input: "1", phase: "answering" });
  });

  it("allows a second try after a wrong answer", () => {
    let s = run(start(), ...answer("3"));
    expect(s).toMatchObject({ index: 0, phase: "wrong", input: "3", tries: 1 });

    s = run(s, ...answer("2"));
    expect(s.outcomes).toEqual(["second-try"]);
    expect(s.index).toBe(1);
  });

  it("shows the number and moves on after two wrong tries", () => {
    const s = run(start(), ...answer("1"), ...answer("3"));
    expect(s.outcomes).toEqual(["revealed"]);
    expect(s.index).toBe(1);
  });

  it("finishes after the last number and then ignores input", () => {
    let s = run(start(), ...answer("2"), ...answer("4"), ...answer("6"));
    expect(s.phase).toBe("done");
    expect(s.outcomes).toEqual(["first-try", "first-try", "first-try"]);
    s = run(s, ...answer("8"));
    expect(s.outcomes).toHaveLength(3);
    expect(s.input).toBe("");
  });

  it("ignores empty submits and doesn't resubmit an unchanged wrong answer", () => {
    expect(run(start(), { type: "submit" })).toEqual(start());
    const s = run(start(), ...answer("1"), { type: "submit" });
    expect(s.tries).toBe(1);
  });

  it("limits input length and drops leading zeros", () => {
    let s = run(start(), { type: "digit", digit: "0" }, { type: "digit", digit: "3" });
    expect(s.input).toBe("3");
    for (let i = 0; i < 10; i++) s = run(s, { type: "digit", digit: "9" });
    expect(s.input).toHaveLength(MAX_INPUT_DIGITS);
  });
});

describe("isPerfect", () => {
  it("is true only when every answer was first try", () => {
    expect(isPerfect(["first-try", "first-try"])).toBe(true);
    expect(isPerfect(["first-try", "revealed"])).toBe(false);
    expect(isPerfect([])).toBe(false);
  });
});
