import { useState } from "react";
import { ChoiceTile } from "@/components/ChoiceTile";
import { RewardBadge, RewardNote } from "@/components/game/RewardBadge";
import { Button } from "@/components/ui/button";
import { rewardFor, TARGETS, type Target } from "../logic/config";

type SetupScreenProps = {
  initial: Target;
  onStart: (target: Target) => void;
};

export function SetupScreen({ initial, onStart }: SetupScreenProps) {
  const [target, setTarget] = useState(initial);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">What number do you want to make?</h2>
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          {TARGETS.map((t) => (
            <ChoiceTile key={t} selected={target === t} onClick={() => setTarget(t)}>
              <span className="text-lg font-bold">Make</span>
              <span className="text-5xl font-bold text-primary">{t}</span>
              <RewardBadge reward={rewardFor(t)} />
            </ChoiceTile>
          ))}
        </div>
      </section>

      <RewardNote reward={rewardFor(target)} />

      <Button size="lg" className="h-16 rounded-full text-2xl font-bold shadow-md" onClick={() => onStart(target)}>
        Start!
      </Button>
    </div>
  );
}
