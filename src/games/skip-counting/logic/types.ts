/** Core types for Skip Counting. No imports — everything else builds on these. */

export type GameSettings = {
  /** The number to count by, e.g. 2 for 2, 4, 6, 8… */
  countBy: number;
};

/** How one number in the sequence went. */
export type Outcome = "first-try" | "second-try" | "revealed";
