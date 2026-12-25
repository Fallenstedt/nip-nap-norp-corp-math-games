"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { celebrate, preloadCelebrations } from "@/lib/celebrate";
import { spendCoins, useWallet } from "@/lib/coins/use-coins";
import { owns, type Wallet } from "@/lib/coins/wallet";
import { BuyBar } from "./components/BuyBar";
import { hop } from "./components/hop";
import { Shelf } from "./components/Shelf";
import { Stage, StageFrame } from "./components/Stage";
import type { Item, Point } from "./logic/catalog";
import { isOn, moveTo, putOn, takeOff, type Look } from "./logic/look";
import { saveLook, useLook } from "./use-look";

/** Dress up Bill and decorate places with things bought with coins. Everything can be tried on first. */
export function DressUpGame() {
  const wallet = useWallet();
  const saved = useLook();
  if (!wallet || !saved) return <Layout stage={<StageFrame />} />;
  return <DressingRoom wallet={wallet} saved={saved} />;
}

function DressingRoom({ wallet, saved }: { wallet: Wallet; saved: Look }) {
  /** Something the player doesn't have yet. It's on show, but it isn't saved. */
  const [trying, setTrying] = useState<{ item: Item; at?: Point } | null>(null);
  /** The last thing the player put on. */
  const [picked, setPicked] = useState<Item | null>(null);
  const billRef = useRef<HTMLDivElement>(null);
  useEffect(preloadCelebrations, []);

  /** What's on show. */
  const look = trying ? putOn(saved, trying.item, saved.place, trying.at) : saved;

  function pick(item: Item) {
    if (trying?.item === item) {
      setTrying(null);
    } else if (!owns(wallet, item)) {
      setTrying({ item });
    } else {
      const on = isOn(look, item);
      // Decorations go in the place on show, even if the player is only trying it.
      saveLook(on ? takeOff(saved, item, look.place) : putOn(saved, item, look.place));
      setPicked(on ? null : item);
      // The thing that's being tried on stays, unless it's in the way.
      if (trying?.item.kind === item.kind && item.kind !== "decor") setTrying(null);
    }
    hop(billRef.current);
  }

  function buyIt() {
    if (!trying || !spendCoins(trying.item)) return;
    saveLook(look);
    setPicked(trying.item);
    setTrying(null);
    celebrate("streak", { from: billRef.current });
    hop(billRef.current);
  }

  function move(id: string, to: Point) {
    if (trying?.item.id === id) setTrying({ ...trying, at: to });
    else saveLook(moveTo(saved, look.place, id, to));
  }

  return (
    <Layout
      stage={<Stage look={look} onMove={move} billRef={billRef} />}
      bar={<BuyBar item={trying?.item ?? picked} wallet={wallet} onBuy={buyIt} />}
    >
      <Shelf look={look} wallet={wallet} onPick={pick} />
    </Layout>
  );
}

/**
 * The stage above the shelf, or next to it on wide screens. The stage is 1.25
 * times as wide as it's high, so its width decides if everything fits: next to
 * the shelf, the rems are the height of the header, the title and the buy bar.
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
