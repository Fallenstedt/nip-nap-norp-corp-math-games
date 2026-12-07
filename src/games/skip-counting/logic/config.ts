/** Tunable game settings. Change numbers here, not in the logic or UI. */
/** Numbers the player can choose to count by. */
export const COUNT_BY_CHOICES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** How many multiples to count: 11 → 2, 4, … 22. */
export const STEPS = 11;

/** Wrong guesses allowed before the answer is shown. */
export const MAX_TRIES = 2;

/** Longest number a player can type (12 × 11 = 132). */
export const MAX_INPUT_DIGITS = 3;
