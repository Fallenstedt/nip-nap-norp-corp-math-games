import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { PLACE_ORDER, type Place } from "../logic/config";
import { countOf } from "../logic/hints";
import type { Question } from "../logic/questions";
import { PLACE_LOOK } from "./styles";

const SHAPE: Record<Place, [columns: number, rows: number]> = {
  hundreds: [10, 10],
  tens: [1, 10],
  ones: [1, 1],
};

/** Smaller squares when there are lots of blocks, so 999 still fits on a phone. */
function cellSize(q: Question): number {
  if (q.counts.hundreds === 0) return 14;
  return q.counts.hundreds > 3 ? 7 : 9;
}

/** Hundreds as flats, tens as rods, ones as cubes. Grouped biggest first, or mixed up if the level is `mixed`. */
export function Blocks({ question, mixed }: { question: Question; mixed: boolean }) {
  const cell = cellSize(question);
  const label = question.places.map((p) => countOf(p, question.counts[p])).join(", ");

  if (mixed) {
    return (
      <div role="img" aria-label={label} className="flex max-w-xs flex-wrap items-end justify-center gap-2 sm:max-w-md">
        {question.blocks.map((place, i) => (
          <Block key={i} place={place} cell={cell} />
        ))}
      </div>
    );
  }

  return (
    <div role="img" aria-label={label} className="flex flex-wrap items-end justify-center gap-x-6 gap-y-3">
      {PLACE_ORDER.filter((p) => question.counts[p] > 0).map((place) => (
        <div
          key={place}
          className="flex flex-wrap items-end justify-center gap-1"
          style={{ maxWidth: groupWidth(place, cell) }}
        >
          {Array.from({ length: question.counts[place] }, (_, i) => (
            <Block key={i} place={place} cell={cell} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** How wide a group can get before it wraps: 3–4 flats, 9 rods, or 5 cubes a row. */
function groupWidth(place: Place, cell: number): number {
  const gap = 4;
  const border = 4;
  const [cols] = SHAPE[place];
  const perRow = place === "hundreds" ? (cell < 9 ? 4 : 3) : place === "tens" ? 9 : 5;
  const size = place === "ones" ? oneSize(cell) : cols * cell;
  return perRow * (size + border + gap);
}

/** Ones are drawn a little bigger than a rod's squares so they're easy to count. */
function oneSize(cell: number): number {
  return Math.max(cell, 12);
}

function Block({ place, cell }: { place: Place; cell: number }) {
  const [cols, rows] = SHAPE[place];
  const size = place === "ones" ? oneSize(cell) : cell;
  const style: CSSProperties = {
    width: cols * size,
    height: rows * size,
    // Grid lines between the little squares.
    backgroundImage:
      cols * rows > 1
        ? "linear-gradient(to right, rgb(0 0 0 / 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgb(0 0 0 / 0.22) 1px, transparent 1px)"
        : undefined,
    backgroundSize: `${size}px ${size}px`,
    backgroundPosition: "-1px -1px",
  };
  return <span aria-hidden className={cn("box-content block rounded-[2px] border-2", PLACE_LOOK[place].block)} style={style} />;
}
