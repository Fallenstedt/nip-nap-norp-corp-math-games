import type { Ref } from "react";
import { cn } from "@/lib/utils";
import type { QuizPhase } from "@/lib/quiz";

type AnswerBoxProps = {
  input: string;
  /** Shown once the answer is revealed. */
  answer: string;
  phase: QuizPhase;
  /** Bumps on each wrong guess so the shake animation replays. */
  tries: number;
  /** Text after the number, e.g. "¢". */
  suffix?: string;
  ref?: Ref<HTMLDivElement>;
};

/** The box the player types into; changes colour as they answer. */
export function AnswerBox({
  input,
  answer,
  phase,
  tries,
  suffix,
  ref,
}: AnswerBoxProps) {
  const shown = phase === "revealed" ? answer : input;
  return (
    <div
      key={tries}
      ref={ref}
      aria-hidden
      className={cn(
        "grid min-w-[2.2em] place-items-center rounded-2xl border-4 px-[0.25em] py-[0.15em] transition-colors",
        phase === "answering" &&
          "border-dashed border-primary bg-white text-primary",
        phase === "wrong" &&
          "animate-shake border-rose-400 bg-rose-50 text-rose-500",
        phase === "correct" &&
          "border-emerald-400 bg-emerald-50 text-emerald-600",
        phase === "revealed" && "border-amber-400 bg-amber-50 text-amber-600",
      )}
    >
      <span>
        {shown || <span className="animate-pulse text-primary/50">?</span>}
        {suffix && shown && <span>{suffix}</span>}
      </span>
    </div>
  );
}
