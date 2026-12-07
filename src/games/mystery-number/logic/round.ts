/**
 * The state of one round, as a pure reducer (used with React's useReducer).
 *
 * Flow for each question:
 *   answering ──submit (right)──▶ correct ──next──▶ (next question)
 *       │
 *       └─submit (wrong)──▶ wrong ──type──▶ answering
 *                             └─ after MAX_TRIES wrong ──▶ revealed ──next──▶ …
 */
import { MAX_INPUT_DIGITS, MAX_TRIES } from "./config";
import { isCorrectAnswer } from "./questions";
import type { Outcome, Question } from "./types";

export type Phase = "answering" | "wrong" | "correct" | "revealed";

export type RoundState = {
  questions: Question[];
  index: number;
  input: string;
  /** Wrong guesses on the current question. */
  tries: number;
  phase: Phase;
  /** One entry per finished question. */
  outcomes: Outcome[];
};

export type RoundAction =
  | { type: "digit"; digit: string }
  | { type: "backspace" }
  | { type: "clear" }
  | { type: "submit" }
  | { type: "next" };

export function createRound(questions: Question[]): RoundState {
  return { questions, index: 0, input: "", tries: 0, phase: "answering", outcomes: [] };
}

export function currentQuestion(state: RoundState): Question {
  return state.questions[state.index];
}

export function isLastQuestion(state: RoundState): boolean {
  return state.index >= state.questions.length - 1;
}

/** Can the player still type / check an answer for this question? */
export function canAnswer(state: RoundState): boolean {
  return state.phase === "answering" || state.phase === "wrong";
}

export function isPerfect(outcomes: Outcome[]): boolean {
  return outcomes.length > 0 && outcomes.every((o) => o === "first-try");
}

export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  switch (action.type) {
    case "digit": {
      if (!canAnswer(state) || !/^\d$/.test(action.digit)) return state;
      // After a wrong guess, typing starts a fresh answer.
      const base = state.phase === "wrong" || state.input === "0" ? "" : state.input;
      if (base.length >= MAX_INPUT_DIGITS) return state;
      return { ...state, input: base + action.digit, phase: "answering" };
    }

    case "backspace":
      if (!canAnswer(state)) return state;
      return { ...state, input: state.input.slice(0, -1), phase: "answering" };

    case "clear":
      if (!canAnswer(state)) return state;
      return { ...state, input: "", phase: "answering" };

    case "submit": {
      if (state.phase !== "answering" || state.input === "") return state;

      if (isCorrectAnswer(currentQuestion(state), state.input)) {
        const outcome: Outcome = state.tries === 0 ? "first-try" : "second-try";
        return { ...state, phase: "correct", outcomes: [...state.outcomes, outcome] };
      }

      const tries = state.tries + 1;
      if (tries >= MAX_TRIES) {
        return { ...state, tries, phase: "revealed", outcomes: [...state.outcomes, "revealed"] };
      }
      return { ...state, tries, phase: "wrong" };
    }

    case "next":
      if (canAnswer(state) || isLastQuestion(state)) return state;
      return { ...state, index: state.index + 1, input: "", tries: 0, phase: "answering" };
  }
}
