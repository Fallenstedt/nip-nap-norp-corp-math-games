# Value Blocks

**Slug:** `value-blocks` · **Icon:** 🧱 · **Card colour:** `bg-teal-500` · **Status:** built

The player sees place-value blocks and writes what they are worth as a sum. A **hundred** is a 10×10 square, a **ten** is a 10×1 rod, and a **one** is a single cube. For one hundred, one ten and one one, the player fills in:

```
[100] + [10] + [1] = [101]
```

Each box holds the **value** of a group, not the number of blocks. Two hundreds is `200`, not `2`.

## How a round plays

1. **Setup:** pick a level with the shared `LevelSetup`.
2. **Play:** 10 questions. Each question shows a set of blocks and a sum with one box per group plus a box for the total. The player fills the boxes left to right. The box being filled is highlighted. Check / Enter checks that box. A right box locks green, and the next box becomes active after a short pause (`AUTO_NEXT_MS`, as in Odd or Even). When the total is right, the question is done.
3. **Results:** the shared `RoundResults`. Review lines read `234 = 200 + 30 + 4`, with the boxes the player missed highlighted with `<Answer>`.

## Levels

| Level  | Groups shown              | Numbers   | Zeros?                     | Blocks laid out       |
| ------ | ------------------------- | --------- | -------------------------- | --------------------- |
| Easy   | tens + ones               | 11 – 99   | no (at least 1 of each)    | sorted by group       |
| Medium | hundreds + tens + ones    | 111 – 399 | no (at least 1 of each)    | sorted by group       |
| Hard   | hundreds + tens + ones    | 101 – 999 | yes, a group can be empty  | mixed up, not sorted  |

- Easy: `30 + 4 = 34`. Medium: `200 + 30 + 4 = 234`. Hard: `500 + 6 = 506` (no tens).
- **Empty groups:** when a group has no blocks (Hard only), leave its box out of the sum. `506` is `500 + 6 = 506`, not `500 + 0 + 6`. The picture shows two groups, so the sum has two parts. See Open questions.
- **Mixed up (Hard):** the blocks are shuffled in one area instead of in three neat groups, so the player has to sort them out by eye. Use a seeded shuffle so a question does not move when the screen re-renders.

All of these go in `logic/config.ts`:

```ts
export const QUESTIONS_PER_ROUND = 10;
export const MAX_TRIES = 2;          // per box
export const MAX_INPUT_DIGITS = 3;
export const AUTO_NEXT_MS = 700;     // pause before the next box becomes active

export type Place = "hundreds" | "tens" | "ones";

type Range = [min: number, max: number];

export const LEVELS: Record<LevelId, {
  /** Fewest / most blocks of each place. A place left out is never shown. */
  counts: Partial<Record<Place, Range>>;
  /** Shuffle blocks instead of grouping them. */
  mixed: boolean;
}> = {
  easy: { counts: { tens: [1, 9], ones: [1, 9] }, mixed: false },
  medium: { counts: { hundreds: [1, 3], tens: [1, 9], ones: [1, 9] }, mixed: false },
  hard: { counts: { hundreds: [1, 9], tens: [0, 9], ones: [0, 9] }, mixed: true },
};
```

Hard always has at least one hundred, and at most one group is empty. A question such as `500` would otherwise become the pointless sum `500 = 500`.

## Making questions (`logic/questions.ts`)

```ts
export type Question = {
  counts: Record<Place, number>;  // e.g. { hundreds: 2, tens: 3, ones: 4 }
  /** The boxes in order: one per non-empty group, then the total. */
  parts: number[];                // [200, 30, 4]
  total: number;                  // 234
};
```

- `generateQuestion(level, random)` picks counts in range. `parts` keeps only the non-empty places, biggest first.
- No repeated total in a round (`uniqueItems`).
- On Hard, at least 3 of the 10 questions have an empty group, so zeros come up every round.
- `answersFor(question)` → `[...parts, total]`, the values the boxes expect, in order.

## Several boxes, one question

`lib/quiz` checks one answer at a time. Rather than writing a new reducer, **flatten** the round: each box is one quiz answer.

```ts
const answers = questions.flatMap(answersFor); // [30, 4, 34, 200, 30, 4, 234, …]
createQuiz(answers, { maxTries: MAX_TRIES, maxDigits: MAX_INPUT_DIGITS });
```

