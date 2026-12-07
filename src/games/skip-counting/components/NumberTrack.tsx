import type { Ref } from "react";
import { cn } from "@/lib/utils";
import type { Phase } from "../logic/round";
import type { Outcome } from "../logic/types";
import { OUTCOME_STYLES, plural } from "./styles";

type NumberTrackProps = {
  countBy: number;
  sequence: number[];
  outcomes: Outcome[];
  /** The spot being answered now. */
  index: number;
  input: string;
  phase: Phase;
  /** Bumps on each wrong guess so the shake animation replays. */
  tries: number;
  ref?: Ref<HTMLDivElement>;
};

/**
 * The path of numbers, six to a row: counted numbers are filled in, the
 * current spot shows what the player is typing, and the rest wait empty.
 * Each cell has `data-step` so the play screen can burst confetti from it.
 */
export function NumberTrack({ countBy, sequence, outcomes, index, input, phase, tries, ref }: NumberTrackProps) {
  const counted = sequence.slice(0, outcomes.length);
  const label = counted.length
    ? `Counting by ${plural(countBy)}: ${counted.join(", ")}`
    : `Counting by ${plural(countBy)}`;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className="grid w-full grid-cols-6 gap-1.5 text-[clamp(1.1rem,5vw,1.9rem)] leading-none font-bold tabular-nums sm:gap-2"
    >
      {sequence.map((n, i) => {
        const outcome = outcomes[i];
        const current = i === index && phase !== "done";
        const status = outcome ? "done" : current ? "current" : "todo";

        return (
          <div
            // Remount when a spot changes, so its animation plays.
            key={`${i}-${status}-${current ? tries : 0}`}
            data-step={i}
            aria-hidden
            className={cn(
              "grid h-[1.9em] place-items-center rounded-xl sm:h-[2.3em] border-4 transition-colors",
              outcome && cn(OUTCOME_STYLES[outcome].cell, "animate-in zoom-in-50 duration-300"),
              current && phase === "answering" && "border-dashed border-primary bg-white text-primary shadow-md",
              current && phase === "wrong" && "animate-shake border-rose-400 bg-rose-50 text-rose-500",
              status === "todo" && "border-dashed border-muted-foreground/20 bg-muted/40",
            )}
          >
            {outcome ? n : current ? input || <span className="animate-pulse text-primary/50">?</span> : null}
          </div>
        );
      })}
    </div>
  );
}
