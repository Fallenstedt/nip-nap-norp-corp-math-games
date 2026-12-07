import { useReducer, useRef, useState } from "react";
import { ChoiceButton } from "@/components/game/ChoiceButton";
import { quizPrimaryAction, useCorrectPop, useGameKeys } from "@/components/game/hooks";
import { LevelLabel } from "@/components/game/LevelNumber";
import type { LevelId } from "@/components/game/levels";
import { PlayLayout } from "@/components/game/PlayLayout";
import { QuizActionButton } from "@/components/game/QuizActionButton";
import { RoundHeader } from "@/components/game/RoundHeader";
import { canAnswer, createQuiz, quizReducer, type QuizOutcome, type QuizState } from "@/lib/quiz";
import { MAX_TRIES } from "../logic/config";
import { formatTime, generateRound, sayTime, type Question } from "../logic/time";
import { Clock } from "./Clock";

export type RoundResult = { questions: Question[]; outcomes: QuizOutcome[] };

type PlayScreenProps = {
  level: LevelId;
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
};

const PRAISE = ["Great job!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Nailed it!"];

export function PlayScreen({ level, onFinish, onQuit }: PlayScreenProps) {
  const [questions] = useState(() => generateRound(level));
  const [state, dispatch] = useReducer(quizReducer, questions, (qs) =>
    createQuiz(
      qs.map((q) => formatTime(q.time)),
      { maxTries: MAX_TRIES },
    ),
  );
  const clockRef = useRef<HTMLDivElement>(null);
  const question = questions[state.index];
  const finish = () => onFinish({ questions, outcomes: state.outcomes });
  const primary = () => quizPrimaryAction(state, dispatch, finish);

  useCorrectPop(state, clockRef);

  // 1–4 pick a choice; Enter goes on.
  useGameKeys((key) => {
    const choice = /^[1-9]$/.test(key) ? question.choices[Number(key) - 1] : undefined;
    if (choice) dispatch({ type: "choose", value: choice });
    else if (key === "Enter" && !canAnswer(state)) primary();
    else return false;
    return true;
  });

  return (
    <PlayLayout
      header={
        <RoundHeader
          title={`Question ${state.index + 1} of ${questions.length}`}
          progress={state.outcomes.length / questions.length}
          settingsLabel={<LevelLabel level={level} />}
          onQuit={onQuit}
        />
      }
      feedback={feedback(state, question)}
      controls={
        <>
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="What time is it?">
            {question.choices.map((choice) => (
              <ChoiceButton
                key={`${state.index}-${choice}`}
                state={state}
                value={choice}
                onChoose={(value) => dispatch({ type: "choose", value })}
                className="h-20 sm:h-24 md:h-28"
              >
                {choice}
              </ChoiceButton>
            ))}
          </div>
          <QuizActionButton state={state} onClick={primary} checkLabel="Pick a time" canCheck={false} />
        </>
      }
    >
      <h2 className="text-xl font-bold sm:text-3xl">What time is it?</h2>
      <div ref={clockRef} className="aspect-square w-[min(13rem,55vw)] short:w-44 sm:w-64">
        <Clock time={question.time} />
      </div>
      <p className="flex gap-4 text-sm font-semibold text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-4 rounded-full bg-rose-500" /> short hand: hour
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-1 w-6 rounded-full bg-sky-500" /> long hand: minutes
        </span>
      </p>
    </PlayLayout>
  );
}

function feedback(state: QuizState, q: Question): string {
  switch (state.phase) {
    case "answering":
      return "Look at the short hand first.";
    case "wrong":
      return q.time.minute === 0
        ? "Not quite. The long hand is on 12, so it's o'clock. Where's the short hand?"
        : "Not quite. Count by 5s around the clock for the long hand!";
    case "correct":
      return `${PRAISE[state.index % PRAISE.length]} It's ${sayTime(q.time)}. 🎉`;
    case "revealed":
      return `It's ${sayTime(q.time)} (${formatTime(q.time)}).`;
  }
}
