/** Tunable game settings. Change numbers here, not in the logic or UI. */
import type { Reward } from "@/lib/coins/wallet";

export const QUESTIONS_PER_ROUND = 10;
export const MAX_TRIES = 2;
export const MAX_INPUT_DIGITS = 3;

/** Each line on the thermometer stands for this many degrees. */
export const DEGREES_PER_LINE = 2;

/** At most this many answers per round sit right on a numbered line (those are the easy ones). */
export const MAX_ON_LABEL = 2;

/** Shown at the top of the thermometer. Answers are typed as a plain number of degrees. */
export const UNIT = "°F";

/** The thermometer's range, bottom to top. There's one thermometer, no levels. */
export const MIN_TEMP = 0;
export const MAX_TEMP = 100;

/** A number is written beside every line that's a multiple of this. */
export const LABEL_EVERY = 20;

/** Lines that are a multiple of this are longer (like a ruler). */
export const MAJOR_EVERY = 10;

/** The coins a round pays. 0–100° with a number only every 20° is as hard as a Level 3. */
export const REWARD: Reward = { id: "read-the-thermometer", difficulty: "hard" };
