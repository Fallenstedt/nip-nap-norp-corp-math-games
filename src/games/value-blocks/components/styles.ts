import type { Place } from "../logic/config";

/** One colour per place, used on the blocks and under the matching box in the sum. */
export const PLACE_LOOK: Record<Place, { block: string; bar: string }> = {
  hundreds: { block: "border-sky-600 bg-sky-300", bar: "bg-sky-500" },
  tens: { block: "border-emerald-600 bg-emerald-300", bar: "bg-emerald-500" },
  ones: { block: "border-amber-600 bg-amber-300", bar: "bg-amber-500" },
};
