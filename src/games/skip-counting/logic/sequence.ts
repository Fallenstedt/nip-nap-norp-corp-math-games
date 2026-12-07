/** The numbers to count: countBy × 1, countBy × 2, … countBy × steps. */
import { STEPS } from "./config";

export function multiplesOf(countBy: number, steps: number): number[] {
  return Array.from({ length: steps }, (_, i) => countBy * (i + 1));
}

export function sequenceFor(countBy: number): number[] {
  return multiplesOf(countBy, STEPS);
}
