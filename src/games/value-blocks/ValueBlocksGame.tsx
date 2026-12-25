"use client";

import { Fragment } from "react";
import { GameFlow } from "@/components/game/GameFlow";
import type { LevelId } from "@/components/game/levels";
import { LevelSetup } from "@/components/game/LevelSetup";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import { rewardFor } from "./logic/config";
import { answersFor } from "./logic/questions";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";

/** Value Blocks: write hundreds, tens and ones blocks as a sum, e.g. 200 + 30 + 4 = 234. */
export function ValueBlocksGame() {
  return (
    <GameFlow<LevelId, RoundResult>
      defaultSettings="easy"
      rewardFor={rewardFor}
      setup={(initial, onStart) => (
        <LevelSetup initial={initial} onStart={onStart} rewardFor={rewardFor} />
      )}
      play={(level, onFinish, onQuit) => <PlayScreen level={level} onFinish={onFinish} onQuit={onQuit} />}
      results={(_, { questions, outcomes, boxOutcomes, starts }, award, onPlayAgain, onChangeGame) => (
        <RoundResults
          outcomes={outcomes}
          award={award}
          review={questions
            .map((q, i) => ({ q, i }))
            .filter(({ i }) => outcomes[i] !== "first-try")
            .map(({ q, i }) => {
              const answers = answersFor(q);
              return answers.map((value, j) => {
                const missed = boxOutcomes[starts[i] + j] !== "first-try";
                return (
                  <Fragment key={j}>
                    {j > 0 && (j === answers.length - 1 ? " = " : " + ")}
                    {missed ? <Answer>{value}</Answer> : value}
                  </Fragment>
                );
              });
            })}
          onPlayAgain={onPlayAgain}
          onChangeGame={onChangeGame}
        />
      )}
    />
  );
}
