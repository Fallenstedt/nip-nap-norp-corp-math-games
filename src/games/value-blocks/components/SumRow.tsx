import { Fragment, type Ref } from "react";
import { AnswerBox } from "@/components/game/AnswerBox";
import type { QuizOutcome, QuizState } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { boxKind } from "../logic/hints";
import { answersFor, type Question } from "../logic/questions";
import { PLACE_LOOK } from "./styles";

type SumRowProps = {
  question: Question;
  /** The box being filled in. */
  box: number;
  /** How each earlier box of this question went. */
  done: QuizOutcome[];
  state: QuizState;
  boxRef: Ref<HTMLDivElement>;
};

/** [200] + [30] + [4] = [234], filled left to right. A coloured bar ties each box to its blocks. */
export function SumRow({ question, box, done, state, boxRef }: SumRowProps) {
  const answers = answersFor(question);

  return (
    <div
      aria-hidden
      className="flex flex-wrap items-center justify-center gap-x-[0.2em] gap-y-4 pb-2 text-[clamp(1.5rem,6vw,2.25rem)] leading-none font-bold tabular-nums"
    >
      {answers.map((value, j) => {
        const kind = boxKind(question, j);
        const answer = String(value);
        return (
          <Fragment key={j}>
            {j > 0 && <span className="text-muted-foreground">{j === answers.length - 1 ? "=" : "+"}</span>}
            <div className="relative">
              {j < box ? (
                <AnswerBox input={answer} answer={answer} phase={done[j] === "revealed" ? "revealed" : "correct"} tries={0} />
              ) : j === box ? (
                <AnswerBox ref={boxRef} input={state.input} answer={answer} phase={state.phase} tries={state.tries} />
              ) : (
                <EmptyBox />
              )}
              {kind !== "total" && (
                <span className={cn("absolute inset-x-[0.3em] -bottom-2 h-1.5 rounded-full", PLACE_LOOK[kind].bar)} />
              )}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}

/** A box that isn't being filled in yet. Same size as an AnswerBox. */
function EmptyBox() {
  return (
    <div className="grid min-w-[2.2em] place-items-center rounded-2xl border-4 border-dashed border-muted-foreground/25 px-[0.25em] py-[0.15em]">
      <span className="invisible">0</span>
    </div>
  );
}
