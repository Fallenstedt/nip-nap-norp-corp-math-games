import Image from "next/image";
import { pictureOf, type Item } from "../logic/catalog";
import { wornIn, type Look } from "../logic/look";
import { Bill } from "./Bill";

/** A thing, in a square. A pose shows Bill in it, in what Bill has on now. */
export function Picture({ item, look }: { item: Item; look: Look }) {
  return (
    <span className="relative block aspect-square w-full">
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
  );
}
