/** "What are these blocks worth?" questions: 200 + 30 + 4 = 234. */
import type { LevelId } from "@/components/game/levels";
import { pick, randomInt, shuffle, type Random } from "@/lib/random";
import { LEVELS, PLACE_ORDER, PLACES, QUESTIONS_PER_ROUND, type Place } from "./config";

export type Question = {
  counts: Record<Place, number>;
  /** The places that have blocks, biggest first: one box each. */
  places: Place[];
  /** What each of those groups is worth, e.g. [200, 30, 4]. */
  parts: number[];
  total: number;
  /** Every block in the picture, in the order it's drawn (grouped biggest first, or shuffled if the level is `mixed`). */
  blocks: Place[];
};

export function makeQuestion(counts: Record<Place, number>, blocks?: Place[]): Question {
  const places = PLACE_ORDER.filter((p) => counts[p] > 0);
  const parts = places.map((p) => counts[p] * PLACES[p].value);
  return {
    counts,
    places,
    parts,
    total: parts.reduce((a, b) => a + b, 0),
    blocks: blocks ?? places.flatMap((p) => Array<Place>(counts[p]).fill(p)),
  };
}

/** What each box expects, in order: the parts, then the total. */
export function answersFor(q: Question): number[] {
  return [...q.parts, q.total];
}

export function hasEmptyGroup(q: Question, level: LevelId): boolean {
  return Object.keys(LEVELS[level].counts).some((p) => q.counts[p as Place] === 0);
}

/**
 * One question for the level. With `withEmpty`, one group that's allowed to
 * be empty is. At most one group is ever empty, so there are always at least
 * two parts to add.
 */
export function generateQuestion(level: LevelId, random: Random = Math.random, withEmpty = false): Question {
  const { counts: ranges, mixed } = LEVELS[level];
  const canBeEmpty = PLACE_ORDER.filter((p) => ranges[p]?.[0] === 0);
  const empty = withEmpty && canBeEmpty.length > 0 ? pick(canBeEmpty, random) : undefined;

  for (;;) {
    const counts = { hundreds: 0, tens: 0, ones: 0 };
    for (const place of PLACE_ORDER) {
      const range = ranges[place];
      if (!range || place === empty) continue;
      // Only the chosen group may be empty.
      counts[place] = randomInt(Math.max(range[0], empty ? 1 : range[0]), range[1], random);
    }
    const q = makeQuestion(counts);
    if (q.parts.length < 2) continue;
    return mixed ? { ...q, blocks: shuffle(q.blocks, random) } : q;
  }
}

/** A round with no repeated totals; on Hard some questions always have an empty group. */
export function generateRound(level: LevelId, count = QUESTIONS_PER_ROUND, random: Random = Math.random): Question[] {
  const { minWithEmpty } = LEVELS[level];
  const round: Question[] = [];
  const seen = new Set<number>();
  for (let attempt = 0; round.length < count && attempt < count * 100; attempt++) {
    const q = generateQuestion(level, random, round.length < minWithEmpty);
    if (seen.has(q.total)) continue;
    seen.add(q.total);
    round.push(q);
  }
  return shuffle(round, random);
}
