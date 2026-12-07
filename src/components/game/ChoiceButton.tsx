import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { canAnswer, currentAnswer, matches, type QuizState } from "@/lib/quiz";
import { cn } from "@/lib/utils";

type ChoiceButtonProps = {
  state: QuizState;
  value: string;
  onChoose: (value: string) => void;
  className?: string;
  children: ReactNode;
};

/** A big answer button for multiple-choice games; turns green / red once picked. */
export function ChoiceButton({ state, value, onChoose, className, children }: ChoiceButtonProps) {
  const answering = canAnswer(state);
  const picked = state.input === value && state.phase !== "answering";
  const isAnswer = matches(value, currentAnswer(state));
  const showRight = !answering && isAnswer;
  const showWrong = picked && !isAnswer;

  return (
    <Button
      variant="outline"
      aria-pressed={picked}
      disabled={!answering && !showRight}
      onClick={() => onChoose(value)}
      className={cn(
        "h-auto rounded-2xl border-4 py-4 text-3xl font-bold tabular-nums whitespace-normal md:text-4xl",
        showRight && "border-emerald-400 bg-emerald-50 text-emerald-600 disabled:opacity-100",
        showWrong && "animate-shake border-rose-400 bg-rose-50 text-rose-500",
        className,
      )}
    >
      {children}
    </Button>
  );
}
