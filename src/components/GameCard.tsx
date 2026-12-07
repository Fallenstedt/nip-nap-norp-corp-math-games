import Link from "next/link";
import type { Game } from "@/lib/games";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GameIcon } from "@/components/GameIcon";
import { cn } from "@/lib/utils";

export function GameCard({ game }: { game: Game }) {
  const comingSoon = game.status === "coming-soon";

  return (
    <Link
      href={`/games/${game.slug}`}
      className="group flex w-full rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
    >
      <Card className="w-full gap-0 overflow-hidden py-0 transition group-hover:-translate-y-1 group-hover:shadow-xl">
        <div className={cn(game.color, "grid h-28 place-items-center text-6xl font-bold text-white")}>
          <span aria-hidden>
            <GameIcon game={game} />
          </span>
        </div>
        <CardHeader className="gap-1 py-4">
          <CardTitle className="text-xl font-bold">{game.title}</CardTitle>
          <CardDescription className="text-base">{game.description}</CardDescription>
          {comingSoon && (
            <Badge variant="secondary" className="mt-2 uppercase tracking-wide">
              Coming soon
            </Badge>
          )}
        </CardHeader>
      </Card>
    </Link>
  );
}
