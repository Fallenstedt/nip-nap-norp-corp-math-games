import { describe, expect, it } from "vitest";
import { LEVEL_ORDER } from "@/components/game/levels";
import { coinsFor, MIN_RIGHT_ANSWERS, type Reward } from "@/lib/coins/wallet";
import { games } from "@/lib/games";
import * as coinCounter from "./coin-counter/logic/config";
import * as makeTen from "./make-ten/logic/config";
import * as mysteryNumber from "./mystery-number/logic/config";
import * as oddOrEven from "./odd-or-even/logic/config";
import * as readTheThermometer from "./read-the-thermometer/logic/config";
import * as skipCounting from "./skip-counting/logic/config";
import * as valueBlocks from "./value-blocks/logic/config";
import * as whatTime from "./what-time/logic/config";

/** What every level of a game pays, and how many questions a round has, by game slug. Add new games here. */
const GAMES: Record<string, { rewards: Reward[]; questions: number }> = {
  "coin-counter": { rewards: LEVEL_ORDER.map(coinCounter.rewardFor), questions: coinCounter.QUESTIONS_PER_ROUND },
  "make-ten": { rewards: makeTen.TARGETS.map(makeTen.rewardFor), questions: makeTen.QUESTIONS_PER_ROUND },
  "mystery-number": {
    rewards: mysteryNumber.OPERATION_ORDER.flatMap((operation) =>
      mysteryNumber.LEVEL_ORDER.map((level) => mysteryNumber.rewardFor({ operation, level })),
    ),
    questions: mysteryNumber.QUESTIONS_PER_ROUND,
  },
  "odd-or-even": { rewards: LEVEL_ORDER.map(oddOrEven.rewardFor), questions: oddOrEven.QUESTIONS_PER_ROUND },
  "read-the-thermometer": { rewards: [readTheThermometer.REWARD], questions: readTheThermometer.QUESTIONS_PER_ROUND },
  "skip-counting": {
    rewards: skipCounting.COUNT_BY_CHOICES.map((countBy) => skipCounting.rewardFor({ countBy })),
    questions: skipCounting.STEPS,
  },
  "value-blocks": { rewards: LEVEL_ORDER.map(valueBlocks.rewardFor), questions: valueBlocks.QUESTIONS_PER_ROUND },
  "what-time": { rewards: LEVEL_ORDER.map(whatTime.rewardFor), questions: whatTime.QUESTIONS_PER_ROUND },
};

describe("rewards", () => {
  it("covers every game that's ready", () => {
    const ready = games.filter((game) => game.status === "ready").map((game) => game.slug);
    expect(Object.keys(GAMES).sort()).toEqual(ready.sort());
  });

  it("can be earned: no round is shorter than the right answers it takes", () => {
    for (const [slug, { questions }] of Object.entries(GAMES)) {
      expect(questions, slug).toBeGreaterThanOrEqual(MIN_RIGHT_ANSWERS);
    }
  });

  // Two levels with the same id would share one 24-hour wait.
  it("gives every level its own id, starting with the game's slug", () => {
    const ids = Object.values(GAMES).flatMap(({ rewards }) => rewards.map((reward) => reward.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const [slug, { rewards }] of Object.entries(GAMES)) {
      for (const { id } of rewards) expect(id.split(":")[0]).toBe(slug);
    }
  });

  it("pays more for numbers that are harder to count by", () => {
    const pays = (countBy: number) => coinsFor(skipCounting.rewardFor({ countBy }));
    expect([2, 5, 10].map(pays)).toEqual([1, 1, 1]);
    expect([3, 4, 6].map(pays)).toEqual([2, 2, 2]);
    expect([7, 8, 12].map(pays)).toEqual([3, 3, 3]);
  });
});
