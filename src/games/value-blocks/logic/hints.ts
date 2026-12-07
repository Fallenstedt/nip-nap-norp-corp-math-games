/** What to say for each box: a prompt, a hint after a wrong answer, and the reveal. */
import { PLACES, type Place } from "./config";
import type { Question } from "./questions";

/** The box's place, or "total" for the last box. */
export function boxKind(q: Question, box: number): Place | "total" {
  return q.places[box] ?? "total";
}

/** "2 hundreds", "1 ten", "4 ones". */
export function countOf(place: Place, n: number): string {
  return `${n} ${n === 1 ? PLACES[place].one : PLACES[place].many}`;
}

/** "200 + 30 + 4". */
export function sumOf(q: Question): string {
  return q.parts.join(" + ");
}

/** Before answering (and again after a miss). */
export function prompt(q: Question, box: number, afterMiss: boolean): string {
  const kind = boxKind(q, box);
  if (kind === "total") return afterMiss ? `Add the parts: ${sumOf(q)}.` : "Now add them up!";
  const { value, block, blocks } = PLACES[kind];
  if (!afterMiss) return `What are the ${blocks} worth?`;
  return value === 1 ? `Each ${block} is 1. Count them!` : `Each ${block} is ${value}. Count by ${value}s!`;
}

/** Right after a wrong answer. */
export function hintFor(q: Question, box: number, input: string): string {
  const guess = Number(input);
  const kind = boxKind(q, box);
  if (kind === "total") return `Not quite. Add the parts: ${sumOf(q)}.`;

  const { value, blocks } = PLACES[kind];
  const count = q.counts[kind];
  const answer = q.parts[box];
  if (value > 1 && guess === count) {
    const there = count === 1 ? `There is ${countOf(kind, 1)}` : `There are ${countOf(kind, count)}`;
    return `${there}. What ${count === 1 ? "is" : "are"} ${countOf(kind, count)} worth?`;
  }
  if (Math.abs(guess - answer) === value) return `So close! Count the ${blocks} again.`;
  const each = q.places.map((p) => `each ${PLACES[p].block} is ${PLACES[p].value}`).join(", ");
  return `Not quite. ${each.charAt(0).toUpperCase()}${each.slice(1)}.`;
}

/** Why a box is what it is: "2 hundreds are 200", or "200 + 30 + 4 = 234". */
export function explain(q: Question, box: number): string {
  const kind = boxKind(q, box);
  if (kind === "total") return `${sumOf(q)} = ${q.total}`;
  const count = q.counts[kind];
  return `${countOf(kind, count)} ${count === 1 ? "is" : "are"} ${q.parts[box]}`;
}

/** After two misses, when the box is filled in. */
export function reveal(q: Question, box: number): string {
  return `It's ${answerAt(q, box)}: ${explain(q, box)}.`;
}

function answerAt(q: Question, box: number): number {
  return q.parts[box] ?? q.total;
}
