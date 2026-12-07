import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameIcon } from "@/components/GameIcon";
import { Card } from "@/components/ui/card";
import { gameComponents } from "@/games";
import { games, getGame } from "@/lib/games";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  return { title: game?.title ?? "Game not found", description: game?.description };
}

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();

  const GameComponent = game.status === "ready" ? gameComponents[game.slug] : undefined;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" className="shrink-0 text-primary" aria-label="All games">
          <Link href="/games">
            <ArrowLeft className="size-6" />
          </Link>
        </Button>
        <span
          aria-hidden
          className={cn(game.color, "grid size-10 shrink-0 place-items-center rounded-xl text-2xl font-bold text-white")}
        >
          <GameIcon game={game} />
        </span>
        <h1 className="text-2xl font-bold sm:text-3xl">{game.title}</h1>
      </div>

      {GameComponent ? (
        <GameComponent />
      ) : (
        <Card className="grid min-h-80 place-items-center border-4 border-dashed p-8 text-center shadow-none">
          <p className="text-xl text-muted-foreground">This game is coming soon!</p>
        </Card>
      )}
    </div>
  );
}
