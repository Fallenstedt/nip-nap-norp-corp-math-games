"use client";

import { GameFlow } from "@/components/game/GameFlow";
import type { LevelId } from "@/components/game/levels";
import { LevelSetup } from "@/components/game/LevelSetup";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import { parityOf } from "./logic/questions";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";

/** Odd or Even: sort each number as odd or even. */
export function OddOrEvenGame() {
  return (
    <GameFlow<LevelId, RoundResult>
      defaultSettings="easy"
      setup={(initial, onStart) => (
        <LevelSetup
          initial={initial}
          onStart={onStart}
        />
      )}
      play={(level, onFinish, onQuit) => <PlayScreen level={level} onFinish={onFinish} onQuit={onQuit} />}
      results={(_, { numbers, outcomes }, onPlayAgain, onChangeGame) => (
        <RoundResults
          outcomes={outcomes}
          review={numbers
            .filter((_, i) => outcomes[i] !== "first-try")
            .map((n) => (
              <>
                {n} is <Answer>{parityOf(n)}</Answer>
              </>
            ))}
          onPlayAgain={onPlayAgain}
          onChangeGame={onChangeGame}
        />
      )}
    />
  );
}
