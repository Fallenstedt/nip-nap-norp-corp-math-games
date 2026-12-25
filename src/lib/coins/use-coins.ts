"use client";

import { useSyncExternalStore } from "react";
import { countRight, type QuizOutcome } from "@/lib/quiz";
import { collect, EMPTY_WALLET, MIN_RIGHT_ANSWERS, msUntilReady, parseWallet, type Reward, type Wallet } from "./wallet";

/** Where the wallet is kept in localStorage. Changing it empties every player's wallet. */
export const STORAGE_KEY = "math-games:wallet";

let wallet: Wallet = EMPTY_WALLET;
/** The saved text `wallet` was read from or written as. */
let savedText: string | null = null;
const listeners = new Set<() => void>();

/** Looks at the saved text every time, so coins earned in another tab count too. */
function getWallet(): Wallet {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (text !== savedText) {
      savedText = text;
      wallet = parseWallet(text);
    }
  } catch {
    // Storage is blocked: the coins last until the page is closed.
  }
  return wallet;
}

function setWallet(next: Wallet) {
  wallet = next;
  try {
    const text = JSON.stringify(next);
    localStorage.setItem(STORAGE_KEY, text);
    savedText = text;
  } catch {
    // Storage is full or blocked: the coins last until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Only other tabs fire "storage".
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const CLOCK_CHECK_MS = 15_000;

function subscribeWithClock(listener: () => void) {
  const unsubscribe = subscribe(listener);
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
  const before = getWallet();
  const after = collect(before, reward, Date.now());
  if (after === before) return { reward, right, result: "waiting" };
  // Nothing is saved, so the 24 hours don't start and the player can try again.
  if (right < MIN_RIGHT_ANSWERS) return { reward, right, result: "too-few-right" };
  setWallet(after);
  return { reward, right, result: "paid" };
}

/** How many coins the player has. `null` on the server, which can't know. */
export function useCoins(): number | null {
  return useSyncExternalStore<number | null>(
    subscribe,
    () => getWallet().coins,
    () => null,
  );
}

/** Minutes until `reward` pays again: 0 when it's ready. `null` on the server, which can't know. */
export function useMinutesLeft(reward: Reward): number | null {
  return useSyncExternalStore<number | null>(
    subscribeWithClock,
    () => Math.ceil(msUntilReady(getWallet(), reward, Date.now()) / 60_000),
    () => null,
  );
}
