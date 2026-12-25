/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { LevelId } from "@/components/game/levels";
import type { Reward } from "@/lib/coins/wallet";

export const QUESTIONS_PER_ROUND = 10;
export const MAX_TRIES = 2;

/** How many times to choose from (the right one plus tricky wrong ones). */
export const CHOICE_COUNT = 4;

export type LevelConfig = {
  /** Minutes are a multiple of this: 60 = o'clock only, 15 = quarters, 5 = five-minute steps. */
  minuteStep: number;
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  easy: { minuteStep: 60 },
  medium: { minuteStep: 15 },
  hard: { minuteStep: 5 },
};

/** The coins each level pays. */
export function rewardFor(level: LevelId): Reward {
  return { id: `what-time:${level}`, difficulty: level };
}
