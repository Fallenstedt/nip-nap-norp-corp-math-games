/** Core types for Mystery Number. No imports — everything else builds on these. */

export type Operation = "add" | "subtract" | "multiply" | "divide";

export type LevelId = "easy" | "medium" | "hard";

/** The three numbers in `left ○ right = result`. One of them is hidden. */
export type Slot = "left" | "right" | "result";

export type Question = {
  operation: Operation;
  left: number;
  right: number;
  result: number;
  /** Which number the player has to find. */
  hidden: Slot;
};

export type GameSettings = {
  operation: Operation;
  level: LevelId;
};

/** How a question went. */
export type Outcome = "first-try" | "second-try" | "revealed";
