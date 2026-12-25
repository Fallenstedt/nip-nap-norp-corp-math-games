import { Shirt } from "lucide-react";
import Link from "next/link";
import { CoinIcon } from "@/components/CoinIcon";
import { Button } from "@/components/ui/button";
import { useMinutesLeft, type Award } from "@/lib/coins/use-coins";
import { coinsFor, formatCoins, formatWait, MIN_RIGHT_ANSWERS } from "@/lib/coins/wallet";

/** The coins a finished round paid, or why it didn't pay. */
export function AwardBanner({ award: { reward, right, result } }: { award: Award }) {
  const minutesLeft = useMinutesLeft(reward);
  const coins = coinsFor(reward);

  if (result === "waiting") {
    return (
      <p className="text-lg text-balance text-muted-foreground">
        You already collected these coins. {minutesLeft ? `More in ${formatWait(minutesLeft)}!` : "Play again for more!"}
      </p>
    );
  }

  if (result === "too-few-right") {
    return (
      <p className="text-lg font-semibold text-balance">
        You got {right} right. Get {MIN_RIGHT_ANSWERS} right to earn {formatCoins(coins)}!
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="flex items-center gap-3 rounded-full border-4 border-brand-sunshine bg-white py-2 pr-6 pl-4 text-2xl font-bold shadow-md motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-500 sm:text-3xl">
        <span aria-hidden className="flex gap-1">
          {Array.from({ length: coins }, (_, i) => (
            <CoinIcon key={i} className="text-4xl" />
          ))}
        </span>
        +{formatCoins(coins)}!
      </p>
      <Button asChild variant="link" className="h-11 text-lg font-bold">
        <Link href="/dress-up">
          <Shirt aria-hidden className="size-6" strokeWidth={2.5} />
          Dress up Bill
        </Link>
      </Button>
    </div>
  );
}
