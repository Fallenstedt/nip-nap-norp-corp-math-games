/** Visual styling for operations (kept out of the game logic). Levels use the shared LevelNumber. */
import type { Operation } from "../logic/types";

export const OPERATION_STYLES: Record<Operation, { tile: string; text: string }> = {
  add: { tile: "bg-sky-400", text: "text-sky-600" },
  subtract: { tile: "bg-rose-400", text: "text-rose-600" },
  multiply: { tile: "bg-amber-400", text: "text-amber-600" },
  divide: { tile: "bg-emerald-400", text: "text-emerald-600" },
};
