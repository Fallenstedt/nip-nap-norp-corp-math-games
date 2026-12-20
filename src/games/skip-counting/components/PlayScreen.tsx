import { useEffect, useReducer, useRef } from "react";
import { NumberPad } from "@/components/NumberPad";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { celebrate, preloadCelebrations } from "@/lib/celebrate";
import { createRound, previousNumber, roundReducer, type RoundState } from "../logic/round";
import { sequenceFor } from "../logic/sequence";
import type { GameSettings, Outcome } from "../logic/types";
import { NumberTrack } from "./NumberTrack";
import { plural } from "./styles";

type PlayScreenProps = {
  settings: GameSettings;
  onFinish: (sequence: number[], outcomes: Outcome[]) => void;
  onQuit: () => void;
};

const PRAISE = ["Great job!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Nailed it!"];

export function PlayScreen({ settings, onFinish, onQuit }: PlayScreenProps) {
  const [state, dispatch] = useReducer(roundReducer, settings, (s) =>
    createRound(s.countBy, sequenceFor(s.countBy)),
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const total = state.sequence.length;
  const done = state.phase === "done";

  function primaryAction() {
    if (done) onFinish(state.sequence, state.outcomes);
    else dispatch({ type: "submit" });
  }

  useEffect(preloadCelebrations, []);

  // Small confetti pop from each number counted right.
  const finished = state.outcomes.length;
  const lastOutcome = state.outcomes.at(-1);
  useEffect(() => {
    if (!lastOutcome || lastOutcome === "revealed") return;
    const cell = trackRef.current?.querySelector(`[data-step="${finished - 1}"]`);
    celebrate("correct", { from: cell, intensity: 0.6 });
  }, [finished, lastOutcome]);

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
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
      <section className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-lg font-bold">{done ? "All done!" : `Number ${state.index + 1} of ${total}`}</p>
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={onQuit}>
              By {plural(settings.countBy)}
              <span className="sr-only">: change number</span>
            </Button>
          </div>
          <Progress value={(finished / total) * 100} className="h-3" aria-label="Round progress" />
        </div>

        <Card className="items-center gap-4 px-3 py-5 sm:gap-5 sm:px-6 sm:py-8">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Count by <span className="text-primary">{plural(settings.countBy)}</span>!
          </h2>
          <NumberTrack
            ref={trackRef}
            countBy={settings.countBy}
            sequence={state.sequence}
            outcomes={state.outcomes}
            index={state.index}
            input={state.input}
            phase={state.phase}
            tries={state.tries}
          />
          <p aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
            {feedback(state)}
          </p>
        </Card>
      </section>

      <section className="mx-auto flex w-full max-w-sm flex-col gap-2 sm:gap-3 md:max-w-md">
        <NumberPad
          disabled={done}
          onDigit={(digit) => dispatch({ type: "digit", digit })}
          onBackspace={() => dispatch({ type: "backspace" })}
          onClear={() => dispatch({ type: "clear" })}
        />
        <Button
          size="lg"
          className="h-16 rounded-2xl text-2xl font-bold shadow-md short:h-14 md:h-20 md:text-3xl"
          disabled={!done && (state.input === "" || state.phase === "wrong")}
          onClick={primaryAction}
        >
          {done ? "Finish! 🎉" : "Not sure? Check ✓"}
        </Button>
      </section>
    </div>
  );
}

function feedback(state: RoundState): string {
  const { countBy, index, sequence, tries, outcomes } = state;
  const hint =
    index === 0 ? `Counting by ${plural(countBy)} starts at ${countBy}.` : `What's ${previousNumber(state)} + ${countBy}?`;

  switch (state.phase) {
    case "done":
      return `You counted all the way to ${sequence.at(-1)}! 🎉`;
    case "wrong":
      return `Not quite. ${hint}`;
    case "answering":
      if (tries > 0) return `One more try! ${hint}`;
      if (index === 0) return "What's the first number?";
      if (outcomes.at(-1) === "revealed") return `It was ${sequence[index - 1]}. Keep going!`;
      return `${PRAISE[index % PRAISE.length]} What comes next?`;
  }
}
