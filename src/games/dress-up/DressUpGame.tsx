"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { celebrate, preloadCelebrations } from "@/lib/celebrate";
import { spendCoins, useWallet } from "@/lib/coins/use-coins";
import { owns, type Wallet } from "@/lib/coins/wallet";
import { BuyDialog, type Offer } from "./components/BuyDialog";
import { Caption } from "./components/Caption";
import { hop } from "./components/hop";
import { Shelf } from "./components/Shelf";
import { Stage, StageFrame } from "./components/Stage";
import type { Item } from "./logic/catalog";
import { isOn, moveTo, putOn, takeOff, type Look } from "./logic/look";
import { saveLook, useLook } from "./use-look";

/** Dress up Bill and decorate places with things bought with coins. */
export function DressUpGame() {
  const wallet = useWallet();
  const look = useLook();
  if (!wallet || !look) return <Layout stage={<StageFrame />} />;
  return <DressingRoom wallet={wallet} look={look} />;
}

function DressingRoom({ wallet, look }: { wallet: Wallet; look: Look }) {
  /**
   * Something the player tapped but doesn't have yet. It goes on Bill only once
   * it's bought: trying things on first confused some players.
   */
  const [offer, setOffer] = useState<Offer | null>(null);
  const [buying, setBuying] = useState(false);
  /** The last thing the player put on. */
  const [picked, setPicked] = useState<Item | null>(null);
  const billRef = useRef<HTMLDivElement>(null);
  useEffect(preloadCelebrations, []);

  function pick(item: Item) {
    if (!owns(wallet, item)) {
      setOffer({ item, coins: wallet.coins });
      setBuying(true);
      return;
    }
    const on = isOn(look, item);
    saveLook(on ? takeOff(look, item) : putOn(look, item));
    setPicked(on ? null : item);
    hop(billRef.current);
  }

  function buy(item: Item) {
    if (!spendCoins(item)) return;
    saveLook(putOn(look, item));
    setPicked(item);
    setBuying(false);
    celebrate("streak", { from: billRef.current });
    hop(billRef.current);
  }

  return (
    <>
      <Layout
        stage={
          <StageFrame>
            <Stage look={look} onMove={(id, to) => saveLook(moveTo(look, id, to))} billRef={billRef} />
          </StageFrame>
        }
        bar={<Caption item={picked} />}
      >
        <Shelf look={look} wallet={wallet} onPick={pick} />
      </Layout>
      <BuyDialog offer={offer} open={buying} look={look} onBuy={buy} onClose={() => setBuying(false)} />
    </>
  );
}

/**
 * The stage above the shelf, or next to it on wide screens. The stage is 1.25
 * times as wide as it's high, so its width decides if everything fits: next to
 * the shelf, the rems are the height of the header, the title and the caption.
 */
function Layout({ stage, bar, children }: { stage: ReactNode; bar?: ReactNode; children?: ReactNode }) {
  return (
    <div className="grid touch-manipulation items-start gap-3 select-none landscape:grid-cols-[min(58%,calc((100svh-13rem)*1.25))_1fr] landscape:gap-6 short:landscape:grid-cols-[min(58%,calc((100svh-9rem)*1.25))_1fr]">
      {/* Stays in view while the player looks through the shelf. */}
      <div className="sticky top-0 z-10 portrait:-mx-4 portrait:bg-background portrait:px-4 portrait:pt-2 landscape:top-2">
        <div className="mx-auto portrait:max-w-[calc(45svh*1.25)] portrait:short:max-w-[calc(38svh*1.25)]">{stage}</div>
        {bar}
      </div>
      {children}
    </div>
  );
}
