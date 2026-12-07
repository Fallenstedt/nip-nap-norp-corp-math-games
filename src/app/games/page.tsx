import type { Metadata } from "next";
import { GameGrid } from "@/components/GameGrid";

export const metadata: Metadata = {
  title: "All games",
};

export default function GamesPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">All games</h1>
      <GameGrid />
    </div>
  );
}
