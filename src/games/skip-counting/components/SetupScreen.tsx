import { useState } from "react";
import { ChoiceTile } from "@/components/ChoiceTile";
import { RewardBadge, RewardNote } from "@/components/game/RewardBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { COUNT_BY_CHOICES, rewardFor, STEPS } from "../logic/config";
import { multiplesOf } from "../logic/sequence";
import type { GameSettings } from "../logic/types";
import { COUNT_BY_COLORS, plural } from "./styles";

type SetupScreenProps = {
  initial: GameSettings;
  onStart: (settings: GameSettings) => void;
};

/** Pick a number to count by, then start. */
export function SetupScreen({ initial, onStart }: SetupScreenProps) {
  const [countBy, setCountBy] = useState(initial.countBy);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">What do you want to count by?</h2>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 sm:gap-5">
          {COUNT_BY_CHOICES.map((n, i) => (
            <ChoiceTile key={n} selected={countBy === n} onClick={() => setCountBy(n)} className="min-h-0 gap-1 p-3 sm:min-h-0 sm:p-4">
              <span
                aria-hidden
                className={cn(
                  COUNT_BY_COLORS[i % COUNT_BY_COLORS.length],
                  "grid size-12 place-items-center rounded-2xl text-3xl font-bold text-white",
                )}
              >
                {n}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums sm:text-sm">
                <span className="sr-only">Count by {n}: </span>
                {multiplesOf(n, 3).join(", ")}…
              </span>
              <RewardBadge reward={rewardFor({ countBy: n })} />
            </ChoiceTile>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <p className="text-center text-xl font-semibold" aria-live="polite">
          Count by <span className="text-primary">{plural(countBy)}</span> all the way to{" "}
          <span className="text-primary tabular-nums">{countBy * STEPS}</span>!
        </p>
        <RewardNote reward={rewardFor({ countBy })} />
      </div>

      <Button
        size="lg"
        className="h-16 rounded-full text-2xl font-bold shadow-md"
        onClick={() => onStart({ countBy })}
      >
        Start counting!
      </Button>
    </div>
  );
}
