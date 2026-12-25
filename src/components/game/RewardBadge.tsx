import { CoinIcon } from "@/components/CoinIcon";
import { useMinutesLeft } from "@/lib/coins/use-coins";
import { coinsFor, formatCoins, formatWait, MIN_RIGHT_ANSWERS, type Reward } from "@/lib/coins/wallet";
import { cn } from "@/lib/utils";

/** What a level pays, for its tile: a gold coin when it's ready, a grey one with a tick while it waits. */
export function RewardBadge({ reward }: { reward: Reward }) {
  const minutesLeft = useMinutesLeft(reward);
  const coins = coinsFor(reward);
  const ready = minutesLeft === 0;

  return (
    <span
      className={cn(
        "flex items-center gap-1 text-xl leading-none font-bold tabular-nums",
        !ready && "text-muted-foreground",
        minutesLeft === null && "invisible",
      )}
    >
      <CoinIcon className={cn("text-2xl", !ready && "opacity-50 grayscale")} />
      <span aria-hidden>{ready ? coins : "✓"}</span>
      <span className="sr-only">{ready ? formatCoins(coins) : "Coins collected"}</span>
    </span>
  );
}

/** Says how to earn the chosen level's coins, or when it pays again. Goes above the Start button. */
export function RewardNote({ reward }: { reward: Reward }) {
  const minutesLeft = useMinutesLeft(reward);

  return (
    <p
      aria-live="polite"
      className={cn(
        // Setup screens are as wide as their contents. Zero width keeps the
        // tiles from changing size with this text; min-w-full then fills the row.
        "w-0 min-w-full text-center text-lg font-semibold",
        minutesLeft === null && "invisible",
      )}
    >
      {minutesLeft
        ? `Coins collected! More in ${formatWait(minutesLeft)}.`
        : `Get ${MIN_RIGHT_ANSWERS} right to earn ${formatCoins(coinsFor(reward))}!`}
    </p>
  );
}
