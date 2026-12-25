import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/lib/utils";
import { STAGE, type Point } from "../logic/catalog";
import { inside } from "../logic/look";
import { hop } from "./hop";

export type MovableProps = {
  label: string;
  /** Where it stands on the stage: the middle of its bottom edge. */
  at: Point;
  /** In the stage's units. */
  width: number;
  /** How far down the thing its feet are, from 0 to 1. */
  feet?: number;
  /** Things with a higher depth are in front. */
  depth: number;
  /** Bring it to the front while it's being dragged. */
  lift?: boolean;
  onMove: (to: Point) => void;
  className?: string;
  /** The part that hops. */
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
};

/** In pixels. A finger that moves less than this is tapping. */
const TAP_WOBBLE = 6;
/** How far an arrow key moves a thing, in the stage's units. */
const KEY_STEP = 20;
const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
};

/** Where a thing goes on the stage, and how far in front (see MovableProps). */
function standAt({ x, y }: Point, width: number, feet: number, zIndex: number): CSSProperties {
  return {
    left: `${(x / STAGE.width) * 100}%`,
    top: `${(y / STAGE.height) * 100}%`,
    width: `${(width / STAGE.width) * 100}%`,
    translate: `-50% ${-feet * 100}%`,
    zIndex,
  };
}

/** A thing on a stage that's only a picture, such as the one on the home page. */
export function Still({ at, width, feet = 1, depth, children }: Omit<MovableProps, "onMove">) {
  return (
    <div className="absolute" style={standAt(at, width, feet, depth)}>
      {children}
    </div>
  );
}

/** A thing on the stage. Drag it (or use the arrow keys) to move it, tap it to make it hop. */
export function Movable({ label, at, width, feet = 1, depth, lift = true, onMove, className, ref, children }: MovableProps) {
  /** Where it is during a drag. It's only saved when the finger lets go. */
  const [dragTo, setDragTo] = useState<Point | null>(null);
  /** The finger (or mouse) that holds it, and where that started. */
  const grab = useRef<{ pointerId: number; x: number; y: number; unitsPerPixel: number } | null>(null);
  const hintId = useId();
  const { x, y } = dragTo ?? at;

  function onPointerDown({ currentTarget: thing, pointerId, button, clientX, clientY }: PointerEvent<HTMLDivElement>) {
    // Only the first finger counts, or two of them would pull it back and forth.
    if (grab.current || button !== 0) return;
    // Keeps the drag going when the finger is faster than the thing.
    thing.setPointerCapture(pointerId);
    grab.current = { pointerId, x: clientX, y: clientY, unitsPerPixel: STAGE.width / thing.offsetParent!.clientWidth };
  }

  function onPointerMove({ pointerId, clientX, clientY }: PointerEvent) {
    const held = grab.current;
    if (held?.pointerId !== pointerId) return;
    const dx = clientX - held.x;
    const dy = clientY - held.y;
    if (!dragTo && Math.hypot(dx, dy) < TAP_WOBBLE) return;
    setDragTo(inside({ x: at.x + dx * held.unitsPerPixel, y: at.y + dy * held.unitsPerPixel }));
  }

  function onPointerUp({ currentTarget, pointerId }: PointerEvent) {
    if (grab.current?.pointerId !== pointerId) return;
    if (dragTo) onMove(dragTo);
    else hop(currentTarget.firstElementChild);
  }

  /** Happens after every pointerup, and when the browser stops a drag. */
  function onLostPointerCapture({ pointerId }: PointerEvent) {
    if (grab.current?.pointerId !== pointerId) return;
    grab.current = null;
    setDragTo(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const arrow = ARROWS[event.key];
    if (arrow) onMove({ x: at.x + arrow.x, y: at.y + arrow.y });
    else if (event.key === "Enter" || event.key === " ") hop(event.currentTarget.firstElementChild);
    else return;
    event.preventDefault();
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-describedby={hintId}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onLostPointerCapture={onLostPointerCapture}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute rounded-2xl outline-none [-webkit-tap-highlight-color:transparent]",
        // Two colours, to show up in every place.
        "focus-visible:ring-4 focus-visible:ring-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-primary focus-visible:outline-solid",
        dragTo ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
      style={standAt({ x, y }, width, feet, dragTo && lift ? 1000 : depth)}
    >
      <div ref={ref} className="origin-bottom">
        {children}
      </div>
      <span id={hintId} hidden>
        Use the arrow keys to move it.
      </span>
    </div>
  );
}
