"use client";

import Image from "next/image";
import Link from "next/link";
import { Bill } from "./components/Bill";
import { findItem, pictureOf } from "./logic/catalog";
import { wornIn } from "./logic/look";
import { useLook } from "./use-look";

/** A link to the dress-up game, with Bill just as the player left things. */
export function BillBanner() {
  const look = useLook();

  return (
    <Link
      href="/dress-up"
      className="flex items-center gap-4 overflow-hidden rounded-3xl border-4 border-brand-sunshine bg-card pr-4 shadow-lg transition outline-none hover:-translate-y-1 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-ring/50 sm:gap-8"
    >
      {/* Empty until the page knows what the player saved. */}
      <span className="relative h-40 w-36 shrink-0 bg-brand-cream sm:w-80">
        {look && (
          <>
            <Image src={pictureOf(findItem("place", look.place)!)} alt="" fill className="object-cover object-bottom" />
            <Bill
              pose={findItem("pose", look.pose)!}
              wearing={wornIn(look)}
              className="absolute inset-0 size-full origin-bottom motion-safe:animate-breathe"
            />
          </>
        )}
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-2xl font-bold sm:text-3xl">Dress up Bill</span>
        <span className="text-lg leading-snug text-muted-foreground">Spend your coins on hats, poses and places.</span>
      </span>
    </Link>
  );
}
