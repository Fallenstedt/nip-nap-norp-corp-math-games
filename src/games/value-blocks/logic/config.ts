/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { LevelId } from "@/components/game/levels";
import type { Reward } from "@/lib/coins/wallet";

export const QUESTIONS_PER_ROUND = 10;
/** Wrong answers allowed per box before it's filled in. */
export const MAX_TRIES = 2;
export const MAX_INPUT_DIGITS = 3;
/** After a right box, wait this long, then move to the next box by itself. */
export const AUTO_NEXT_MS = 700;

export type Place = "hundreds" | "tens" | "ones";

/** Biggest first: the order groups are shown and summed in. */
export const PLACE_ORDER: Place[] = ["hundreds", "tens", "ones"];

export const PLACES: Record<Place, { value: number; one: string; many: string; block: string; blocks: string }> = {
  hundreds: { value: 100, one: "hundred", many: "hundreds", block: "big square", blocks: "big squares" },
  tens: { value: 10, one: "ten", many: "tens", block: "rod", blocks: "rods" },
  ones: { value: 1, one: "one", many: "ones", block: "little cube", blocks: "little cubes" },
};

type Range = [min: number, max: number];

export type LevelConfig = {
  /** Fewest / most blocks of each place. A place left out never shows. */
  counts: Partial<Record<Place, Range>>;
  /** Shuffle the blocks together instead of grouping them. */
  mixed: boolean;
  /** At least this many questions per round have an empty group. */
  minWithEmpty: number;
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  easy: { counts: { tens: [1, 9], ones: [1, 9] }, mixed: false, minWithEmpty: 0 },
  medium: {
    counts: { hundreds: [1, 3], tens: [1, 9], ones: [1, 9] },
    mixed: false,
    minWithEmpty: 0,
  },
  hard: {
    counts: { hundreds: [1, 9], tens: [0, 9], ones: [0, 9] },
    mixed: false,
    minWithEmpty: 3,
  },
};

/** The coins each level pays. */
export function rewardFor(level: LevelId): Reward {
  return { id: `value-blocks:${level}`, difficulty: level };
}
