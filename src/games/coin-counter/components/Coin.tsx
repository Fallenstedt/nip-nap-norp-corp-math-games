import { cn } from "@/lib/utils";
import { COINS, type CoinId } from "../logic/config";

/** Sizes follow the real coins (the dime is the smallest!). */
const COIN_LOOK: Record<CoinId, string> = {
  quarter: "size-[3.9rem] sm:size-24 text-lg sm:text-2xl border-slate-400 bg-gradient-to-br from-slate-100 to-slate-300 text-slate-700",
  dime: "size-[2.9rem] sm:size-[4.4rem] text-sm sm:text-lg border-slate-400 bg-gradient-to-br from-slate-100 to-slate-300 text-slate-700",
  nickel: "size-[3.4rem] sm:size-[5.2rem] text-base sm:text-xl border-slate-500 bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800",
  penny: "size-[3.1rem] sm:size-[4.7rem] text-sm sm:text-lg border-orange-600 bg-gradient-to-br from-orange-200 to-orange-400 text-orange-900",
};

export function Coin({ coin }: { coin: CoinId }) {
  return (
    <span
      className={cn(
        COIN_LOOK[coin],
        "grid shrink-0 place-items-center rounded-full border-4 font-bold shadow-md ring-2 ring-white/60 ring-inset",
      )}
    >
      {COINS[coin].value}¢
    </span>
  );
}
