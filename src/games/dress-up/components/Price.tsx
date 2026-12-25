import { CoinIcon } from "@/components/CoinIcon";
import { formatCoins } from "@/lib/coins/wallet";

/** A coin and a number, as big as the text around it. */
export function Price({ coins }: { coins: number }) {
  return (
    <span className="flex items-center gap-1 tabular-nums">
      <CoinIcon className="size-[1.2em]" />
      <span aria-hidden>{coins}</span>
      <span className="sr-only">{formatCoins(coins)}</span>
    </span>
  );
}
