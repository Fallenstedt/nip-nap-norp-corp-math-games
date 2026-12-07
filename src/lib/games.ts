/**
 * Central list of games (metadata only — no game components here, so this
 * file can be imported from anywhere without creating import cycles). Icon
 * components are fine, as long as nothing they import leads back to this file.
 *
 * To add a game:
 *   1. Add an entry below.
 *   2. Build it in `src/games/<slug>/` and export it from that folder's index.ts.
 *   3. Map the slug to the component in `src/games/index.ts`.
 *   4. Set `status: "ready"`.
 */
import type { ReactNode } from "react";
import { ValueBlocksIcon } from "@/games/value-blocks/ValueBlocksIcon";
import { WhatTimeIcon } from "@/games/what-time/WhatTimeIcon";

export type GameStatus = "ready" | "coming-soon";

export type Game = {
  slug: string;
  title: string;
  description: string;
  /**
   * Shown on the game card and page header: a short symbol or emoji (objects
   * only — see AGENTS.md), or a function that returns one or a picture. Draw
   * pictures in `em` (e.g. `h-[1em]`) so they scale with the text size.
   */
  icon: string | (() => ReactNode);
  /** Tailwind background class for the card accent. */
  color: string;
  status: GameStatus;
};

export const games: Game[] = [
  {
    slug: "mystery-number",
    title: "Mystery Number",
    description: "One number is hiding in each problem. Can you find it? Practice + − × ÷.",
    icon: "?",
    color: "bg-violet-500",
    status: "ready",
  },
  {
    slug: "skip-counting",
    title: "Skip Counting",
    description: "Count by 2s, 5s, 10s and more. How far can you go?",
    icon: "🧮",
    color: "bg-sky-500",
    status: "ready",
  },
  {
    slug: "make-ten",
    title: "Make 10",
    description: "What goes with 7 to make 10? Find the missing partner for 10, 20 or 100.",
    icon: "10",
    color: "bg-emerald-500",
    status: "ready",
  },
  {
    slug: "odd-or-even",
    title: "Odd or Even",
    description: "Can every dot find a partner? Sort numbers into odd and even.",
    icon: "🎲",
    color: "bg-rose-500",
    status: "ready",
  },
  {
    slug: "coin-counter",
    title: "Coin Counter",
    description: "Add up pennies, nickels, dimes and quarters. How much money is there?",
    icon: "¢",
    color: "bg-amber-500",
    status: "ready",
  },
  {
    slug: "what-time",
    title: "What Time Is It?",
    description: "Read the clock: o'clock, half past, quarter to, and more.",
    icon: WhatTimeIcon,
    color: "bg-indigo-500",
    status: "ready",
  },
  {
    slug: "read-the-thermometer",
    title: "Read the Thermometer",
    description: "Each line is 2 degrees. How hot or cold is it?",
    icon: "🌡️",
    color: "bg-orange-500",
    status: "ready",
  },
  {
    slug: "value-blocks",
    title: "Value Blocks",
    description: "Count hundreds, tens and ones blocks, then write the sum: 200 + 30 + 4 = 234.",
    icon: ValueBlocksIcon,
    color: "bg-teal-500",
    status: "ready",
  },
];

export function getGame(slug: string): Game | undefined {
  return games.find((game) => game.slug === slug);
}
