import { useReducer, useRef, useState } from "react";
import { AnswerBox } from "@/components/game/AnswerBox";
import { numberPadKey, quizPrimaryAction, useCorrectPop, useGameKeys } from "@/components/game/hooks";
import { PlayLayout } from "@/components/game/PlayLayout";
import { QuizActionButton } from "@/components/game/QuizActionButton";
import { RoundHeader } from "@/components/game/RoundHeader";
import { NumberPad } from "@/components/NumberPad";
import { canAnswer, createQuiz, quizReducer, type QuizOutcome, type QuizState } from "@/lib/quiz";
import { DEGREES_PER_LINE, MAX_INPUT_DIGITS, MAX_TRIES } from "../logic/config";
import { countUpFrom, generateRound, missKind, type Miss, type Question } from "../logic/questions";
import { Thermometer } from "./Thermometer";

export type RoundResult = { questions: Question[]; outcomes: QuizOutcome[] };

type PlayScreenProps = {
  onFinish: (result: RoundResult) => void;
};

const PRAISE = ["Great reading!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Nailed it!"];

export function PlayScreen({ onFinish }: PlayScreenProps) {
  const [questions] = useState(() => generateRound());
  const [state, dispatch] = useReducer(quizReducer, questions, (qs) =>
    createQuiz(
      qs.map((q) => q.temperature),
      { maxTries: MAX_TRIES, maxDigits: MAX_INPUT_DIGITS },
    ),
  );
  const boxRef = useRef<HTMLDivElement>(null);
  const question = questions[state.index];
  const finish = () => onFinish({ questions, outcomes: state.outcomes });
  const primary = () => quizPrimaryAction(state, dispatch, finish);

  useCorrectPop(state, boxRef);
  useGameKeys((key) => {
    if (key !== "Enter") return numberPadKey(key, dispatch);
    primary();
    return true;
  });

  return (
    <PlayLayout
      header={
        <RoundHeader
          title={`Question ${state.index + 1} of ${questions.length}`}
          progress={state.outcomes.length / questions.length}
        />
      }
      feedback={feedback(state, question)}
      controls={
        <>
          <NumberPad
            disabled={!canAnswer(state)}
            onDigit={(digit) => dispatch({ type: "digit", digit })}
            onBackspace={() => dispatch({ type: "backspace" })}
            onClear={() => dispatch({ type: "clear" })}
          />
          <QuizActionButton
            state={state}
            onClick={primary}
            canCheck={state.input !== "" && state.phase !== "wrong"}
          />
        </>
      }
    >
      <h2 className="text-xl font-bold sm:text-3xl">What temperature is it?</h2>
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
        <div className="h-[clamp(20rem,62vh,36rem)]">
          <Thermometer temperature={question.temperature} showAnswer={!canAnswer(state)} />
        </div>
        <div className="flex flex-col items-center gap-4">
          <div className="text-[clamp(2.25rem,9vw,3.5rem)] leading-none font-bold tabular-nums">
            <AnswerBox
              ref={boxRef}
              input={state.input}
              answer={String(question.temperature)}
              phase={state.phase}
              tries={state.tries}
              suffix="°"
            />
          </div>
          <LineKey />
        </div>
      </div>
    </PlayLayout>
  );
}

/** "Each line stands for 2 degrees", with a little picture of the lines. */
function LineKey() {
  return (
    <p className="flex max-w-36 items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm font-semibold sm:max-w-44 sm:text-base">
      <svg aria-hidden viewBox="0 0 16 24" className="h-8 w-5 shrink-0 stroke-foreground/60" strokeWidth="2" strokeLinecap="round">
        <line x1="2" x2="14" y1="4" y2="4" />
        <line x1="2" x2="9" y1="12" y2="12" />
        <line x1="2" x2="9" y1="20" y2="20" />
      </svg>
      <span>Each line stands for {DEGREES_PER_LINE} degrees</span>
    </p>
  );
}

const WRONG_HINT: Record<Miss, string> = {
  odd: `Each line is ${DEGREES_PER_LINE} degrees, so the answer is an even number. Try again!`,
  close: "So close! Check the last line.",
  other: "Not quite. Try again!",
};

function feedback(state: QuizState, q: Question): string {
  const t = q.temperature;
  switch (state.phase) {
    case "answering":
      return state.tries > 0
        ? `Find the number below the red line, then count up by ${DEGREES_PER_LINE}s.`
        : "Where does the red line stop?";
    case "wrong":
      return WRONG_HINT[missKind(t, state.input)];
    case "correct":
      return `${PRAISE[state.index % PRAISE.length]} It's ${t}°! 🎉`;
    case "revealed": {
      const steps = countUpFrom(t);
      return steps.length > 1 ? `It was ${t}°. ${steps.join(", ")}.` : `It was ${t}°. The number is right there!`;
    }
  }
}
