/** Shared look for the three levels. Players see "Level 1 / 2 / 3"; the ids stay easy / medium / hard. */
export type LevelId = "easy" | "medium" | "hard";

export const LEVEL_ORDER: LevelId[] = ["easy", "medium", "hard"];

export type LevelLook = {
  label: string;
  number: number;
  /** The numeral is drawn like the bubbly digits in the logo: a fill, a darker outline, a little tilt. */
  fill: string;
  outline: string;
  /** Degrees. */
  tilt: number;
};

/** Colours sampled from the 1, 2 and 3 in the logo. */
export const LEVEL_LOOK: Record<LevelId, LevelLook> = {
  easy: { label: "Level 1", number: 1, fill: "#60b4d8", outline: "#2c7ea6", tilt: -8 },
  medium: { label: "Level 2", number: 2, fill: "#f07884", outline: "#c2475a", tilt: -3 },
  hard: { label: "Level 3", number: 3, fill: "#90c06c", outline: "#4d8a36", tilt: 6 },
};
