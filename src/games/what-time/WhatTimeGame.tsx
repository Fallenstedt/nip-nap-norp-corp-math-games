"use client";

import { GameFlow } from "@/components/game/GameFlow";
import type { LevelId } from "@/components/game/levels";
import { LevelSetup } from "@/components/game/LevelSetup";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import { formatTime, sayTime } from "./logic/time";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";

/** What Time Is It?: read an analog clock. */
export function WhatTimeGame() {
  return (
    <GameFlow<LevelId, RoundResult>
      defaultSettings="easy"
      setup={(initial, onStart) => (
        <LevelSetup initial={initial} onStart={onStart} />
      )}
      play={(level, onFinish, onQuit) => <PlayScreen level={level} onFinish={onFinish} onQuit={onQuit} />}
      results={(_, { questions, outcomes }, onPlayAgain, onChangeGame) => (
        <RoundResults
          outcomes={outcomes}
          review={questions
            .filter((_, i) => outcomes[i] !== "first-try")
            .map((q) => {
              const said = sayTime(q.time);
              const shown = formatTime(q.time);
              return (
                <>
                  <Answer>{shown}</Answer>
                  {said !== shown && <span className="text-lg text-muted-foreground"> · {said}</span>}
                </>
              );
            })}
          onPlayAgain={onPlayAgain}
          onChangeGame={onChangeGame}
        />
      )}
    />
  );
}
