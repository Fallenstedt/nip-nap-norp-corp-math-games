"use client";

import { useLayoutEffect, useState } from "react";
import { earnCoins, type Award } from "@/lib/coins/use-coins";
import { rewardFor } from "./logic/config";
import type { GameSettings, Outcome } from "./logic/types";
import { PlayScreen } from "./components/PlayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { SetupScreen } from "./components/SetupScreen";

type Screen =
  | { name: "setup" }
  | { name: "play"; round: number }
  | { name: "results"; sequence: number[]; outcomes: Outcome[]; award: Award };

const DEFAULT_SETTINGS: GameSettings = { countBy: 2 };

/**
 * Skip Counting: pick a number and count by it (2, 4, 6, 8…).
 * Moves between three screens: setup → play → results.
 */
export function SkipCountingGame() {
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [screen, setScreen] = useState<Screen>({ name: "setup" });
  const [roundCount, setRoundCount] = useState(0);

  // With Cache Components, Next.js hides this page with <Activity> on navigation
  // instead of unmounting it, so state would survive leaving and coming back.
  // Go back to setup when hidden, so each visit starts with picking a number
  // (the last-chosen settings are kept as the defaults).
  useLayoutEffect(() => {
    return () => setScreen({ name: "setup" });
  }, []);

  function show(next: Screen) {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }

  function startRound(next: GameSettings = settings) {
    setSettings(next);
    setRoundCount((n) => n + 1);
    show({ name: "play", round: roundCount + 1 });
  }

  switch (screen.name) {
    case "setup":
      return <SetupScreen initial={settings} onStart={startRound} />;

    case "play":
      return (
        <PlayScreen
          // A new key starts a fresh round.
          key={screen.round}
          settings={settings}
          onFinish={(sequence, outcomes) =>
            show({ name: "results", sequence, outcomes, award: earnCoins(rewardFor(settings), outcomes) })
          }
          onQuit={() => show({ name: "setup" })}
        />
      );

    case "results":
      return (
        <ResultsScreen
          countBy={settings.countBy}
          sequence={screen.sequence}
          outcomes={screen.outcomes}
          award={screen.award}
          onPlayAgain={() => startRound()}
          onChangeGame={() => show({ name: "setup" })}
        />
      );
  }
}
