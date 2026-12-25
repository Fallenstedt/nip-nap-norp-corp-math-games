<p align="center">
  <img src="public/icons/logo-round.png" alt="Nip Nap Norp Corp Math Games logo" width="220">
</p>

# Nip Nap Norp Corp Math Games

A small Next.js site of basic math games for kids. It can be installed as a Progressive Web App (PWA).

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command          | What it does                              |
| ---------------- | ----------------------------------------- |
| `npm run dev`    | Start the dev server                      |
| `npm run build`  | Production build                          |
| `npm run lint`   | ESLint (including the import-cycle check) |
| `npm test`       | Run the unit tests once (Vitest)          |
| `npm run test:watch` | Run tests in watch mode               |

## Project structure

```
src/
  app/
    layout.tsx            Root layout: header, footer, metadata, theme colour
    page.tsx              Home page
    manifest.ts           PWA web app manifest (served at /manifest.webmanifest)
    not-found.tsx         404 page
    dress-up/page.tsx     Dress up Bill
    games/
      page.tsx            List of all games
      [slug]/page.tsx     Individual game page (static per game)
  games/
    index.ts              Maps game slugs to their components
    mystery-number/       The Mystery Number game (see below)
    skip-counting/        Skip Counting
    make-ten/             Make 10
    odd-or-even/          Odd or Even
    coin-counter/         Coin Counter
    what-time/            What Time Is It?
    read-the-thermometer/ Read the Thermometer
    value-blocks/         Value Blocks
    dress-up/             Where the coins go (see "Dress Up")
  components/             Shared UI (SiteHeader, MobileNav, SiteFooter, GameCard,
                          GameGrid, NumberPad and ChoiceTile used by the games)
    game/                 Building blocks for games (see "Shared game pieces")
    ui/                   shadcn/ui components (button, card, badge, progress)
  lib/
    games.ts              Game registry (metadata only) — add new games here
    site.ts               Site name, brand colours, logo path, description
    splash-screens.json   iOS screen sizes that get a launch screen
    utils.ts              cn() class-name helper used by shadcn components
    celebrate.ts          Confetti celebrations (wraps canvas-confetti)
    coins/                Coins for finishing rounds (see "Coins")
    saved-store.ts        A value kept in localStorage, for useSyncExternalStore
    quiz.ts               Shared one-question-at-a-time round reducer
    random.ts             randomInt / pick / shuffle / uniqueItems
public/
  icons/logo.jpg          The logo — the source for every icon below
  icons/                  Round logo, PWA icons and Apple touch icon (generated)
  splash/                 iOS launch screens (generated)
  sprites/                Sheets with all of Bill's poses — the source for dress-up/pose
  dress-up/               Pictures for Dress Up: poses (generated), clothes, places, decorations
scripts/make-icons.mjs    Makes the icons, favicon and launch screens from the logo
scripts/cut-bill.mjs      Cuts Bill's poses out of the sheets
```

## UI components (shadcn/ui)

