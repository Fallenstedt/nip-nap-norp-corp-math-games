/** Random helpers for building questions. `random` is injectable so tests can be deterministic. */

/** Returns a number in [0, 1). */
export type Random = () => number;

/** A whole number from `min` to `max`, inclusive. */
export function randomInt(min: number, max: number, random: Random = Math.random): number {
  return min + Math.floor(random() * (max - min + 1));
}

export function pick<T>(items: readonly T[], random: Random = Math.random): T {
  return items[Math.floor(random() * items.length)];
}

/** A shuffled copy (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * `count` items from `make`, with no two sharing a `key` when there are
 * enough different ones; otherwise repeats fill the rest (never back to back
 * if that can be avoided).
 */
export function uniqueItems<T>(count: number, make: () => T, key: (item: T) => string): T[] {
  const items: T[] = [];
  const seen = new Set<string>();
  for (let attempt = 0; items.length < count && attempt < count * 50; attempt++) {
    const item = make();
    if (seen.has(key(item))) continue;
    seen.add(key(item));
    items.push(item);
  }
  while (items.length < count) {
    let item = make();
    for (let i = 0; i < 20 && items.length > 0 && key(item) === key(items[items.length - 1]); i++) item = make();
    items.push(item);
  }
  return items;
}
