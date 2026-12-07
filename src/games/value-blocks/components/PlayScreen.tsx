import { useEffect, useReducer, useRef, useState } from "react";
import {
  numberPadKey,
  quizPrimaryAction,
  useGameKeys,
} from "@/components/game/hooks";
import { LevelLabel } from "@/components/game/LevelNumber";
import type { LevelId } from "@/components/game/levels";
import { PlayLayout } from "@/components/game/PlayLayout";
import { QuizActionButton } from "@/components/game/QuizActionButton";
import { RoundHeader } from "@/components/game/RoundHeader";
import { NumberPad } from "@/components/NumberPad";
import { celebrate, preloadCelebrations } from "@/lib/celebrate";
import {
  canAnswer,
  createQuiz,
  quizReducer,
  type QuizOutcome,
  type QuizState,
} from "@/lib/quiz";
import {
  boxStarts,
  locate,
  questionOutcomes,
  questionsDone,
} from "../logic/boxes";
import {
  AUTO_NEXT_MS,
  LEVELS,
  MAX_INPUT_DIGITS,
  MAX_TRIES,
} from "../logic/config";
import { explain, hintFor, prompt, reveal } from "../logic/hints";
import { answersFor, generateRound, type Question } from "../logic/questions";
import { Blocks } from "./Blocks";
import { SumRow } from "./SumRow";

export type RoundResult = {
  questions: Question[];
  /** One per question: the worst of its boxes. */
  outcomes: QuizOutcome[];
  /** One per box, all questions in a row; `starts` says where each question begins. */
  boxOutcomes: QuizOutcome[];
  starts: number[];
};

type PlayScreenProps = {
  level: LevelId;
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
};

const PRAISE = [
  "Great job!",
  "You got it!",
  "Awesome!",
  "Super!",
  "Brilliant!",
  "Way to go!",
  "Nailed it!",
];

export function PlayScreen({ level, onFinish, onQuit }: PlayScreenProps) {
  const [questions] = useState(() => generateRound(level));
  const [starts] = useState(() =>
    boxStarts(questions.map((q) => answersFor(q).length)),
  );
  // One quiz answer per box: every box of every question, in order.
  const [state, dispatch] = useReducer(quizReducer, questions, (qs) =>
    createQuiz(qs.flatMap(answersFor), {
      maxTries: MAX_TRIES,
      maxDigits: MAX_INPUT_DIGITS,
    }),
  );
  const boxRef = useRef<HTMLDivElement>(null);
  const { question: qi, box, boxes } = locate(starts, state.index);
  const question = questions[qi];
  const lastBox = box === boxes - 1;
  const finish = () =>
    onFinish({
      questions,
      outcomes: questionOutcomes(state.outcomes, starts),
      boxOutcomes: state.outcomes,
      starts,
    });
  const primary = () => quizPrimaryAction(state, dispatch, finish);

  // A right box moves on to the next box by itself; a finished sum waits for Next.
  const { phase, index } = state;
  useEffect(() => {
    if (phase !== "correct" || lastBox) return;
    const timer = setTimeout(() => dispatch({ type: "next" }), AUTO_NEXT_MS);
    return () => clearTimeout(timer);
  }, [phase, index, lastBox]);

  // Confetti once the whole sum is right.
  useEffect(preloadCelebrations, []);
  useEffect(() => {
    if (phase === "correct" && lastBox)
      celebrate("correct", { from: boxRef.current });
  }, [phase, index, lastBox]);

  useGameKeys((key) => {
    if (key !== "Enter") return numberPadKey(key, dispatch);
    primary();
    return true;
  });

  return (
    <PlayLayout
      header={
        <RoundHeader
          title={`Question ${qi + 1} of ${questions.length}`}
          progress={
            questionsDone(starts, state.outcomes.length) / questions.length
          }
          settingsLabel={<LevelLabel level={level} />}
          onQuit={onQuit}
        />
      }
      feedback={feedback(state, question, box, lastBox)}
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
      <h2 aria-live="polite" className="text-lg font-bold sm:text-3xl">
        {prompt(question, box, false)}
      </h2>
      <Blocks key={qi} question={question} mixed={LEVELS[level].mixed} />
      <SumRow
        question={question}
        box={box}
        done={state.outcomes.slice(starts[qi])}
        state={state}
        boxRef={boxRef}
      />
    </PlayLayout>
  );
}

function feedback(
  state: QuizState,
  q: Question,
  box: number,
  lastBox: boolean,
): string {
  switch (state.phase) {
    case "answering":
      // The question itself is the heading; after a miss, add a nudge here.
      return state.tries > 0 ? prompt(q, box, true) : "";
    case "wrong":
      return hintFor(q, box, state.input);
    case "correct":
      return lastBox
        ? `${PRAISE[state.index % PRAISE.length]} ${q.total} = ${q.parts.join(" + ")} 🎉`
        : `Yes! ${explain(q, box)}.`;
    case "revealed":
      return reveal(q, box);
  }
}
