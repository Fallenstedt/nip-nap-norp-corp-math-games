import Image from "next/image";
import { Tabs } from "radix-ui";
import { ChoiceTile } from "@/components/ChoiceTile";
import { owns, type Wallet } from "@/lib/coins/wallet";
import { cn } from "@/lib/utils";
import { pictureOf, TABS, type Item } from "../logic/catalog";
import { isOn, wornIn, type Look } from "../logic/look";
import { Bill } from "./Bill";
import { Price } from "./Price";

type ShelfProps = {
  /** How Bill looks right now, with the thing being tried on. */
  look: Look;
  wallet: Wallet;
  onPick: (item: Item) => void;
};

/** Everything there is to put on Bill or in the room, in tabs. */
export function Shelf({ look, wallet, onPick }: ShelfProps) {
  return (
    <Tabs.Root defaultValue={TABS[0].id} className="@container flex min-w-0 flex-col gap-3">
      <Tabs.List
        aria-label="Things for Bill"
        className="grid grid-cols-3 gap-1 rounded-3xl bg-white p-1.5 shadow-sm @2xs:grid-cols-6"
      >
        {TABS.map(({ id, label, icon }) => (
          <Tabs.Trigger
            key={id}
            value={id}
            className="flex min-w-0 flex-col items-center gap-1 rounded-2xl py-1.5 text-xs font-semibold text-muted-foreground transition outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground @sm:text-sm"
          >
            <Image src={`/dress-up/${icon}`} alt="" width={36} height={36} loading="eager" className="size-8 object-contain @sm:size-9" />
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {TABS.map(({ id, items }) => (
        <Tabs.Content
          key={id}
          value={id}
          className="grid grid-cols-3 gap-2 rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-ring/50 @xs:grid-cols-4 @md:grid-cols-5 @xl:grid-cols-6"
        >
          {items.map((item) => (
            <Tile key={item.id} item={item} look={look} wallet={wallet} onPick={onPick} />
          ))}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

function Tile({ item, look, wallet, onPick }: ShelfProps & { item: Item }) {
  const owned = owns(wallet, item);

  return (
    <ChoiceTile
      selected={isOn(look, item)}
      onClick={() => onPick(item)}
      // The scroll margins keep a tile clear of the stage and MobileNav when the
      // browser scrolls to it, e.g. for someone who uses a keyboard or VoiceOver.
      className="min-h-0 min-w-0 scroll-mb-24 gap-1 rounded-2xl p-1.5 sm:min-h-0 sm:p-2 portrait:scroll-mt-[calc(45svh+5.5rem)]"
    >
      <span className="relative aspect-square w-full">
        {item.kind === "pose" ? (
          <Bill pose={item} wearing={wornIn(look)} className="size-full" />
        ) : (
          <Image
            src={pictureOf(item)}
            alt=""
            fill
            className={item.kind === "place" ? "rounded-xl object-cover" : "object-contain"}
          />
        )}
      </span>
      <span className="sr-only">{item.name}</span>
      <span
        className={cn(
          "text-lg leading-6 font-bold",
          owned && "text-primary",
          !owned && wallet.coins < item.price && "text-muted-foreground",
        )}
      >
        {owned ? <span aria-hidden>✓</span> : <Price coins={item.price} />}
      </span>
    </ChoiceTile>
  );
}
