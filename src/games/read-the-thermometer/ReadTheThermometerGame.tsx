"use client";

import { useRouter } from "next/navigation";
import { GameFlow } from "@/components/game/GameFlow";
import { Answer, RoundResults } from "@/components/game/RoundResults";
import { REWARD } from "./logic/config";
import { countUpFrom } from "./logic/questions";
import { PlayScreen, type RoundResult } from "./components/PlayScreen";

/** Read the Thermometer: each line is 2 degrees; type the temperature. No levels: it starts straight away. */
export function ReadTheThermometerGame() {
  const router = useRouter();

  return (
    <GameFlow<null, RoundResult>
      defaultSettings={null}
      rewardFor={() => REWARD}
      play={(_, onFinish) => <PlayScreen onFinish={onFinish} />}
      results={(_, { questions, outcomes }, award, onPlayAgain) => (
        <RoundResults
          outcomes={outcomes}
          award={award}
          review={questions
            .filter((_, i) => outcomes[i] !== "first-try")
            .map((q) => {
              const steps = countUpFrom(q.temperature);
              return (
                <>
                  <Answer>{q.temperature}°</Answer>
                  {steps.length > 1 && <span className="text-lg text-muted-foreground"> · {steps.join(", ")}</span>}
                </>
              );
            })}
          onPlayAgain={onPlayAgain}
          onChangeGame={() => router.push("/games")}
        />
      )}
    />
  );
}
