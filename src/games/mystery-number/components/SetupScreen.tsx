import { useState } from "react";
import { ChoiceTile } from "@/components/ChoiceTile";
import { LevelNumber } from "@/components/game/LevelNumber";
import { RewardBadge, RewardNote } from "@/components/game/RewardBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LEVEL_ORDER, OPERATION_ORDER, OPERATIONS, rewardFor } from "../logic/config";
import type { GameSettings } from "../logic/types";
import { OPERATION_STYLES } from "./styles";

type SetupScreenProps = {
  initial: GameSettings;
  onStart: (settings: GameSettings) => void;
};

/** Pick what to practise and how hard, then start. */
export function SetupScreen({ initial, onStart }: SetupScreenProps) {
  const [operation, setOperation] = useState(initial.operation);
  const [level, setLevel] = useState(initial.level);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">What do you want to practice?</h2>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
          {OPERATION_ORDER.map((id) => (
            <ChoiceTile
              key={id}
              selected={operation === id}
              onClick={() => setOperation(id)}
            >
              <span
                aria-hidden
                className={cn(
                  OPERATION_STYLES[id].tile,
                  "grid size-14 place-items-center rounded-2xl text-4xl font-bold text-white",
                )}
              >
                {OPERATIONS[id].symbol}
              </span>
              <span className="text-lg font-bold">{OPERATIONS[id].label}</span>
            </ChoiceTile>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Pick a level</h2>
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          {LEVEL_ORDER.map((id) => (
            <ChoiceTile
              key={id}
              selected={level === id}
              onClick={() => setLevel(id)}
            >
              <span className="text-lg font-bold">Level</span>
              <LevelNumber level={id} className="text-6xl" />
              <RewardBadge reward={rewardFor({ operation, level: id })} />
            </ChoiceTile>
          ))}
        </div>
      </section>

      <RewardNote reward={rewardFor({ operation, level })} />

      <Button
        size="lg"
        className="h-16 rounded-full text-2xl font-bold shadow-md"
        onClick={() => onStart({ operation, level })}
      >
        Start!
      </Button>
    </div>
  );
}
