/**
 * Maps each game's slug (from `src/lib/games.ts`) to its component.
 * Imported only by the game page route, so games never import each other.
 */
import type { ComponentType } from "react";
import { CoinCounterGame } from "./coin-counter";
import { MakeTenGame } from "./make-ten";
import { MysteryNumberGame } from "./mystery-number";
import { OddOrEvenGame } from "./odd-or-even";
import { ReadTheThermometerGame } from "./read-the-thermometer";
import { SkipCountingGame } from "./skip-counting";
import { ValueBlocksGame } from "./value-blocks";
import { WhatTimeGame } from "./what-time";

export const gameComponents: Record<string, ComponentType> = {
  "mystery-number": MysteryNumberGame,
  "skip-counting": SkipCountingGame,
  "make-ten": MakeTenGame,
  "odd-or-even": OddOrEvenGame,
  "coin-counter": CoinCounterGame,
  "what-time": WhatTimeGame,
  "read-the-thermometer": ReadTheThermometerGame,
  "value-blocks": ValueBlocksGame,
};
