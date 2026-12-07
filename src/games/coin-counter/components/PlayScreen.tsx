import { useReducer, useRef, useState } from "react";
import { AnswerBox } from "@/components/game/AnswerBox";
import { numberPadKey, quizPrimaryAction, useCorrectPop, useGameKeys } from "@/components/game/hooks";
import { LevelLabel } from "@/components/game/LevelNumber";
import type { LevelId } from "@/components/game/levels";
import { PlayLayout } from "@/components/game/PlayLayout";
import { QuizActionButton } from "@/components/game/QuizActionButton";
import { RoundHeader } from "@/components/game/RoundHeader";
import { NumberPad } from "@/components/NumberPad";
import { canAnswer, createQuiz, quizReducer, type QuizOutcome, type QuizState } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { COINS, MAX_INPUT_DIGITS, MAX_TRIES, type CoinId } from "../logic/config";
import { generateRound, runningTotals, type Question } from "../logic/questions";
import { Coin } from "./Coin";

export type RoundResult = { questions: Question[]; outcomes: QuizOutcome[] };

type PlayScreenProps = {
  level: LevelId;
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
};

const PRAISE = ["Great counting!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Nailed it!"];

export function PlayScreen({ level, onFinish, onQuit }: PlayScreenProps) {
  const [questions] = useState(() => generateRound(level));
  const [state, dispatch] = useReducer(quizReducer, questions, (qs) =>
    createQuiz(
      qs.map((q) => q.total),
      { maxTries: MAX_TRIES, maxDigits: MAX_INPUT_DIGITS },
    ),
  );
  const boxRef = useRef<HTMLDivElement>(null);
  const question = questions[state.index];
  // After a wrong try, show the total so far under each coin as a hint.
  const showTotals = state.tries > 0 || !canAnswer(state);
  const totals = runningTotals(question.coins);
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
          settingsLabel={<LevelLabel level={level} />}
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
      <h2 className="text-xl font-bold sm:text-3xl">How much money?</h2>
      <ul
        aria-label={describeCoins(question)}
        className="flex flex-wrap items-start justify-center gap-x-1.5 gap-y-1 sm:gap-x-3 sm:gap-y-3"
      >
        {question.coins.map((coin, i) => (
          <li key={`${state.index}-${i}`} aria-hidden className="flex flex-col items-center gap-0.5 sm:gap-1">
            <Coin coin={coin} />
            <span
              className={cn(
                "text-sm font-bold text-muted-foreground tabular-nums transition-opacity",
                !showTotals && "invisible",
              )}
            >
              {totals[i]}¢
            </span>
          </li>
        ))}
      </ul>
      <div className="text-[clamp(2rem,9vw,3.5rem)] leading-none font-bold tabular-nums">
        <AnswerBox
          ref={boxRef}
          input={state.input}
          answer={String(question.total)}
          phase={state.phase}
          tries={state.tries}
          suffix="¢"
        />
      </div>
    </PlayLayout>
  );
}

/** e.g. "2 quarters, 1 dime and 3 pennies". */
function describeCoins({ coins }: Question): string {
  const counts = new Map<CoinId, number>();
  for (const coin of coins) counts.set(coin, (counts.get(coin) ?? 0) + 1);
  const parts = [...counts].map(([coin, n]) => {
    const name = COINS[coin].name;
    return `${n} ${n === 1 ? name : name === "penny" ? "pennies" : `${name}s`}`;
  });
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
}

function feedback(state: QuizState, q: Question): string {
  switch (state.phase) {
    case "answering":
      return state.tries > 0 ? "One more try! The numbers under the coins help." : "Count the big coins first!";
    case "wrong":
      return "Not quite. Look under each coin!";
    case "correct":
      return `${PRAISE[state.index % PRAISE.length]} That's ${q.total}¢. 🎉`;
    case "revealed":
      return `It was ${q.total}¢. You'll get the next one!`;
  }
}
