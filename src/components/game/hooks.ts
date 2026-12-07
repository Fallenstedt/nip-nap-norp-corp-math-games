import { useEffect, useEffectEvent, type ActionDispatch, type RefObject } from "react";
import { celebrate, preloadCelebrations } from "@/lib/celebrate";
import { canAnswer, isLastQuestion, type QuizAction, type QuizState } from "@/lib/quiz";

/**
 * Listen for key presses on the whole page while mounted. Return true from
 * `onKey` to mark a key as handled (stops e.g. Enter also clicking a button).
 */
export function useGameKeys(onKey: (key: string) => boolean | void) {
  const handle = useEffectEvent(onKey);
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (handle(event.key)) event.preventDefault();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

/** Digits, Backspace and Escape (clear) for games with a number pad. */
export function numberPadKey(key: string, dispatch: ActionDispatch<[QuizAction]>): boolean {
  if (/^\d$/.test(key)) dispatch({ type: "digit", digit: key });
  else if (key === "Backspace") dispatch({ type: "backspace" });
  else if (key === "Escape") dispatch({ type: "clear" });
  else return false;
  return true;
}

/** The main button / Enter: check the answer, go to the next question, or finish. */
export function quizPrimaryAction(state: QuizState, dispatch: ActionDispatch<[QuizAction]>, onFinish: () => void) {
  if (canAnswer(state)) dispatch({ type: "submit" });
  else if (isLastQuestion(state)) onFinish();
  else dispatch({ type: "next" });
}

/** A small confetti pop from `from` for each right answer. */
export function useCorrectPop(state: QuizState, from: RefObject<Element | null>) {
  useEffect(preloadCelebrations, []);
  const { phase, index } = state;
  useEffect(() => {
    if (phase === "correct") celebrate("correct", { from: from.current });
  }, [phase, index, from]);
}
