import { Fragment, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { earnCoins, type Award } from "@/lib/coins/use-coins";
import type { Reward } from "@/lib/coins/wallet";
import type { QuizOutcome } from "@/lib/quiz";

type Screen<R> = { name: "setup" } | { name: "play" } | { name: "results"; result: R; award: Award };

type GameFlowProps<S, R> = {
  defaultSettings: S;
  /** What a round pays, if enough answers are right. */
  rewardFor: (settings: S) => Reward;
  /** Leave out for a game with nothing to pick: it starts straight on a round. */
  setup?: (initial: S, onStart: (settings: S) => void) => ReactNode;
  /** Rendered fresh for every round. */
  play: (settings: S, onFinish: (result: R) => void, onQuit: () => void) => ReactNode;
  results: (settings: S, result: R, award: Award, onPlayAgain: () => void, onChangeGame: () => void) => ReactNode;
};

/**
 * The setup → play → results flow every game uses. `S` is the game's
 * settings and `R` is whatever its play screen hands to its results screen.
 * The `outcomes` in it decide whether the round pays coins.
 * Without `setup`, quitting a round starts a new one.
 */
export function GameFlow<S, R extends { outcomes: QuizOutcome[] }>({ defaultSettings, rewardFor, setup, play, results }: GameFlowProps<S, R>) {
  const firstScreen: Screen<R> = setup ? { name: "setup" } : { name: "play" };
  const [settings, setSettings] = useState(defaultSettings);
  const [screen, setScreen] = useState<Screen<R>>(firstScreen);
  const [round, setRound] = useState(0);
  const inBrowser = useInBrowser();

  // With Cache Components, Next.js hides the page with <Activity> on navigation
  // instead of unmounting it, so state would survive leaving and coming back.
  // Start over when hidden (the last-chosen settings stay as defaults).
  useLayoutEffect(() => {
    return () => {
      setScreen(firstScreen);
      setRound((n) => n + 1);
    };
    // Only on hide: `firstScreen` never changes kind for a given game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function show(next: Screen<R>) {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }

  function startRound(next: S = settings) {
    setSettings(next);
    setRound((n) => n + 1);
    show({ name: "play" });
  }

  function finishRound(result: R) {
    show({ name: "results", result, award: earnCoins(rewardFor(settings), result.outcomes) });
  }

  const toSetup = () => (setup ? show({ name: "setup" }) : startRound());

  switch (screen.name) {
    case "setup":
      return setup?.(settings, startRound);
    case "play":
      // Rounds are random, so only make one in the browser. Otherwise a game
      // that starts straight on a round fails the build (Math.random() while
      // prerendering) and its questions would change on hydration.
      if (!inBrowser) return null;
      // A new key gives a fresh round (new questions, reset state).
      return (
        <Fragment key={round}>
          {play(settings, finishRound, toSetup)}
        </Fragment>
      );
    case "results":
      return results(settings, screen.result, screen.award, () => startRound(), toSetup);
  }
}

const noSubscribe = () => () => {};

/** False while prerendering and hydrating, true once running in the browser. */
function useInBrowser() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}
