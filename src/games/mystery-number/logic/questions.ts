/**
 * Question generation and checking.
 *
 * Every question is built from two numbers `a` and `b`, both picked from the
 * level's range. Subtraction and division are built as the reverse of
 * addition and multiplication (fact families), which guarantees whole,
 * positive answers:
 *
 *   add       a + b = (a + b)
 *   subtract  (a + b) − b = a
 *   multiply  a × b = (a × b)
 *   divide    (a × b) ÷ b = a
 */
import { LEVELS, QUESTIONS_PER_ROUND, rangeFor } from "./config";
import type { LevelId, Operation, Question } from "./types";

/** Returns a number in [0, 1). Injectable so tests can be deterministic. */
export type Random = () => number;

export function randomInt(min: number, max: number, random: Random = Math.random): number {
  return min + Math.floor(random() * (max - min + 1));
}

function pick<T>(items: readonly T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}

export function generateQuestion(
  operation: Operation,
  level: LevelId,
  random: Random = Math.random,
): Question {
  const { hiddenSlots } = LEVELS[level];
  const { min, max } = rangeFor(operation, level);
  const a = randomInt(min, max, random);
  const b = randomInt(min, max, random);
  const hidden = pick(hiddenSlots, random);

  switch (operation) {
    case "add":
      return { operation, left: a, right: b, result: a + b, hidden };
    case "subtract":
      return { operation, left: a + b, right: b, result: a, hidden };
    case "multiply":
      return { operation, left: a, right: b, result: a * b, hidden };
    case "divide":
      return { operation, left: a * b, right: b, result: a, hidden };
  }
}

function questionKey(q: Question): string {
  return `${q.left}|${q.operation}|${q.right}|${q.hidden}`;
}

/** A round of questions with no exact repeats (when the level allows it). */
export function generateRound(
  operation: Operation,
  level: LevelId,
  count: number = QUESTIONS_PER_ROUND,
  random: Random = Math.random,
): Question[] {
  const questions: Question[] = [];
  const seen = new Set<string>();
  const maxAttempts = count * 50;

  for (let attempt = 0; questions.length < count && attempt < maxAttempts; attempt++) {
    const question = generateQuestion(operation, level, random);
    const key = questionKey(question);
    if (seen.has(key)) continue;
    seen.add(key);
    questions.push(question);
  }
  // Tiny ranges could run out of unique questions; allow repeats to fill up.
  while (questions.length < count) questions.push(generateQuestion(operation, level, random));

  return questions;
}

/** The number the player is looking for. */
export function answerOf(question: Question): number {
  return question[question.hidden];
}

export function isCorrectAnswer(question: Question, input: string): boolean {
  return input !== "" && Number(input) === answerOf(question);
}

/** True when `left ○ right = result` actually holds. */
export function isValidEquation({ operation, left, right, result }: Question): boolean {
  switch (operation) {
    case "add":
      return left + right === result;
    case "subtract":
      return left - right === result;
    case "multiply":
      return left * right === result;
    case "divide":
      return right !== 0 && left / right === result;
  }
}
