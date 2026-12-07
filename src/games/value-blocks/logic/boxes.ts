/**
 * Each question has several boxes (200 + 30 + 4 = 234). The round runs as one
 * flat quiz with one answer per box; these helpers map between the flat box
 * list and "question 3, box 2", and turn box outcomes into question outcomes.
 */
import type { QuizOutcome } from "@/lib/quiz";

/** The flat index of each question's first box, plus the total box count at the end. */
export function boxStarts(boxCounts: number[]): number[] {
  const starts = [0];
  for (const n of boxCounts) starts.push(starts.at(-1)! + n);
  return starts;
}

/** Which question and box a flat index is. */
export function locate(starts: number[], flat: number): { question: number; box: number; boxes: number } {
  let question = 0;
  while (question < starts.length - 2 && starts[question + 1] <= flat) question++;
  return { question, box: flat - starts[question], boxes: starts[question + 1] - starts[question] };
}

/** How many questions have every box finished. */
export function questionsDone(starts: number[], finishedBoxes: number): number {
  return starts.slice(1).filter((end) => end <= finishedBoxes).length;
}

const RANK: Record<QuizOutcome, number> = { "first-try": 0, "second-try": 1, revealed: 2 };

/** One outcome per finished question: the worst of its boxes. */
export function questionOutcomes(boxOutcomes: QuizOutcome[], starts: number[]): QuizOutcome[] {
  const result: QuizOutcome[] = [];
  for (let q = 0; q < questionsDone(starts, boxOutcomes.length); q++) {
    const boxes = boxOutcomes.slice(starts[q], starts[q + 1]);
    result.push(boxes.reduce((worst, o) => (RANK[o] > RANK[worst] ? o : worst), "first-try"));
  }
  return result;
}