The project uses [shadcn/ui](https://ui.shadcn.com) (`new-york` style, Radix primitives, Lucide icons). Components live in `src/components/ui/` and are ours to edit.

Add more with:

```bash
npx shadcn@latest add dialog
```

The theme (colours, radius) is in `src/app/globals.css`. `--primary` (deep teal) and `--background` (cream) match `themeColor` and `backgroundColor` in `src/lib/site.ts`, so change them together.

## Branding

The colours come from the logo (`public/icons/logo.jpg`) and are Tailwind colours too:

| Colour     | Class prefix      | Hex       | Used for                                       |
| ---------- | ----------------- | --------- | ---------------------------------------------- |
| Teal       | `brand-teal`      | `#3cbece` | Focus rings, confetti; `--primary` is a darker teal (`#007889`) so white text on it is readable |
| Sunshine   | `brand-sunshine`  | `#f9cb5b` | Header stripe, hero border                      |
| Cream      | `brand-cream`     | `#fff5d1` | Hero background; the page is a lighter cream (`#fff9e5`) |
| Coral      | `brand-coral`     | `#ed553e` | Highlights (large text only — it's too light for small text) |
| Pink       | `brand-pink`      | `#e27f82` | Confetti                                       |

After changing the logo, remake the icons, favicon and launch screens:

```bash
node scripts/make-icons.mjs
```

## Navigation

The main links are listed once, in `src/components/nav-links.ts`. `SiteHeader` shows them on wide screens, and `MobileNav` shows them on phones (under 640 px) as a bar along the bottom. Game pages don't get the bar: it would sit right under the number pad, where a stray tap would lose the round.

The bar stays clear of the iPhone home indicator with `env(safe-area-inset-bottom)`, which needs `viewportFit: "cover"` in `src/app/layout.tsx`.

## Coins

A round with at least 8 right answers pays coins: 1 for an easy level, 2 for medium, 3 for hard. Second tries count; answers the game had to show don't. After a round with too few, the player can try again right away.

Once a level has paid, it doesn't pay again for 24 hours. Every level waits on its own, so there's another one to try. Players spend their coins in [Dress Up](#dress-up).

```
lib/coins/
  wallet.ts               Pure TypeScript, unit-tested: what a level pays, the right answers it takes,
                          the 24-hour wait, buying things — tweak them here
  use-coins.ts            Saves the wallet in localStorage; earnCoins(), spendCoins(), useWallet(),
                          useCoins(), useMinutesLeft()
components/
  CoinBalance.tsx         The count in the site header
  game/RewardBadge.tsx    What a level pays, on the setup screens
  game/AwardBanner.tsx    What the round paid, or why it didn't, on the results screens
```

Each game says what its levels pay in its `logic/config.ts`, as a `Reward`: an `id` and a difficulty.

| Game                                                      | What waits on its own        | Coins                                             |
| --------------------------------------------------------- | ---------------------------- | ------------------------------------------------- |
| Odd or Even, Coin Counter, What Time Is It?, Value Blocks | each level                   | 1, 2, 3                                           |
| Mystery Number                                            | each level of each operation | 1, 2, 3                                           |
| Make 10                                                   | each target                  | 10 → 1, 20 → 2, 100 → 3                           |
| Skip Counting                                             | each number                  | 1, 2, 5, 10 → 1; 3, 4, 6, 11 → 2; 7, 8, 9, 12 → 3 |
| Read the Thermometer                                      | the whole game               | 3                                                 |

- **A round needs at least 8 questions**, or it can never pay (`MIN_RIGHT_ANSWERS` in `wallet.ts`; a test checks every game).
- **Reward ids are saved on players' devices.** Renaming one makes that level pay again early.
- **Call `earnCoins()` from the handler that ends the round, not from an effect.** An effect runs again when the player comes back to the page. `GameFlow` does this for the games that use it.
- **What the player bought is in the wallet too.** Coins and purchases are saved in one go, so nobody can pay for something and not get it.
- **Coins stay in one browser on one device.** On an iPhone, Safari and the installed app each have their own.

## Dress Up

At `/dress-up`, players spend coins on clothes and poses for Bill, places to go, and decorations for each place. Some things go together in sets: Bill is a singer, so there's a rock star set (headphones, a guitar, drums, a concert stage), and there's a pirate set and a New Year's set too. Tapping something the player doesn't have yet opens a dialog with its price and a Buy button, or with how many more coins it takes.

```
src/games/dress-up/
  index.ts                Public export (DressUpGame)
  DressUpGame.tsx         Putting things on, buying them, moving them
  BillBanner.tsx          The link on the home page, with the stage just as the player left it
  use-look.ts             Saves Bill's look in localStorage
  logic/                  Pure TypeScript, unit-tested
    catalog.ts            Everything there is and what it costs — tweak the game here
    look.ts               What Bill wears and what's in each place
    *.test.ts
  components/
    Stage.tsx             The place with everything in it; without onMove it's a still picture
    Bill.tsx              Bill in a pose, dressed up
    Movable.tsx           Moving things with a finger, the mouse or the arrow keys
    Shelf.tsx             The tabs and tiles
    Picture.tsx           A thing in a square, for the tiles and the dialog
    BuyDialog.tsx         The price, the sum and the Buy button, or how many more coins it takes
    Caption.tsx           The name of the last thing put on, under the stage
    Price.tsx             A coin and a number
    hop.ts                The little jump when something is tapped or put on
```

Rules:

- Nothing goes on Bill before it's bought. There used to be a preview, and it confused some players.
- Bill wears one hat, one pair of glasses, one thing around the neck and one on the back.
- Every place has its own decorations. Something that's bought once can go in all of them.
- A thing that's moved comes to the front, like a sticker. That's how Bill gets onto the sofa (move Bill) or into the bath, the rowboat or the cardboard box (move it). Rugs, pictures, lights, the red carpet and the fireworks are `flat`: they stay behind everything else.
- Ids in the catalog are saved on players' devices. Renaming one takes the thing away from everyone who bought it.
- It isn't in `src/lib/games.ts`: that's the list of math games, which pay coins.

### Adding something to buy

1. Draw it as an SVG and save it as `public/dress-up/<kind>/<id>.svg`.
2. Add a line to `src/games/dress-up/logic/catalog.ts`. `npm test` checks that the picture is there and that the measurements match.

**Clothes** (`hat`, `face`, `neck`, `back`) are drawn once and fit all 16 poses. Bill's head is the same drawing in every pose, so a pose only says where the head is and how far it leans. Draw for a Bill who looks left, with (0, 0) in the middle of the head. The picture's `viewBox` is its `box` in the catalog.

| Part of Bill   | Where                             |
| -------------- | --------------------------------- |
| Head           | a circle with a radius of 130     |
| Eyes           | (−86, −11) and (38, −2)           |
| Edge of a hat  | about y = −72                     |
| Neck           | (−5, 128)                         |

**Decorations** (`decor`) have a `viewBox` of `0 0 width height`, which is their `size` in the catalog; `start` is where the middle of the bottom edge goes. A place is 1000 × 800 and Bill is about 450 high.

**Places** (`place`) are 1000 × 800, in soft colours and without dark outlines, so that Bill and the furniture stand out.

**Poses** (`pose`) are cut from the sheets in `public/sprites/`. After changing a sheet, run `node scripts/cut-bill.mjs`.

To match Bill, use flat colours with one shade and one highlight, and a round `#3b1406` outline (8 wide on clothes, 6 on decorations). The emoji rule in `AGENTS.md` goes for these pictures too: objects only, no faces or animals.

### Why there's no game engine

The game is pictures on top of each other that can be dragged. HTML and SVG do that on their own, stay sharp on every screen, and work with a keyboard and a screen reader. [Phaser](https://phaser.io) (4.3) would add about 400 KB of JavaScript (gzipped) to a page that loads 190 KB of it now. The rules in `logic/` don't know how anything is drawn, so an engine can still be added if the game grows into something with physics or lots of moving parts.

## Celebrations

`src/lib/celebrate.ts` wraps [canvas-confetti](https://github.com/catdad/canvas-confetti) with presets in the site's colours. Call it from client components (e.g. in an event handler):

```ts
import { celebrate, stopCelebrations } from "@/lib/celebrate";

celebrate();                              // "correct" — quick pop
celebrate("correct", { from: buttonEl }); // burst from an element
celebrate("streak");                      // two-sided burst
celebrate("win");                         // big finish
const stop = celebrate("fireworks", { durationMs: 4000 });
celebrate("emoji", { emoji: ["⭐", "🎉"] });
const stopParty = celebrate("party");     // win + fireworks + emoji waves (4s)
stopCelebrations();                       // stop everything and clear the screen
```

The library loads lazily on first use, does nothing on the server, and is skipped for users with "reduce motion" turned on. `celebrateCustom(options)` passes raw canvas-confetti options through.

## Code structure

Imports only flow one way, and ESLint (`import/no-cycle`) fails the lint if a cycle sneaks in:

```
app/  ──▶  games/index.ts  ──▶  games/<game>/  ──▶  components/ui, lib/
  └────────────────────────────────────────────────▶  lib/
```

- `src/lib/` and `src/components/ui/` never import from `src/games/` or `src/app/`.
- Games never import each other.
- Inside a game: `components/ ──▶ logic/`. The `logic/` folder is plain TypeScript (no React), so it's easy to test.

## Games

### Mystery Number (`src/games/mystery-number/`)

One number in `x ○ y = z` is hidden; the player finds it. Pick + − × ÷ and a level, then play a round of 10.

```
mystery-number/
  index.ts                Public export (MysteryNumberGame)
  MysteryNumberGame.tsx   Switches between setup → play → results
  logic/                  Pure TypeScript, unit-tested
    types.ts              Shared types
    config.ts             Levels, round length, tries — tweak the game here
    questions.ts          Question generation + answer checking
    round.ts              Round state machine (reducer for useReducer)
    *.test.ts
  components/
    SetupScreen.tsx       Choose operation + level
    PlayScreen.tsx        Equation, number pad, feedback, progress
    Equation.tsx          `x ○ y = z` with the mystery box
    ResultsScreen.tsx     Score, stars, problems to review
    styles.ts             Colours/emoji per operation and level
```

Rules:

- **Levels:** Level 1 is 1–10, Level 2 is 1–20, Level 3 is 1–100 (`logic/config.ts`). For + and × the two numbers being combined come from the range. − and ÷ are built backwards from + and × (e.g. `(a × b) ÷ b = a`), so answers are always whole numbers.
- **Tries:** a wrong answer gets "try again"; after 2 wrong tries the answer is shown and the game moves on.
- **Celebrations:** small confetti for each correct answer, and a `party` (confetti, fireworks and waves of emoji) at the end of every round; a perfect round gets a longer one and a trophy.
- Works with taps or a physical keyboard (digits, Backspace, Esc to clear, Enter to check/next).

### Skip Counting (`src/games/skip-counting/`)

Pick a number from 1 to 12 and count by it to its 11th multiple: 2, 4, 6, … 22. Each number is typed in order and fills a path of spots, six to a row.

```
skip-counting/
  index.ts                Public export (SkipCountingGame)
  SkipCountingGame.tsx    Switches between setup → play → results
  logic/                  Pure TypeScript, unit-tested
    types.ts              Shared types
    config.ts             Count-by choices, how far to count, tries — tweak the game here
    sequence.ts           The numbers to count
    round.ts              Round state machine (reducer for useReducer)
    *.test.ts
  components/
    SetupScreen.tsx       Choose the number
    PlayScreen.tsx        Number path, number pad, feedback, progress
    NumberTrack.tsx       The path of counted / current / upcoming spots
    ResultsScreen.tsx     Party, the full count coloured by how each went
    styles.ts             Colours per outcome
```

Rules:

- **No levels:** every round counts 11 numbers, e.g. 2 → 22 or 12 → 132 (`STEPS` in `logic/config.ts`).
- **Tries:** a wrong answer gets a hint ("What's 8 + 2?"); after 2 wrong tries the number is shown and the count carries on. A right answer moves straight to the next spot.
- **Celebrations:** a small confetti pop for each right answer, and a `party` (confetti, fireworks and waves of emoji) at the end of every round; a perfect round gets a longer one and a trophy.
- Works with taps or a physical keyboard (digits, Backspace, Esc to clear, Enter to check).

### Make 10 (`src/games/make-ten/`)

`7 + ? = 10`: find the partner that makes 10, 20 or 100 (chosen on setup). The target is drawn as ten-frames (10, 20) or a hundred square (100) with the known part filled in, so the empty squares are the answer. Make 100 uses multiples of 5.

### Odd or Even (`src/games/odd-or-even/`)

Tap Odd or Even (or press O / E). Level 1 (1–10) and Level 2 (1–20) show the number as dots in pairs; an odd number has one dot left over. Level 3 (10–999) has no dots. With only two choices, one wrong pick shows the answer. Right answers move on by themselves, and a streak shows from 3 in a row.

### Coin Counter (`src/games/coin-counter/`)

Add up a handful of US coins, laid out biggest first, and type the total in cents. Level 1: nickels and pennies (up to 30¢). Level 2: adds dimes (up to 70¢). Level 3: adds quarters (up to 99¢). After a wrong try, the running total appears under each coin.

### What Time Is It? (`src/games/what-time/`)

Read an analog clock and pick the time from 4 choices (or press 1–4). Level 1: o'clock. Level 2: quarter past, half past, quarter to. Level 3: 5-minute steps. Wrong choices are the mistakes kids really make (the hour next door, or the hands swapped). Answers are also said in words ("quarter to 4").

## Shared game pieces

Make 10, Odd or Even, Coin Counter and What Time Is It? are built from shared parts, so a new one-question-at-a-time game is mostly its question logic and its picture:

- `lib/quiz.ts`: the round reducer. Answers are typed (number pad) or picked (choices); it handles tries, revealing the answer, and outcomes.
- `components/game/GameFlow.tsx`: the setup → play → results screens. Pays the round's coins.
- `components/game/PlayLayout.tsx`, `RoundHeader.tsx`, `AnswerBox.tsx`, `ChoiceButton.tsx`, `QuizActionButton.tsx`: the play screen.
- `components/game/LevelSetup.tsx` and `levels.ts`: a Level 1 / 2 / 3 setup screen. Players see "Level 1–3"; in code the ids are still `easy` / `medium` / `hard`. `LevelNumber.tsx` draws the numeral like the logo's digits (blue 1, pink 2, green 3), and `LevelLabel` shows "Level 2" in a round's header.
- `components/game/RoundResults.tsx`: the results screen with the party and "Let's remember these".
- `components/game/hooks.ts`: keyboard handling and the confetti pop for right answers.

Mystery Number and Skip Counting still have their own versions of these.

### Read the Thermometer (`src/games/read-the-thermometer/`)

A thermometer shows a temperature; the player types it. Each line stands for 2 degrees, and only some lines have numbers, so the player counts up by 2s from the number below the red line. Design notes: [docs/games/read-the-thermometer.md](docs/games/read-the-thermometer.md).

```
read-the-thermometer/
  ReadTheThermometerGame.tsx  GameFlow + LevelSetup + RoundResults
  logic/
    config.ts                 Levels, degrees per line, unit — tweak the game here
    questions.ts              Round generation, count-up steps, wrong-answer kinds
  components/
    PlayScreen.tsx            Thermometer, answer box, number pad, hints
    Thermometer.tsx           The SVG (no game logic)
```

Rules:

- **Levels:** Level 1 is 0–50° and Level 2 is 0–100°, with a number every 10°; Level 3 is 0–100° with a number only every 20° (longer lines still mark each 10°).
- Answers are always on a line (even numbers), never at the very top or bottom, and at most 2 per round sit right on a number.
- **Tries:** 2. Hints spot an odd answer ("each line is 2 degrees") and an answer one line off. A reveal lights up the lines counted from the number below.

### Value Blocks (`src/games/value-blocks/`)

Hundreds (10×10 squares), tens (rods) and ones (cubes) are shown; the player writes them as a sum, box by box: `200 + 30 + 4 = 234`. Design notes: [docs/games/value-blocks.md](docs/games/value-blocks.md).

```
value-blocks/
  ValueBlocksGame.tsx     GameFlow + LevelSetup + RoundResults
  logic/
    config.ts             Levels, place values, timings — tweak the game here
    questions.ts          Round generation, answers per box
    boxes.ts              Flat box list ↔ question/box, outcome per question
    hints.ts              Prompts, hints and reveals for each box
  components/
    PlayScreen.tsx        Blocks, sum row, number pad
    Blocks.tsx            The block picture
    SumRow.tsx            [ ] + [ ] + [ ] = [ ]
    styles.ts             Colour per place
```

Rules:

- **Levels:** Level 1 is tens and ones; Level 2 is 1–3 hundreds plus tens and ones; Level 3 goes up to 999 with the blocks mixed up, and some questions have an empty group (`500 + 6 = 506`, no box for it).
- Each box is one answer in the shared `lib/quiz` reducer (the round is one flat list of boxes); a question scores as its worst box, so the results are out of 10.
- **Tries:** 2 per box. A right box moves on by itself; a finished sum waits for Next. Hints spot typing the count instead of the value ("There are 2 hundreds. What are 2 hundreds worth?") and answers one block off.

## Adding a game

1. Add an entry to `src/lib/games.ts`.
2. Build it in `src/games/<slug>/` with an `index.ts` that exports the component (a client component with `"use client"`).
3. Say what each level pays with a `rewardFor` in its `logic/config.ts` (see "Coins"), and list it in `src/games/rewards.test.ts`.
4. Map the slug to the component in `src/games/index.ts` and set the game's `status` to `"ready"`.

## Installing as an app (PWA)

`src/app/manifest.ts` and the icons make the site installable. When the installed app opens, it shows the logo on cream as its launch screen: Android builds this from the manifest (`background_color` and the 512 px icon); iOS uses the startup images in `public/splash/`, listed in `src/app/layout.tsx`.

- **Chrome / Edge (desktop or Android):** use the install icon in the address bar or "Add to Home screen".
- **iOS Safari:** Share → "Add to Home Screen".

Installation needs HTTPS (or `localhost`). Offline play would need a service worker, which isn't added yet.
