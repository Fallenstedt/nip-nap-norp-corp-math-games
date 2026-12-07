import { games } from "@/lib/games";
import { GameCard } from "./GameCard";

export function GameGrid() {
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {games.map((game) => (
        <li key={game.slug} className="flex">
          <GameCard game={game} />
        </li>
      ))}
    </ul>
  );
}
