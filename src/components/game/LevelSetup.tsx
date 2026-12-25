import { useState } from "react";
import { ChoiceTile } from "@/components/ChoiceTile";
import { Button } from "@/components/ui/button";
import type { Reward } from "@/lib/coins/wallet";
import { LevelNumber } from "./LevelNumber";
import { LEVEL_ORDER, type LevelId } from "./levels";
import { RewardBadge, RewardNote } from "./RewardBadge";

type LevelSetupProps = {
  initial: LevelId;
  onStart: (level: LevelId) => void;
  /** What each level pays. */
  rewardFor: (level: LevelId) => Reward;
  heading?: string;
};

/** A setup screen that only asks how tricky. */
export function LevelSetup({
  initial,
  onStart,
  rewardFor,
  heading = "Pick a level",
}: LevelSetupProps) {
  const [level, setLevel] = useState(initial);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">{heading}</h2>
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          {LEVEL_ORDER.map((id) => (
            <ChoiceTile
              key={id}
              selected={level === id}
              onClick={() => setLevel(id)}
            >
              <span className="text-lg font-bold">Level</span>
              <LevelNumber level={id} className="text-6xl" />
              <RewardBadge reward={rewardFor(id)} />
            </ChoiceTile>
          ))}
        </div>
      </section>

      <RewardNote reward={rewardFor(level)} />

      <Button
        size="lg"
        className="h-16 rounded-full text-2xl font-bold shadow-md"
        onClick={() => onStart(level)}
      >
        Start!
      </Button>
    </div>
  );
}
