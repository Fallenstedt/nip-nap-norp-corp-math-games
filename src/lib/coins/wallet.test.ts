import { describe, expect, it } from "vitest";
import {
  collect,
  COOLDOWN_MS,
  EMPTY_WALLET,
  formatWait,
  msUntilReady,
  parseWallet,
  type Reward,
} from "./wallet";

const NOW = Date.UTC(2026, 0, 15, 16, 30);
const easy: Reward = { id: "coin-counter:easy", difficulty: "easy" };
const medium: Reward = { id: "coin-counter:medium", difficulty: "medium" };
const hard: Reward = { id: "coin-counter:hard", difficulty: "hard" };

describe("collect", () => {
  it("pays more for harder levels", () => {
    const paid = [easy, medium, hard].map((reward) => collect(EMPTY_WALLET, reward, NOW).coins);
    expect(paid).toEqual([1, 2, 3]);
  });

  it("adds to the coins the player already has", () => {
    const wallet = collect(collect(EMPTY_WALLET, easy, NOW), hard, NOW);
    expect(wallet.coins).toBe(4);
  });

  it("doesn't pay for the same level again until 24 hours later", () => {
    const paid = collect(EMPTY_WALLET, easy, NOW);
    expect(collect(paid, easy, NOW)).toBe(paid);
    expect(collect(paid, easy, NOW + COOLDOWN_MS - 1)).toBe(paid);
    expect(collect(paid, easy, NOW + COOLDOWN_MS).coins).toBe(2);
  });

  it("starts the 24 hours again each time it pays, not each time it's played", () => {
    const first = collect(EMPTY_WALLET, easy, NOW);
    const replayed = collect(first, easy, NOW + COOLDOWN_MS / 2);
    expect(msUntilReady(replayed, easy, NOW + COOLDOWN_MS)).toBe(0);

    const second = collect(replayed, easy, NOW + COOLDOWN_MS);
    expect(msUntilReady(second, easy, NOW + COOLDOWN_MS)).toBe(COOLDOWN_MS);
  });
});

describe("msUntilReady", () => {
  it("is 0 for a level that has never paid", () => {
    expect(msUntilReady(EMPTY_WALLET, easy, NOW)).toBe(0);
  });

  it("counts down for that level only", () => {
    const wallet = collect(EMPTY_WALLET, easy, NOW);
    expect(msUntilReady(wallet, easy, NOW + 1000)).toBe(COOLDOWN_MS - 1000);
    expect(msUntilReady(wallet, hard, NOW + 1000)).toBe(0);
  });

  it("doesn't lock a level when the device's clock is moved back", () => {
    const wallet = collect(EMPTY_WALLET, easy, NOW + 365 * COOLDOWN_MS);
    expect(msUntilReady(wallet, easy, NOW)).toBe(0);
  });
});

describe("parseWallet", () => {
  it("reads back a saved wallet", () => {
    const wallet = collect(EMPTY_WALLET, hard, NOW);
    expect(parseWallet(JSON.stringify(wallet))).toEqual(wallet);
  });

  it.each([
    ["nothing saved", null],
    ["text that isn't JSON", "{coins:"],
    ["JSON that isn't a wallet", "null"],
    ["no paidAt", '{"coins":3}'],
    ["coins that aren't a whole number", '{"coins":"3","paidAt":{}}'],
    ["a time that isn't a number", '{"coins":3,"paidAt":{"coin-counter:easy":"today"}}'],
  ])("starts empty for %s", (_, saved) => {
    expect(parseWallet(saved)).toEqual(EMPTY_WALLET);
  });
});

describe("formatWait", () => {
  it.each([
    [24 * 60, "24 hours"],
    [23 * 60 + 1, "24 hours"],
    [61, "2 hours"],
    [60, "1 hour"],
    [59, "59 minutes"],
    [1, "1 minute"],
  ])("says %i minutes as %s", (minutes, text) => {
    expect(formatWait(minutes)).toBe(text);
  });
});
