import { beforeEach, describe, expect, it, vi } from "vitest";
import type { QuizOutcome } from "@/lib/quiz";
import { MIN_RIGHT_ANSWERS, type ForSale, type Reward, type Wallet } from "./wallet";

const easy: Reward = { id: "coin-counter:easy", difficulty: "easy" };
const hard: Reward = { id: "coin-counter:hard", difficulty: "hard" };

/** A round of 10 questions with this many right answers. */
const round = (right: number, how: QuizOutcome = "first-try"): QuizOutcome[] =>
  Array.from({ length: 10 }, (_, i) => (i < right ? how : "revealed"));

const ENOUGH = round(MIN_RIGHT_ANSWERS);
const TOO_FEW = round(MIN_RIGHT_ANSWERS - 1);

let storage: Map<string, string>;

/** Loads the module fresh, like opening the page. */
async function openPage() {
  vi.resetModules();
  return import("./use-coins");
}

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
  });
  return () => vi.unstubAllGlobals();
});

describe("earnCoins", () => {
  it("pays once, and remembers after the page is closed", async () => {
    const first = await openPage();
    expect(first.earnCoins(easy, ENOUGH)).toEqual({ reward: easy, right: MIN_RIGHT_ANSWERS, result: "paid" });
    expect(first.earnCoins(easy, ENOUGH).result).toBe("waiting");

    const later = await openPage();
    expect(later.earnCoins(easy, ENOUGH).result).toBe("waiting");
    expect(later.earnCoins(hard, ENOUGH).result).toBe("paid");

    const saved: Wallet = JSON.parse(storage.get(later.STORAGE_KEY)!);
    expect(saved.coins).toBe(4);
  });

  it("doesn't pay for too few right answers, and lets the player try again right away", async () => {
    const { earnCoins } = await openPage();
    expect(earnCoins(easy, TOO_FEW)).toEqual({ reward: easy, right: MIN_RIGHT_ANSWERS - 1, result: "too-few-right" });
    expect(storage.size).toBe(0);
    expect(earnCoins(easy, ENOUGH).result).toBe("paid");
  });

  it("counts answers that were right on the second try", async () => {
    const { earnCoins } = await openPage();
    expect(earnCoins(easy, round(MIN_RIGHT_ANSWERS, "second-try")).result).toBe("paid");
  });

  it("says a level is waiting even when too few answers were right", async () => {
    const { earnCoins } = await openPage();
    earnCoins(easy, ENOUGH);
    expect(earnCoins(easy, TOO_FEW).result).toBe("waiting");
  });

  it("adds to coins earned in another tab instead of replacing them", async () => {
    const { earnCoins, STORAGE_KEY } = await openPage();
    earnCoins(easy, ENOUGH);
    const otherTab: Wallet = { coins: 10, paidAt: { [hard.id]: Date.now() }, owned: [] };
    storage.set(STORAGE_KEY, JSON.stringify(otherTab));

    expect(earnCoins(hard, ENOUGH).result).toBe("waiting");
    expect(earnCoins(easy, ENOUGH).result).toBe("paid");
    expect(JSON.parse(storage.get(STORAGE_KEY)!).coins).toBe(11);
  });

  it.each([
    ["blocked", { getItem: fail, setItem: fail }],
    ["full", { getItem: () => null, setItem: fail }],
  ])("still pays, once, when storage is %s", async (_, brokenStorage) => {
    vi.stubGlobal("localStorage", brokenStorage);
    const { earnCoins } = await openPage();
    expect(earnCoins(easy, ENOUGH).result).toBe("paid");
    expect(earnCoins(easy, ENOUGH).result).toBe("waiting");
  });
});

describe("spendCoins", () => {
  const bow: ForSale = { id: "hat/bow", price: 1 };
  const crown: ForSale = { id: "hat/crown", price: 15 };

  it("pays once, and remembers after the page is closed", async () => {
    const first = await openPage();
    first.earnCoins(hard, ENOUGH);
    expect(first.spendCoins(bow)).toBe(true);
    expect(first.spendCoins(bow)).toBe(false);

    const later = await openPage();
    expect(later.spendCoins(bow)).toBe(false);
    const saved: Wallet = JSON.parse(storage.get(later.STORAGE_KEY)!);
    expect(saved).toMatchObject({ coins: 2, owned: [bow.id] });
  });

  it("doesn't touch the coins when they aren't enough", async () => {
    const { earnCoins, spendCoins, STORAGE_KEY } = await openPage();
    earnCoins(hard, ENOUGH);
    const before = storage.get(STORAGE_KEY);
    expect(spendCoins(crown)).toBe(false);
    expect(storage.get(STORAGE_KEY)).toBe(before);
  });
});

function fail(): never {
  throw new DOMException("No storage", "SecurityError");
}
