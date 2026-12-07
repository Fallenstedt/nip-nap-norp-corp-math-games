/** "What temperature does it show?" questions, and the hints for wrong answers. */
import { shuffle, type Random } from "@/lib/random";
import { DEGREES_PER_LINE, LABEL_EVERY, MAX_ON_LABEL, MAX_TEMP, MIN_TEMP, QUESTIONS_PER_ROUND } from "./config";

export type Question = { temperature: number };

/** Every line on the thermometer, bottom to top (min … max). */
export function lines(): number[] {
  return Array.from({ length: (MAX_TEMP - MIN_TEMP) / DEGREES_PER_LINE + 1 }, (_, i) => MIN_TEMP + i * DEGREES_PER_LINE);
}

/** Is there a number printed beside this line? */
export function isLabelled(temperature: number): boolean {
  return temperature % LABEL_EVERY === 0;
}

/**
 * A round of different temperatures. Each one is on a line (never between
 * two), never empty or full, and only a few land right on a number.
 */
export function generateRound(count = QUESTIONS_PER_ROUND, random: Random = Math.random): Question[] {
  const all = lines();
  const candidates = shuffle(all.slice(1, -1), random);
  const picked: number[] = [];
  let onLabel = 0;
  for (const t of candidates) {
    if (picked.length >= count) break;
    if (isLabelled(t)) {
      if (onLabel >= MAX_ON_LABEL) continue;
      onLabel++;
    }
    picked.push(t);
  }
  return picked.map((temperature) => ({ temperature }));
}

/** How to get there: from the numbered line at or below, count up by 2s. 46 → [40, 42, 44, 46]. */
export function countUpFrom(temperature: number, labelEvery = LABEL_EVERY): number[] {
  const start = Math.floor(temperature / labelEvery) * labelEvery;
  const steps = [];
  for (let t = start; t <= temperature; t += DEGREES_PER_LINE) steps.push(t);
  return steps;
}

/** What kind of wrong answer was it? Picks the hint. */
export type Miss = "odd" | "close" | "other";

export function missKind(temperature: number, input: string): Miss {
  const guess = Number(input);
  if (guess % DEGREES_PER_LINE !== 0) return "odd";
  if (Math.abs(guess - temperature) === DEGREES_PER_LINE) return "close";
  return "other";
}
