import Link from "next/link";
import { CoinIcon } from "@/components/CoinIcon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { formatCoins } from "@/lib/coins/wallet";
import type { Item } from "../logic/catalog";
import type { Look } from "../logic/look";
import { Picture } from "./Picture";
import { Price } from "./Price";

/** Something the player tapped but doesn't have yet, and how many coins they had then. */
export type Offer = { item: Item; coins: number };

type BuyDialogProps = {
  /** Kept after the dialog closes, so what it says doesn't change while it fades out. */
  offer: Offer | null;
  open: boolean;
  look: Look;
  onBuy: (item: Item) => void;
  onClose: () => void;
};

const BIG_BUTTON = "h-14 w-full rounded-full text-2xl font-bold shadow short:h-12";

/** What a thing costs and a Buy button, or how many more coins it takes. */
export function BuyDialog({ offer, open, look, onBuy, onClose }: BuyDialogProps) {
  if (!offer) return null;
  const { item, coins } = offer;
  const left = coins - item.price;

  return (
    <Dialog open={open} onOpenChange={(stillOpen) => stillOpen || onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100svh-2rem)] gap-3 overflow-y-auto rounded-3xl border-4 border-brand-sunshine p-5 text-center sm:max-w-xs short:gap-2 short:p-4"
      >
        <div className="mx-auto w-36 short:w-20">
          <Picture item={item} look={look} />
        </div>
        <DialogTitle className="text-3xl font-bold">{item.name}</DialogTitle>
        {left >= 0 ? (
          <DialogDescription className="flex items-center justify-center gap-1.5 text-xl font-semibold text-foreground tabular-nums">
            <CoinIcon />
            <span aria-hidden>
              {coins} − {item.price} = {left} left
            </span>
            <span className="sr-only">You will have {formatCoins(left)} left.</span>
          </DialogDescription>
        ) : (
          <>
            <DialogDescription className="text-xl font-semibold text-foreground">
              You need {-left} more {left === -1 ? "coin" : "coins"}.
              <span className="sr-only"> You have {formatCoins(coins)}.</span>
            </DialogDescription>
            {/* How close the player is: the coins they have, on the way to the price. */}
            <div aria-hidden className="flex items-center gap-2 text-lg font-bold">
              <Price coins={coins} />
              <Progress value={(coins / item.price) * 100} className="h-4 flex-1" />
              <Price coins={item.price} />
            </div>
          </>
        )}
        {/* The first button gets the focus, so a stray Enter doesn't spend coins. It's shown at the bottom. */}
        <DialogFooter className="mt-1 sm:flex-col-reverse">
          <DialogClose asChild>
            <Button variant="ghost" className="h-11 rounded-full text-lg font-semibold short:h-9">
              Not now
            </Button>
          </DialogClose>
          {left >= 0 ? (
            <Button onClick={() => onBuy(item)} className={BIG_BUTTON}>
              Buy <span className="sr-only">for</span> <Price coins={item.price} />
            </Button>
          ) : (
            <Button asChild className={BIG_BUTTON}>
              <Link href="/games">Earn coins</Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
