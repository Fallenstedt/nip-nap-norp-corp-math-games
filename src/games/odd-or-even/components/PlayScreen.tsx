import { useEffect, useReducer, useRef, useState } from "react";
import { ChoiceButton } from "@/components/game/ChoiceButton";
import { quizPrimaryAction, useCorrectPop, useGameKeys } from "@/components/game/hooks";
import { LevelLabel } from "@/components/game/LevelNumber";
import type { LevelId } from "@/components/game/levels";
import { PlayLayout } from "@/components/game/PlayLayout";
import { QuizActionButton } from "@/components/game/QuizActionButton";
import { RoundHeader } from "@/components/game/RoundHeader";
import { canAnswer, createQuiz, isLastQuestion, quizReducer, type QuizOutcome, type QuizState } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { AUTO_NEXT_MS, LEVELS, MAX_TRIES, STREAK_FROM } from "../logic/config";
import { currentStreak, generateRound, parityOf, type Parity } from "../logic/questions";
import { Dots } from "./Dots";

export type RoundResult = { numbers: number[]; outcomes: QuizOutcome[] };

type PlayScreenProps = {
  level: LevelId;
  onFinish: (result: RoundResult) => void;
  onQuit: () => void;
};

const CHOICES: { value: Parity; label: string; key: string }[] = [
  { value: "odd", label: "Odd", key: "o" },
  { value: "even", label: "Even", key: "e" },
];

export function PlayScreen({ level, onFinish, onQuit }: PlayScreenProps) {
  const [numbers] = useState(() => generateRound(level));
  const [state, dispatch] = useReducer(quizReducer, numbers, (ns) =>
    createQuiz(ns.map(parityOf), { maxTries: MAX_TRIES }),
  );
  const numberRef = useRef<HTMLParagraphElement>(null);
  const n = numbers[state.index];
  const { dots } = LEVELS[level];
  const streak = currentStreak(state.outcomes);
  const finish = () => onFinish({ numbers, outcomes: state.outcomes });
  const primary = () => quizPrimaryAction(state, dispatch, finish);

  useCorrectPop(state, numberRef);

  // Keep it snappy: after a right answer, move on by itself.
  const { phase, index } = state;
  const last = isLastQuestion(state);
  useEffect(() => {
    if (phase !== "correct" || last) return;
    const timer = setTimeout(() => dispatch({ type: "next" }), AUTO_NEXT_MS);
    return () => clearTimeout(timer);
  }, [phase, index, last]);

  // O / E pick an answer; Enter goes on.
  useGameKeys((key) => {
    const choice = CHOICES.find((c) => c.key === key.toLowerCase());
    if (choice) dispatch({ type: "choose", value: choice.value });
    else if (key === "Enter" && !canAnswer(state)) primary();
    else return false;
    return true;
  });

  return (
    <PlayLayout
      header={
        <RoundHeader
          title={`Number ${state.index + 1} of ${numbers.length}`}
          progress={state.outcomes.length / numbers.length}
          settingsLabel={<LevelLabel level={level} />}
          onQuit={onQuit}
        />
      }
      feedback={feedback(state, n, dots)}
      controls={
        <>
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="Odd or even?">
            {CHOICES.map((c) => (
              <ChoiceButton
                key={c.value}
                state={state}
                value={c.value}
                onChoose={(value) => dispatch({ type: "choose", value })}
                className="h-28 text-4xl md:h-36 md:text-5xl"
              >
                {c.label}
              </ChoiceButton>
            ))}
          </div>
          <QuizActionButton state={state} onClick={primary} checkLabel="Odd or even?" canCheck={false} />
        </>
      }
    >
      <p
        ref={numberRef}
        className={cn(
          "text-[clamp(4rem,18vw,7rem)] leading-none font-bold tabular-nums transition-colors",
          state.phase === "correct" && "text-emerald-600",
          state.phase === "revealed" && "text-amber-600",
        )}
      >
        {n}
      </p>
      {dots && <Dots key={state.index} n={n} showLeftover={!canAnswer(state)} />}
      <p className={cn("min-h-7 text-lg font-bold text-amber-600", streak < STREAK_FROM && "invisible")}>
        ⭐ {streak} in a row!
      </p>
    </PlayLayout>
  );
}

function feedback(state: QuizState, n: number, dots: boolean): string {
  const parity = parityOf(n);
  const why = dots
    ? parity === "even"
      ? "Every dot has a partner."
      : "One dot is left over."
    : `It ends in ${n % 10}.`;

  switch (state.phase) {
    case "answering":
    case "wrong":
      return dots ? "Can every dot find a partner?" : "Look at the last digit!";
    case "correct":
      return `Yes, ${n} is ${parity}! ${why}`;
    case "revealed":
      return `${n} is ${parity}. ${why}`;
  }
}