- Keep a small index map (`boxStarts: number[]`) in `logic/` to turn the flat quiz index into "question 3, box 2".
- After a right box (or a revealed one) that is not the last in its question, dispatch `next` by itself after `AUTO_NEXT_MS`. After the last box of a question, wait for Next / Enter as usual so the player can look at the finished sum.
- **Outcome per question** = the worst outcome among its boxes (`revealed` > `second-try` > `first-try`). Put this in a pure `questionOutcomes(flatOutcomes, boxStarts)` helper and pass its result to `RoundResults`. The score is then out of 10 questions, not out of 30-plus boxes.
- Progress bar and "Question 3 of 10" use the question index, not the flat index.

Boxes before the active one show their locked value (green, or amber if revealed). Boxes after it are empty and dimmed. Each box is an `AnswerBox`. Only the active box gets `input`, `phase` and `tries` from the quiz state.

## The blocks (`components/Blocks.tsx`)

- **Hundred:** a 10×10 grid of small squares with a thin border (as the Make Ten hundred square, at about 4–5 px a cell).
- **Ten:** a vertical 1×10 rod of the same cells.
- **One:** a single cell, a little bigger, so it does not get lost.
- Each place has its own colour: hundreds `sky`, tens `emerald`, ones `amber`. Each box in the sum gets a matching coloured border or underline, so the player can see which blocks go with which box. Group the colours in `components/styles.ts`.
- Easy / Medium: three groups left to right (hundreds, tens, ones) with a gap between groups. Hard (`mixed`): all blocks in one wrapped area in shuffled order.
- Room: 9 hundreds + 9 tens + 9 ones must fit on a phone. Wrap the hundreds into rows of 3–5, and shrink the cell size on Hard if needed. Test with `999` at 360 px wide.
- Accessibility: `aria-label` on the picture lists the counts ("2 hundreds, 3 tens, 4 ones"). That tells a screen-reader user what is there without giving the values.

## Feedback and hints

A pure `hintFor(question, boxIndex, input)` in `logic/` gives the hint:

| Case                                                     | Text                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------- |
| answering a part box                                     | "What are the big squares worth?" / "…the rods…" / "…the little cubes…" |
| answering the total box                                  | "Now add them up!"                                                   |
| wrong: typed the **count**, not the value (2 for 200)    | "There are 2 hundreds. What are 2 hundreds worth?"                   |
| wrong: hundreds or tens off by one block (±100 / ±10)     | "So close! Count the squares again." (or "rods")                     |
| wrong: total                                              | "Add the parts: 200 + 30 + 4."                                       |
| wrong, other                                              | "Not quite. Each big square is 100, each rod is 10, each cube is 1." |
| correct (last box)                                       | Praise + "234 = 200 + 30 + 4 🎉"                                     |
| revealed                                                 | "It's 200: 2 hundreds is 200." (or the sum for the total box)        |

Hard has no box for an empty group. If the player types `0` in a box, it is simply wrong, and the default hint applies.

## Files

```
src/games/value-blocks/
  index.ts                export { ValueBlocksGame }
  ValueBlocksGame.tsx     GameFlow<LevelId, RoundResult> + LevelSetup + RoundResults
  logic/
    config.ts             Levels and tunables
    questions.ts          generateRound, answersFor
    boxes.ts              boxStarts, flat index ↔ (question, box), questionOutcomes
    hints.ts              hintFor
    *.test.ts
  components/
    PlayScreen.tsx        Header, Blocks, the sum row of AnswerBoxes, NumberPad
    Blocks.tsx            The picture
    SumRow.tsx            [ ] + [ ] + [ ] = [ ]
    styles.ts             Colour per place
```

Then register it: add the entry to `src/lib/games.ts`, map the slug in `src/games/index.ts`, and add a section to the README.

## Tests

- Every question's `parts` add up to `total`. The total is in the level's range. No empty group on Easy or Medium. At least 3 empty groups per round on Hard. No repeated totals.
- `answersFor({ counts: { hundreds: 5, tens: 0, ones: 6 } })` → `[500, 6, 506]`.
- `questionOutcomes` takes the worst box outcome and returns one outcome per question.
- Flat-index mapping round-trips for questions with 2, 3 and 4 boxes.
- `hintFor` detects count-instead-of-value (`2` for `200`, `3` for `30`) and the off-by-one-block cases.

## Open questions

- **Empty groups:** the draft leaves them out (`500 + 6`). Showing a `0` box (`500 + 0 + 6`) teaches zero as a place holder more directly. If we want that, add it as a setting, or to Hard only.
- **Tap to fill any box:** the draft fills boxes in a fixed order. Letting the player tap any box is more flexible, but it makes the flat-quiz approach harder.
- **Thousands** (a cube block) could be a later level.
