import type { Ref } from "react";
import { cn } from "@/lib/utils";
import { OPERATIONS } from "../logic/config";
import { answerOf } from "../logic/questions";
import type { Phase } from "../logic/round";
import type { Question, Slot } from "../logic/types";
import { OPERATION_STYLES } from "./styles";

type EquationProps = {
  question: Question;
  input: string;
  phase: Phase;
  /** Bumps on each wrong guess so the shake animation replays. */
  attempt: number;
  /** Points at the mystery box (used as the confetti origin). */
  mysteryRef?: Ref<HTMLDivElement>;
};

export function Equation({ question, input, phase, attempt, mysteryRef }: EquationProps) {
  const op = OPERATIONS[question.operation];

  const renderSlot = (slot: Slot) =>
    slot === question.hidden ? (
      <MysteryBox key={`${slot}-${attempt}`} ref={mysteryRef} question={question} input={input} phase={phase} />
    ) : (
      <span>{question[slot]}</span>
    );

  return (
    <div
      role="group"
      aria-label={spokenEquation(question)}
      className="flex items-center justify-center gap-[0.3em] text-[clamp(2rem,9vw,4rem)] leading-none font-bold tabular-nums"
    >
      {renderSlot("left")}
      <span className={OPERATION_STYLES[question.operation].text} aria-hidden>
        {op.symbol}
      </span>
      {renderSlot("right")}
      <span className="text-muted-foreground" aria-hidden>
        =
      </span>
      {renderSlot("result")}
    </div>
  );
}

type MysteryBoxProps = Omit<EquationProps, "attempt" | "mysteryRef"> & { ref?: Ref<HTMLDivElement> };

function MysteryBox({ question, input, phase, ref }: MysteryBoxProps) {
  const shown = phase === "revealed" ? String(answerOf(question)) : input;

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "grid min-w-[2.2em] place-items-center rounded-2xl border-4 px-[0.25em] py-[0.15em] transition-colors",
        phase === "answering" && "border-dashed border-primary bg-white text-primary",
        phase === "wrong" && "animate-shake border-rose-400 bg-rose-50 text-rose-500",
        phase === "correct" && "border-emerald-400 bg-emerald-50 text-emerald-600",
        phase === "revealed" && "border-amber-400 bg-amber-50 text-amber-600",
      )}
    >
      {shown || <span className="animate-pulse text-primary/50">?</span>}
    </div>
  );
}

function spokenEquation(question: Question): string {
  const say = (slot: Slot) => (slot === question.hidden ? "mystery number" : String(question[slot]));
  return `${say("left")} ${OPERATIONS[question.operation].spoken} ${say("right")} equals ${say("result")}`;
}
