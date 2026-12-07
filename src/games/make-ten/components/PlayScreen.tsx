import { useReducer, useRef, useState } from "react";
import { AnswerBox } from "@/components/game/AnswerBox";
import { numberPadKey, quizPrimaryAction, useCorrectPop, useGameKeys } from "@/components/game/hooks";
import { PlayLayout } from "@/components/game/PlayLayout";
import { QuizActionButton } from "@/components/game/QuizActionButton";
import { RoundHeader } from "@/components/game/RoundHeader";
import { NumberPad } from "@/components/NumberPad";
import { canAnswer, createQuiz, quizReducer, type QuizOutcome, type QuizState } from "@/lib/quiz";
import { MAX_INPUT_DIGITS, MAX_TRIES, type Target } from "../logic/config";
import { generateRound, type Question } from "../logic/questions";
import { Frame } from "./Frame";

export type RoundResult = { questions: Question[]; outcomes: QuizOutcome[] };

type PlayScreenProps = {
  target: Target;
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
};

const PRAISE = ["Great job!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Nailed it!"];

export function PlayScreen({ target, onFinish, onQuit }: PlayScreenProps) {
  const [questions] = useState(() => generateRound(target));
  const [state, dispatch] = useReducer(quizReducer, questions, (qs) =>
    createQuiz(
      qs.map((q) => q.answer),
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
          settingsLabel={`Make ${target}`}
          onQuit={onQuit}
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
      <div
        role="group"
        aria-label={`${question.part} plus what makes ${target}?`}
        className="flex items-center justify-center gap-[0.3em] text-[clamp(2rem,9vw,4rem)] leading-none font-bold tabular-nums"
      >
        <span className="text-violet-600">{question.part}</span>
        <span className="text-muted-foreground">+</span>
        <AnswerBox
          ref={boxRef}
          input={state.input}
          answer={String(question.answer)}
          phase={state.phase}
          tries={state.tries}
        />
        <span className="text-muted-foreground">=</span>
        <span>{target}</span>
      </div>
      <Frame target={target} part={question.part} showPartner={!canAnswer(state)} />
    </PlayLayout>
  );
}

function feedback(state: QuizState, q: Question): string {
  switch (state.phase) {
    case "answering":
      return state.tries > 0 ? "One more try! Count the empty spaces." : `What goes with ${q.part} to make ${q.target}?`;
    case "wrong":
      return "Not quite. Try again!";
    case "correct":
      return `${PRAISE[state.index % PRAISE.length]} ${q.part} + ${q.answer} = ${q.target} 🎉`;
    case "revealed":
      return `It was ${q.answer}: ${q.part} + ${q.answer} = ${q.target}.`;
  }
}
