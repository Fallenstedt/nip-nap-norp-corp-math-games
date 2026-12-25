"use client";

import { useLayoutEffect, useState } from "react";
import { earnCoins, type Award } from "@/lib/coins/use-coins";
import { rewardFor } from "./logic/config";
import type { GameSettings, Outcome, Question } from "./logic/types";
import { PlayScreen } from "./components/PlayScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { SetupScreen } from "./components/SetupScreen";

type Screen =
  | { name: "setup" }
  | { name: "play"; round: number }
  | { name: "results"; questions: Question[]; outcomes: Outcome[]; award: Award };

const DEFAULT_SETTINGS: GameSettings = { operation: "add", level: "easy" };

/**
 * Mystery Number: one number in `x ○ y = z` is hidden — find it!
 * Moves between three screens: setup → play → results.
 */
export function MysteryNumberGame() {
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [screen, setScreen] = useState<Screen>({ name: "setup" });
  const [roundCount, setRoundCount] = useState(0);

  // With Cache Components, Next.js hides this page with <Activity> on navigation
  // instead of unmounting it, so state would survive leaving and coming back.
  // Go back to setup when hidden, so each visit starts with picking a level
  // (the last-chosen settings are kept as the defaults).
  useLayoutEffect(() => {
    return () => setScreen({ name: "setup" });
  }, []);

  function show(next: Screen) {
    setScreen(next);
    // Each screen starts at the top (Start! sits at the bottom of the setup screen).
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
          // A new key gives a fresh set of questions each round.
          key={screen.round}
          settings={settings}
          onFinish={(questions, outcomes) =>
            show({ name: "results", questions, outcomes, award: earnCoins(rewardFor(settings), outcomes) })
          }
          onQuit={() => show({ name: "setup" })}
        />
      );

    case "results":
      return (
        <ResultsScreen
          questions={screen.questions}
          outcomes={screen.outcomes}
          award={screen.award}
          onPlayAgain={() => startRound()}
          onChangeGame={() => show({ name: "setup" })}
        />
      );
  }
}
