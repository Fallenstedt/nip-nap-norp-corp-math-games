import { useEffect, useReducer, useRef } from "react";
import { LevelLabel } from "@/components/game/LevelNumber";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NumberPad } from "@/components/NumberPad";
import { Progress } from "@/components/ui/progress";
import { celebrate, preloadCelebrations } from "@/lib/celebrate";
import { OPERATIONS } from "../logic/config";
import { answerOf, generateRound } from "../logic/questions";
import { canAnswer, createRound, currentQuestion, isLastQuestion, roundReducer, type RoundState } from "../logic/round";
import type { GameSettings, Outcome, Question } from "../logic/types";
import { Equation } from "./Equation";

type PlayScreenProps = {
  settings: GameSettings;
  onFinish: (questions: Question[], outcomes: Outcome[]) => void;
  onQuit: () => void;
};

const PRAISE = ["Great job!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Nailed it!"];

export function PlayScreen({ settings, onFinish, onQuit }: PlayScreenProps) {
  const [state, dispatch] = useReducer(roundReducer, settings, (s) =>
    createRound(generateRound(s.operation, s.level)),
  );
  const mysteryRef = useRef<HTMLDivElement>(null);
  const question = currentQuestion(state);
  const total = state.questions.length;
  const answering = canAnswer(state);

  function primaryAction() {
    if (answering) dispatch({ type: "submit" });
    else if (isLastQuestion(state)) onFinish(state.questions, state.outcomes);
    else dispatch({ type: "next" });
  }

  useEffect(preloadCelebrations, []);

  // Small celebration for each correct answer.
  useEffect(() => {
    if (state.phase === "correct") celebrate("correct", { from: mysteryRef.current });
  }, [state.phase, state.index]);

  // Physical keyboards work too: digits, Backspace, Escape (clear) and Enter.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^\d$/.test(event.key)) dispatch({ type: "digit", digit: event.key });
      else if (event.key === "Backspace") dispatch({ type: "backspace" });
      else if (event.key === "Escape") dispatch({ type: "clear" });
      else if (event.key === "Enter") {
        event.preventDefault();
        primaryAction();
      } else return;
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
      <section className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-lg font-bold">
              Question {state.index + 1} of {total}
            </p>
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={onQuit}>
              {OPERATIONS[settings.operation].symbol} <LevelLabel level={settings.level} />
              <span className="sr-only">: change game</span>
            </Button>
          </div>
          <Progress value={(state.outcomes.length / total) * 100} className="h-3" aria-label="Round progress" />
        </div>

        <Card className="items-center gap-3 px-4 py-6 sm:gap-4 sm:py-10">
          <Equation
            question={question}
            input={state.input}
            phase={state.phase}
            attempt={state.tries}
            mysteryRef={mysteryRef}
          />
          <p aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
            {feedback(state)}
          </p>
        </Card>
      </section>

      <section className="mx-auto flex w-full max-w-sm flex-col gap-2 sm:gap-3 md:max-w-md">
        <NumberPad
          disabled={!answering}
          onDigit={(digit) => dispatch({ type: "digit", digit })}
          onBackspace={() => dispatch({ type: "backspace" })}
          onClear={() => dispatch({ type: "clear" })}
        />
        <Button
          size="lg"
          className="h-16 rounded-2xl text-2xl font-bold shadow-md short:h-14 md:h-20 md:text-3xl"
          disabled={answering && (state.input === "" || state.phase === "wrong")}
          onClick={primaryAction}
        >
          {answering ? "Check ✓" : isLastQuestion(state) ? "See my score" : "Next →"}
        </Button>
      </section>
    </div>
  );
}

function feedback(state: RoundState): string {
  switch (state.phase) {
    case "answering":
      return state.tries > 0 ? "One more try!" : "Find the mystery number!";
    case "wrong":
      return "Not quite. Try again!";
    case "correct":
      return `${PRAISE[state.index % PRAISE.length]} 🎉`;
    case "revealed":
      return `It was ${answerOf(currentQuestion(state))}. You'll get the next one!`;
  }
}
