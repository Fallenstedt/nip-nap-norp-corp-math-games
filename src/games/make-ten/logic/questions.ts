/** "part + ? = target" questions. The answer is the part's partner. */
import { randomInt, uniqueItems, type Random } from "@/lib/random";
import { QUESTIONS_PER_ROUND, TARGET_CONFIG, type Target } from "./config";

export type Question = {
  target: Target;
  /** The number shown. */
  part: number;
  /** The missing partner: target − part. */
  answer: number;
};

export function generateQuestion(target: Target, random: Random = Math.random): Question {
  const { step } = TARGET_CONFIG[target];
  const part = randomInt(1, target / step - 1, random) * step;
  return { target, part, answer: target - part };
}

export function generateRound(target: Target, count = QUESTIONS_PER_ROUND, random: Random = Math.random): Question[] {
  return uniqueItems(count, () => generateQuestion(target, random), (q) => String(q.part));
}
