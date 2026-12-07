import type { Game } from "@/lib/games";

/** A game's icon: its emoji/text, or whatever its icon function draws. */
export function GameIcon({ game }: { game: Game }) {
  return typeof game.icon === "function" ? game.icon() : game.icon;
}
