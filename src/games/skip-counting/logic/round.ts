/**
 * The state of one round, as a pure reducer (used with React's useReducer).
 *
 * The player types each number of the sequence in order. As soon as the
 * typed number is right, it fills in its spot and moves straight on to the
 * next one, with no need to press Check. Check is only for a wrong answer:
 *
 *   answering ──type (right)──▶ answering (next number) … ──▶ done
 *       │
 *       └─submit (wrong)──▶ wrong ──type──▶ answering
 *                             └─ after MAX_TRIES wrong: number is shown, move on
 */
import { MAX_INPUT_DIGITS, MAX_TRIES } from "./config";
import type { Outcome } from "./types";

export type Phase = "answering" | "wrong" | "done";

export type RoundState = {
  countBy: number;
  /** Every number the player has to find, in order. */
  sequence: number[];
  /** The number being answered now (equals sequence.length when done). */
  index: number;
  input: string;
  /** Wrong guesses on the current number. */
  tries: number;
  phase: Phase;
  /** One entry per finished number. */
  outcomes: Outcome[];
};

export type RoundAction =
  | { type: "digit"; digit: string }
  | { type: "backspace" }
  | { type: "clear" }
  | { type: "submit" };

export function createRound(countBy: number, sequence: number[]): RoundState {
  return { countBy, sequence, index: 0, input: "", tries: 0, phase: "answering", outcomes: [] };
}

/** The number counted just before the current one (0 at the start). */
export function previousNumber(state: RoundState): number {
  return state.index > 0 ? state.sequence[state.index - 1] : 0;
}

export function isPerfect(outcomes: Outcome[]): boolean {
  return outcomes.length > 0 && outcomes.every((o) => o === "first-try");
}

function isRight(state: RoundState, input: string): boolean {
  return Number(input) === state.sequence[state.index];
}

function finishNumber(state: RoundState, outcome: Outcome): RoundState {
  const index = state.index + 1;
  return {
    ...state,
    index,
    input: "",
    tries: 0,
    phase: index >= state.sequence.length ? "done" : "answering",
    outcomes: [...state.outcomes, outcome],
  };
}

export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  if (state.phase === "done") return state;

  switch (action.type) {
    case "digit": {
      if (!/^\d$/.test(action.digit)) return state;
      // After a wrong guess, typing starts a fresh answer.
      const base = state.phase === "wrong" || state.input === "0" ? "" : state.input;
      if (base.length >= MAX_INPUT_DIGITS) return state;
      const input = base + action.digit;
      if (isRight(state, input)) return finishNumber(state, state.tries === 0 ? "first-try" : "second-try");
      return { ...state, input, phase: "answering" };
    }

    case "backspace":
      return { ...state, input: state.input.slice(0, -1), phase: "answering" };

    case "clear":
      return { ...state, input: "", phase: "answering" };

    case "submit": {
      if (state.phase !== "answering" || state.input === "") return state;

      if (isRight(state, state.input)) {
        return finishNumber(state, state.tries === 0 ? "first-try" : "second-try");
      }

      const tries = state.tries + 1;
      if (tries >= MAX_TRIES) return finishNumber(state, "revealed");
      return { ...state, tries, phase: "wrong" };
    }
  }
}
