# Read the Thermometer

**Slug:** `read-the-thermometer` · **Icon:** 🌡️ · **Card colour:** `bg-orange-500` · **Status:** built

The player sees a thermometer and types the temperature it shows. Each line on the thermometer stands for **2 degrees**. Only some lines have numbers, so the player finds the labelled number below the top of the red line and counts up by 2s.

## How a round plays

1. **Setup:** pick a level (Easy / Medium / Hard) with the shared `LevelSetup`.
2. **Play:** 10 questions. Each question shows a new thermometer. The red line rises from the bulb to the temperature. The player types the number on the `NumberPad` (or the keyboard) and presses Check / Enter.
3. **Results:** the shared `RoundResults` screen. Questions not right on the first try are listed under "Let's remember these:" as a small thermometer, or as text such as `The thermometer showed 46°`.

The note **"Each line stands for 2 degrees"** is always on screen. Put it next to the thermometer as a key (a short line sample + "= 2°"), not in the feedback line, because the feedback line changes.

## Levels

All levels use 2 degrees per line. Levels change the range and how many lines have numbers.

| Level  | Range     | Numbers on      | Longer lines at | Example answers |
| ------ | --------- | --------------- | --------------- | --------------- |
| Easy   | 0° – 50°  | every 10°       | every 10°       | 14, 22, 38      |
| Medium | 0° – 100° | every 10°       | every 10°       | 46, 72, 98      |
| Hard   | 0° – 100° | every 20° only  | every 10°       | 54, 76, 92      |

On Hard, the unlabelled 10° lines are longer, like a ruler, so the player can still find the tens. The `describe` text on the setup tiles: `"0–50°"`, `"0–100°"`, `"0–100°, fewer numbers"`.

All of these values go in `logic/config.ts`:

```ts
export const DEGREES_PER_LINE = 2;
export const QUESTIONS_PER_ROUND = 10;
export const MAX_TRIES = 2;
export const MAX_INPUT_DIGITS = 3;
/** At most this many answers per round sit exactly on a numbered line. */
export const MAX_ON_LABEL = 2;
export const UNIT = "°F"; // see Open questions

export const LEVELS: Record<LevelId, { min: number; max: number; labelEvery: number; majorEvery: number }> = {
  easy: { min: 0, max: 50, labelEvery: 10, majorEvery: 10 },
  medium: { min: 0, max: 100, labelEvery: 10, majorEvery: 10 },
  hard: { min: 0, max: 100, labelEvery: 20, majorEvery: 10 },
};
```

## Making questions (`logic/questions.ts`)

- A temperature is always a multiple of `DEGREES_PER_LINE`, so the red line always ends exactly on a line and is never between two lines.
- Pick from `min + 2` to `max − 2`, so the red line is never empty or full.
- No repeated temperature in a round (`uniqueItems` from `@/lib/random`).
- At most `MAX_ON_LABEL` answers land on a numbered line. These are easy because the number is printed there. Most answers need counting.
- `generateRound(level, count, random)` takes an injectable `random` for tests, like the other games.

```ts
export type Question = { level: LevelId; temperature: number };
```

## The thermometer (`components/Thermometer.tsx`)

An SVG drawn from the level config. It has no game logic.

- A vertical tube with a round bulb at the bottom. The bulb and the liquid are red (`rose-500`).
- One short tick per 2°, a longer tick every `majorEvery`, and a number beside every `labelEvery`.
- The liquid top is a flat line level with its tick, so the reading is never in doubt.
- Size: about 320–420 px tall, so it fits next to the number pad on wide screens and above it on phones (`PlayLayout` already handles this). For 0–100° that is 50 gaps of about 7 px. Check that the ticks are still easy to count on a small phone. If they are not, make the thermometer taller and let the card grow.
- On each new question the liquid rises from the bulb (about 600 ms). Skip the animation when the user has "reduce motion" on.
- After a correct answer or a reveal, show a small arrow and label at the top of the liquid (`46°`). After a reveal, also highlight the ticks counted up from the numbered line below, so the player sees *how* to get the answer.
- Accessibility: `aria-label="Thermometer from 0 to 100 degrees"`. It must **not** say the reading, because that gives the answer away.

## Answer and feedback

Use `lib/quiz` (`createQuiz`, `quizReducer`), `AnswerBox` with `suffix="°"`, `useCorrectPop`, `useGameKeys` and `quizPrimaryAction`, as in Make Ten.

Feedback line by phase:

| Phase / case                          | Text                                                                   |
| ------------------------------------- | ---------------------------------------------------------------------- |
| answering, first try                  | "What temperature does it show?"                                       |
| answering, after a miss               | "Find the number below the red line, then count up by 2s."             |
| wrong, answer is odd                  | "Each line is 2 degrees, so the answer is an even number. Try again!"  |
| wrong, off by one line (±2)           | "So close! Check the last line."                                       |
| wrong, other                          | "Not quite. Try again!"                                                |
| correct                               | Praise + "It's 46°! 🎉"                                                |
| revealed                              | "It was 46°. 40, then 42, 44, 46."                                     |

The reveal text counts up from the numbered line below the answer. Put that count in a pure helper (`countUpFrom(temperature, labelEvery)` → `[40, 42, 44, 46]`) so that it can be tested. Hints also go in `logic/`, as a pure `hintFor(question, input)` function.

## Files

```
src/games/read-the-thermometer/
  index.ts                    export { ReadTheThermometerGame }
  ReadTheThermometerGame.tsx  GameFlow<LevelId, RoundResult> + LevelSetup + RoundResults
  logic/
    config.ts                 Levels and tunables (above)
    questions.ts              generateRound, countUpFrom, hintFor
    questions.test.ts
  components/
    PlayScreen.tsx            Copy the Make Ten PlayScreen; swap Frame for Thermometer
    Thermometer.tsx           The SVG
```

Then register it: add the entry to `src/lib/games.ts`, map the slug in `src/games/index.ts`, and add a section to the README.

## Tests (`logic/questions.test.ts`)

- Every temperature is a multiple of 2 and inside `(min, max)` for every level.
- No repeats in a round. No more than `MAX_ON_LABEL` answers on numbered lines.
- `countUpFrom(46, 10)` → `[40, 42, 44, 46]`, and `countUpFrom(40, 10)` → `[40]`.
- `hintFor` picks the odd-number hint, the "so close" hint and the default hint in the right cases.

## Open questions

- **°F or °C?** The draft uses °F because the site is US-focused. Making it a setting is easy (only the suffix and the key change), but that adds a second choice to setup.
- **Negative temperatures** (a "Cold" level down to −20°) need a minus key on the number pad. They are left out for now.
- **Other scales** (1° or 5° per line) could be a later level. The code reads `DEGREES_PER_LINE` from config, so the change is small. The on-screen key must then show the right number.
