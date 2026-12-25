"use client";

import { GameFlow } from "@/components/game/GameFlow";
import type { LevelId } from "@/components/game/levels";
import { LevelSetup } from "@/components/game/LevelSetup";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import { COINS, rewardFor } from "./logic/config";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";

/** Coin Counter: add up a handful of coins. */
export function CoinCounterGame() {
  return (
    <GameFlow<LevelId, RoundResult>
      defaultSettings="easy"
      rewardFor={rewardFor}
      setup={(initial, onStart) => (
        <LevelSetup
          initial={initial}
          onStart={onStart}
          rewardFor={rewardFor}
        />
      )}
      play={(level, onFinish, onQuit) => <PlayScreen level={level} onFinish={onFinish} onQuit={onQuit} />}
      results={(_, { questions, outcomes }, award, onPlayAgain, onChangeGame) => (
        <RoundResults
          outcomes={outcomes}
          award={award}
          review={questions
            .filter((_, i) => outcomes[i] !== "first-try")
            .map((q) => (
              <>
                {q.coins.map((c) => COINS[c].value).join(" + ")} = <Answer>{q.total}¢</Answer>
              </>
            ))}
          onPlayAgain={onPlayAgain}
          onChangeGame={onChangeGame}
        />
      )}
    />
  );
}
