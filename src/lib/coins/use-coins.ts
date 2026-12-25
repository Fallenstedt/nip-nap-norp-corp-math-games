"use client";

import { useSyncExternalStore } from "react";
import { countRight, type QuizOutcome } from "@/lib/quiz";
import { savedStore } from "@/lib/saved-store";
import { buy, collect, MIN_RIGHT_ANSWERS, msUntilReady, parseWallet, type ForSale, type Reward, type Wallet } from "./wallet";

/** Where the wallet is kept in localStorage. Changing it empties every player's wallet. */
export const STORAGE_KEY = "math-games:wallet";

const store = savedStore(STORAGE_KEY, parseWallet);

const CLOCK_CHECK_MS = 15_000;

function subscribeWithClock(listener: () => void) {
  const unsubscribe = store.subscribe(listener);
  const timer = setInterval(listener, CLOCK_CHECK_MS);
  return () => {
    clearInterval(timer);
    unsubscribe();
  };
}

/** What finishing a round did. */
export type Award = {
  reward: Reward;
  /** How many answers were right. */
  right: number;
  /** "waiting": the level has paid in the last 24 hours. "too-few-right": see MIN_RIGHT_ANSWERS. */
  result: "paid" | "waiting" | "too-few-right";
};

/**
 * Pay for a finished round, if it went well enough. Call this from the handler
 * that ends the round, not from an effect: an effect runs again when the player
 * comes back to the page.
 */
export function earnCoins(reward: Reward, outcomes: QuizOutcome[]): Award {
  const right = countRight(outcomes);
  const before = store.get();
  const after = collect(before, reward, Date.now());
  if (after === before) return { reward, right, result: "waiting" };
  // Nothing is saved, so the 24 hours don't start and the player can try again.
  if (right < MIN_RIGHT_ANSWERS) return { reward, right, result: "too-few-right" };
  store.set(after);
  return { reward, right, result: "paid" };
}

/** Pays for `thing`. False if it costs more than the player has, or it's theirs already. */
export function spendCoins(thing: ForSale): boolean {
  const before = store.get();
  const after = buy(before, thing);
  if (after === before) return false;
  store.set(after);
  return true;
}

/** The player's coins and what they bought. `null` on the server, which can't know. */
export function useWallet(): Wallet | null {
  return useSyncExternalStore<Wallet | null>(store.subscribe, store.get, () => null);
}

/** How many coins the player has. `null` on the server, which can't know. */
export function useCoins(): number | null {
  return useWallet()?.coins ?? null;
}

/** Minutes until `reward` pays again: 0 when it's ready. `null` on the server, which can't know. */
export function useMinutesLeft(reward: Reward): number | null {
  return useSyncExternalStore<number | null>(
    subscribeWithClock,
    () => Math.ceil(msUntilReady(store.get(), reward, Date.now()) / 60_000),
    () => null,
  );
}
