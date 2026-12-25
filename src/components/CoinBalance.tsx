"use client";

import { CoinIcon } from "@/components/CoinIcon";
import { useCoins } from "@/lib/coins/use-coins";
import { formatCoins } from "@/lib/coins/wallet";
import { cn } from "@/lib/utils";

/** How many coins the player has, for the site header. */
export function CoinBalance() {
  const coins = useCoins();

  return (
    <p
      className={cn(
        "flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand-cream pr-4 pl-2 text-xl font-bold text-foreground tabular-nums",
        // Keep the space, but don't show 0 to someone who has coins.
        coins === null && "invisible",
      )}
    >
      {/* A new key replays the pop each time the number changes. */}
      <span key={coins} aria-hidden className="flex items-center gap-1.5 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-500">
        <CoinIcon className="text-2xl" />
        {coins ?? 0}
      </span>
      <span className="sr-only">You have {formatCoins(coins ?? 0)}</span>
    </p>
  );
}
