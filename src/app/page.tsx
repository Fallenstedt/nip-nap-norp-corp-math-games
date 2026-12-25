import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GameGrid } from "@/components/GameGrid";
import { BillBanner } from "@/games/dress-up/BillBanner";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <div className="flex flex-col gap-12">
      {/* Cream with a sunshine border, like the middle and rim of the logo. */}
      <section className="grid items-center gap-6 rounded-3xl border-4 border-brand-sunshine bg-[radial-gradient(circle_at_30%_40%,white,var(--brand-cream)_70%)] px-6 py-8 shadow-lg sm:grid-cols-[auto_1fr] sm:gap-10 sm:px-10 sm:py-10">
        <Image
          src={site.logo}
          alt={site.name}
          width={288}
          height={288}
          priority
          className="mx-auto size-56 drop-shadow-xl sm:size-64 md:size-72"
        />
        <div className="flex flex-col items-center gap-4 text-center sm:items-start sm:text-left">
          <h1 className="text-4xl font-bold sm:text-5xl">
            Let&apos;s play with{" "}
            <span className="text-brand-coral">numbers!</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Pick a game, practice your math, and have fun.
          </p>
          <Button
            asChild
            size="lg"
            className="h-14 rounded-full px-10 text-xl font-bold shadow transition hover:scale-105"
          >
            <Link href="/games">Start playing</Link>
          </Button>
        </div>
      </section>

      <BillBanner />

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Games</h2>
        <GameGrid />
      </section>
    </div>
  );
}
