"use client";

import { GameFlow } from "@/components/game/GameFlow";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import type { Target } from "./logic/config";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";
import { SetupScreen } from "./components/SetupScreen";

/** Make 10: find the number that goes with another to make 10 (or 20, or 100). */
export function MakeTenGame() {
  return (
    <GameFlow<Target, RoundResult>
      defaultSettings={10}
      setup={(initial, onStart) => <SetupScreen initial={initial} onStart={onStart} />}
      play={(target, onFinish, onQuit) => <PlayScreen target={target} onFinish={onFinish} onQuit={onQuit} />}
      results={(target, { questions, outcomes }, onPlayAgain, onChangeGame) => (
        <RoundResults
          outcomes={outcomes}
          review={questions
            .filter((_, i) => outcomes[i] !== "first-try")
            .map((q) => (
              <>
                {q.part} + <Answer>{q.answer}</Answer> = {target}
              </>
            ))}
          onPlayAgain={onPlayAgain}
          onChangeGame={onChangeGame}
          changeLabel="Change number"
        />
      )}
    />
  );
}
