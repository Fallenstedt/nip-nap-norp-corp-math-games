import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { findItem, GROUND, pictureOf, type Point } from "../logic/catalog";
import { BILL, roomOf, wornIn, type Look } from "../logic/look";
import { Bill, FRAME } from "./Bill";
import { Movable, Still, type MovableProps } from "./Movable";

/** Bill's size on the stage, compared to the pictures of the poses. */
const BILL_SCALE = 0.7;

type StageProps = {
  look: Look;
  /** Lets the player move things. Without it, the stage is only a picture. */
  onMove?: (id: string, to: Point) => void;
  billRef?: Ref<HTMLDivElement>;
};

/** The place, with Bill and everything else that's in it. It goes in a box that's 5:4, like StageFrame. */
export function Stage({ look, onMove, billRef }: StageProps) {
  const place = findItem("place", look.place)!;
  const pose = findItem("pose", look.pose)!;
  const wearing = wornIn(look);
  const things = roomOf(look, look.place).map((placed, i) => ({ ...placed, depth: i + 1 }));
  // Always in the same order on the page, so React never takes a thing out and
  // puts it back (it would pop up again). `depth` says what's in front.
  things.sort((a, b) => (a.id < b.id ? -1 : 1));

  return (
    <>
      <Image src={pictureOf(place)} alt={place.name} fill loading="eager" className="pointer-events-none object-cover" />
      {things.map(({ id, depth, ...at }) => {
        if (id === BILL) {
          const clothes = wearing.map((item) => item.name).join(", ");
          return (
            <Thing
              key={id}
              label={`Bill: ${pose.name}${clothes && ` Wearing: ${clothes}`}`}
              at={at}
              width={FRAME.width * BILL_SCALE}
              feet={(GROUND - FRAME.y) / FRAME.height}
              depth={depth}
              onMove={onMove && ((to) => onMove(id, to))}
              ref={billRef}
              className="pointer-events-none"
            >
              <Bill pose={pose} wearing={wearing} className="w-full origin-bottom motion-safe:animate-breathe" />
            </Thing>
          );
        }

        const item = findItem("decor", id);
        if (!item) return null;
        const [width, height] = item.size;
        return (
          <Thing
            key={id}
            label={item.name}
            at={at}
            width={width}
            depth={item.flat ? 0 : depth}
            lift={!item.flat}
            onMove={onMove && ((to) => onMove(id, to))}
          >
            <Image
              src={pictureOf(item)}
              alt=""
              width={width}
              height={height}
              loading="eager"
              className="pointer-events-none h-auto w-full origin-bottom motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-300"
            />
          </Thing>
        );
      })}
    </>
  );
}

/** A thing the player can move, or one that stays put on a stage that's only a picture. */
function Thing({ onMove, ...props }: Omit<MovableProps, "onMove"> & { onMove?: MovableProps["onMove"] }) {
  return onMove ? <Movable {...props} onMove={onMove} /> : <Still {...props} />;
}

/** The stage's border and shape. It's empty until the page knows what the player saved. */
export function StageFrame({ children }: { children?: ReactNode }) {
  return (
    // touch-none: dragging a finger here moves things, not the page.
    <div className="relative isolate aspect-5/4 w-full touch-none overflow-hidden rounded-3xl border-4 border-brand-sunshine bg-brand-cream shadow-lg">
      {children}
    </div>
  );
}
