import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { formatCoins, owns, type Wallet } from "@/lib/coins/wallet";
import type { Item } from "../logic/catalog";
import { Price } from "./Price";

const BUTTON_CLASS = "h-11 rounded-full px-3 text-lg font-bold shadow @2xs:h-12 @2xs:px-5 @2xs:text-xl";

type BuyBarProps = {
  /** What Bill is trying on, or the last thing the player put on. */
  item: Item | null;
  wallet: Wallet;
  onBuy: () => void;
};

/** Under the stage: what the thing on show is called, and how to get it if the player doesn't have it yet. */
export function BuyBar({ item, wallet, onBuy }: BuyBarProps) {
  if (!item) return <Bar title="What should Bill wear?">Tap things to try them on.</Bar>;

  if (owns(wallet, item)) {
    return <Bar title={item.name}>{item.kind === "decor" ? "Drag it where you like!" : "Looking good, Bill!"}</Bar>;
  }

  const left = wallet.coins - item.price;
  if (left < 0) {
    return (
      <Bar
        title={item.name}
        action={
          <Button asChild className={BUTTON_CLASS}>
            <Link href="/games">Earn coins</Link>
          </Button>
        }
      >
        You need {-left} more {left === -1 ? "coin" : "coins"}.
      </Bar>
    );
  }

  return (
    <Bar
      title={item.name}
      action={
        <Button onClick={onBuy} className={BUTTON_CLASS}>
          Buy <span className="sr-only">for</span> <Price coins={item.price} />
        </Button>
      }
    >
      <span aria-hidden className="tabular-nums">
        {wallet.coins} − {item.price} = {left} left
      </span>
      <span className="sr-only">You will have {formatCoins(left)} left.</span>
    </Bar>
  );
}

/** On a phone in landscape it's only as wide as the small stage, so everything in it is smaller there. */
function Bar({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="@container">
      <div className="flex min-h-16 items-center justify-between gap-2 px-1 @2xs:px-2">
        <p aria-live="polite" className="flex min-w-0 flex-col gap-0.5 text-balance">
          <span className="text-lg leading-none font-bold @2xs:text-xl">{title}</span>
          <span className="text-sm leading-tight font-medium text-muted-foreground @2xs:text-base">{children}</span>
        </p>
        {action}
      </div>
    </div>
  );
}
