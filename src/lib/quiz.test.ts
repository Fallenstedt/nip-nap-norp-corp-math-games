import { describe, expect, it } from "vitest";
import { countRight, createQuiz, isPerfect, matches, quizReducer, type QuizAction, type QuizState } from "./quiz";

const run = (state: QuizState, ...actions: QuizAction[]) => actions.reduce(quizReducer, state);
const type = (text: string): QuizAction[] => [...text].map((digit) => ({ type: "digit", digit }));
const submit: QuizAction = { type: "submit" };
const next: QuizAction = { type: "next" };

describe("matches", () => {
  it("compares numbers as numbers and text exactly", () => {
    expect(matches("07", "7")).toBe(true);
    expect(matches("odd", "odd")).toBe(true);
    expect(matches("3:05", "3:5")).toBe(false);
    expect(matches("", "0")).toBe(false);
  });
});

describe("quizReducer: typed answers", () => {
  const start = () => createQuiz([7, 12]);

  it("records a first-try answer and moves on with next", () => {
    let s = run(start(), ...type("7"), submit);
    expect(s).toMatchObject({ phase: "correct", outcomes: ["first-try"] });
    s = run(s, next);
    expect(s).toMatchObject({ index: 1, input: "", tries: 0, phase: "answering" });
  });

  it("gives a second try, then reveals", () => {
    let s = run(start(), ...type("6"), submit);
    expect(s.phase).toBe("wrong");
    s = run(s, ...type("7"));
    expect(s.input).toBe("7");
    expect(run(s, submit).outcomes).toEqual(["second-try"]);
    expect(run(s, { type: "clear" }, ...type("5"), submit)).toMatchObject({ phase: "revealed", outcomes: ["revealed"] });
  });

  it("ignores empty or repeated submits and input after answering", () => {
    expect(run(start(), submit)).toEqual(start());
    expect(run(start(), ...type("1"), submit, submit).tries).toBe(1);
    expect(run(start(), ...type("7"), submit, ...type("3")).input).toBe("7");
  });

  it("won't skip an unanswered question or go past the end", () => {
    expect(run(start(), next).index).toBe(0);
    const s = run(start(), ...type("7"), submit, next, ...type("12"), submit, next);
    expect(s.index).toBe(1);
  });

  it("limits input length and drops leading zeros", () => {
    let s = run(createQuiz([5], { maxDigits: 2 }), ...type("0"), ...type("3"));
    expect(s.input).toBe("3");
    s = run(s, ...type("999"));
    expect(s.input).toBe("39");
  });
});

describe("quizReducer: choices", () => {
  it("checks a picked choice straight away", () => {
    expect(run(createQuiz(["even"]), { type: "choose", value: "even" }).outcomes).toEqual(["first-try"]);
  });

  it("reveals after one wrong pick when maxTries is 1", () => {
    const s = run(createQuiz(["even"], { maxTries: 1 }), { type: "choose", value: "odd" });
    expect(s).toMatchObject({ phase: "revealed", input: "odd" });
  });

  it("doesn't count the same wrong pick twice", () => {
    let s = run(createQuiz(["3:00"]), { type: "choose", value: "4:00" }, { type: "choose", value: "4:00" });
    expect(s).toMatchObject({ phase: "wrong", tries: 1 });
    s = run(s, { type: "choose", value: "3:00" });
    expect(s.outcomes).toEqual(["second-try"]);
  });
});

describe("isPerfect", () => {
  it("is true only when every answer was first try", () => {
    expect(isPerfect(["first-try", "first-try"])).toBe(true);
    expect(isPerfect(["first-try", "second-try"])).toBe(false);
    expect(isPerfect([])).toBe(false);
  });
});

describe("countRight", () => {
  it("counts both tries, but not answers that were shown", () => {
    expect(countRight(["first-try", "second-try", "revealed", "first-try"])).toBe(3);
    expect(countRight([])).toBe(0);
  });
});
