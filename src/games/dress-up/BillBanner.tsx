"use client";

import Link from "next/link";
import { Stage } from "./components/Stage";
import { useLook } from "./use-look";

/** A link to the dress-up game, with Bill and the place just as the player left them. */
export function BillBanner() {
  const look = useLook();

  return (
    <Link
      href="/dress-up"
      className="flex flex-col overflow-hidden rounded-3xl border-4 border-brand-sunshine bg-card shadow-lg transition outline-none hover:-translate-y-1 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-ring/50 sm:flex-row sm:items-center sm:gap-8"
    >
      {/* The whole stage, so nothing in it gets cut off. Empty until the page knows what the player saved. */}
      <div aria-hidden className="relative isolate aspect-5/4 shrink-0 overflow-hidden bg-brand-cream sm:w-80">
        {look && <Stage look={look} />}
      </div>
      <span className="flex flex-col gap-1 p-4 sm:py-0 sm:pr-4 sm:pl-0">
        <span className="text-2xl font-bold sm:text-3xl">Dress up Bill</span>
        <span className="text-lg leading-snug text-muted-foreground">Spend your coins on hats, poses and places.</span>
      </span>
    </Link>
  );
}
