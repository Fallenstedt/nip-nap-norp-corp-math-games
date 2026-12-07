"use client";

import { GameFlow } from "@/components/game/GameFlow";
import type { LevelId } from "@/components/game/levels";
import { LevelSetup } from "@/components/game/LevelSetup";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import { COINS } from "./logic/config";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";

/** Coin Counter: add up a handful of coins. */
export function CoinCounterGame() {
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
      results={(_, { questions, outcomes }, onPlayAgain, onChangeGame) => (
        <RoundResults
          outcomes={outcomes}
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
