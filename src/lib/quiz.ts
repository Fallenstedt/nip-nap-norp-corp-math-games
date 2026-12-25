/**
 * A round of questions answered one at a time, as a pure reducer (used with
 * React's useReducer). Shared by the games that ask one question per screen.
 *
 * An answer is either typed on a number pad (digit / backspace / clear, then
 * submit) or picked from choices (choose). Answers are compared as numbers
 * when both sides are numbers ("07" = "7"), otherwise as exact text.
 *
 *   answering ──right──▶ correct ──next──▶ (next question)
 *       │
 *       └─wrong──▶ wrong ──type / choose again──▶ …
 *                    └─ after maxTries wrong ──▶ revealed ──next──▶ …
 */

/** How a question went. ("second-try" means right after at least one miss.) */
export type QuizOutcome = "first-try" | "second-try" | "revealed";

export type QuizPhase = "answering" | "wrong" | "correct" | "revealed";

export type QuizState = {
  /** The right answer for each question, in order. */
  answers: string[];
  index: number;
  /** What the player has typed (or last picked). */
  input: string;
  /** Wrong answers on the current question. */
  tries: number;
  phase: QuizPhase;
  /** One entry per finished question. */
  outcomes: QuizOutcome[];
  /** Wrong answers allowed before the answer is shown. */
  maxTries: number;
  /** Longest number the player can type. */
  maxDigits: number;
};

export type QuizAction =
  | { type: "digit"; digit: string }
  | { type: "backspace" }
  | { type: "clear" }
  | { type: "submit" }
  | { type: "choose"; value: string }
  | { type: "next" };

export type QuizOptions = { maxTries?: number; maxDigits?: number };

export function createQuiz(answers: (string | number)[], { maxTries = 2, maxDigits = 4 }: QuizOptions = {}): QuizState {
  return {
    answers: answers.map(String),
    index: 0,
    input: "",
    tries: 0,
    phase: "answering",
    outcomes: [],
    maxTries,
    maxDigits,
  };
}

const normalize = (value: string) => (/^\d+$/.test(value) ? String(Number(value)) : value);

export function matches(input: string, answer: string): boolean {
  return input !== "" && normalize(input) === normalize(answer);
}

export function currentAnswer(state: QuizState): string {
  return state.answers[state.index];
}

export function isLastQuestion(state: QuizState): boolean {
  return state.index >= state.answers.length - 1;
}

/** Can the player still type / pick an answer for this question? */
export function canAnswer(state: QuizState): boolean {
  return state.phase === "answering" || state.phase === "wrong";
}

export function isPerfect(outcomes: QuizOutcome[]): boolean {
  return outcomes.length > 0 && outcomes.every((o) => o === "first-try");
}

/** How many questions the player got right, on the first try or after a miss. */
export function countRight(outcomes: QuizOutcome[]): number {
  return outcomes.filter((o) => o !== "revealed").length;
}

function check(state: QuizState): QuizState {
  if (matches(state.input, currentAnswer(state))) {
    const outcome: QuizOutcome = state.tries === 0 ? "first-try" : "second-try";
    return { ...state, phase: "correct", outcomes: [...state.outcomes, outcome] };
  }
  const tries = state.tries + 1;
  if (tries >= state.maxTries) {
    return { ...state, tries, phase: "revealed", outcomes: [...state.outcomes, "revealed"] };
  }
  return { ...state, tries, phase: "wrong" };
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "digit": {
      if (!canAnswer(state) || !/^\d$/.test(action.digit)) return state;
      // After a wrong guess, typing starts a fresh answer.
      const base = state.phase === "wrong" || state.input === "0" ? "" : state.input;
      if (base.length >= state.maxDigits) return state;
      return { ...state, input: base + action.digit, phase: "answering" };
    }

    case "backspace":
      if (!canAnswer(state)) return state;
      return { ...state, input: state.input.slice(0, -1), phase: "answering" };

    case "clear":
      if (!canAnswer(state)) return state;
      return { ...state, input: "", phase: "answering" };

    case "submit":
      if (state.phase !== "answering" || state.input === "") return state;
      return check(state);

    case "choose":
      if (!canAnswer(state)) return state;
      // Picking the same wrong choice again doesn't use up a try.
      if (state.phase === "wrong" && action.value === state.input) return state;
      return check({ ...state, input: action.value });

    case "next":
      if (canAnswer(state) || isLastQuestion(state)) return state;
      return { ...state, index: state.index + 1, input: "", tries: 0, phase: "answering" };
  }
}
