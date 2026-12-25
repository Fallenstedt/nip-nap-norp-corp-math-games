/**
 * What Bill looks like and what's in each place, as pure functions. Saving it
 * is in ../use-look.ts. What the player bought is in the wallet (lib/coins).
 */
import { findItem, SLOTS, type Item, type Point, type Slot, type Wearable } from "./catalog";

/** Bill stands in a place like any other thing in it. */
export const BILL = "bill";

/** `x` and `y` are the middle of the thing's bottom edge. */
export type Placed = Point & { id: string };

export type Look = {
  /** Item ids. */
  pose: string;
  place: string;
  wearing: Partial<Record<Slot, string>>;
  /** What's in each place the player has changed, from back to front, by place id. */
  rooms: Record<string, Placed[]>;
};

export const NEW_LOOK: Look = { pose: "pose/wave", place: "place/apartment", wearing: {}, rooms: {} };

const NEW_ROOM: Placed[] = [{ id: BILL, x: 500, y: 755 }];

export function roomOf({ rooms }: Look, place: string): Placed[] {
  return rooms[place] ?? NEW_ROOM;
}

/** What Bill has on, from back to front. */
export function wornIn({ wearing }: Look): Wearable[] {
  return SLOTS.flatMap((slot) => findItem(slot, wearing[slot]) ?? []);
}

export function isOn(look: Look, { kind, id }: Item): boolean {
  switch (kind) {
    case "pose":
      return look.pose === id;
    case "place":
      return look.place === id;
    case "decor":
      return roomOf(look, look.place).some((placed) => placed.id === id);
    default:
      return look.wearing[kind] === id;
  }
}

function without(room: Placed[], id: string): Placed[] {
  return room.filter((placed) => placed.id !== id);
}

/** Things have to stay far enough inside the picture to grab them again. */
export function inside({ x, y }: Point): Point {
  return { x: Math.round(Math.min(1000, Math.max(0, x))), y: Math.round(Math.min(830, Math.max(90, y))) };
}

/**
 * Moves a thing (or Bill) and brings it to the front, like a sticker. That's how
 * Bill gets into the bath (move the bath) or onto the sofa (move Bill).
 */
export function moveTo(look: Look, place: string, id: string, to: Point): Look {
  const room = [...without(roomOf(look, place), id), { id, ...inside(to) }];
  return { ...look, rooms: { ...look.rooms, [place]: room } };
}

/**
 * Shows an item. A decoration goes in `place`: behind everything else there, or
 * to `at` if the player has moved it.
 */
export function putOn(look: Look, item: Item, place = look.place, at?: Point): Look {
  switch (item.kind) {
    case "pose":
      return { ...look, pose: item.id };
    case "place":
      return { ...look, place: item.id };
    case "decor": {
      if (at) return moveTo(look, place, item.id, at);
      const room = [{ id: item.id, ...item.start }, ...without(roomOf(look, place), item.id)];
      return { ...look, rooms: { ...look.rooms, [place]: room } };
    }
    default:
      return { ...look, wearing: { ...look.wearing, [item.kind]: item.id } };
  }
}

/** Puts an item away: a decoration out of `place`, clothes off Bill. There's always a pose and a place, so those stay. */
export function takeOff(look: Look, item: Item, place = look.place): Look {
  switch (item.kind) {
    case "pose":
    case "place":
      return look;
    case "decor":
      return { ...look, rooms: { ...look.rooms, [place]: without(roomOf(look, place), item.id) } };
    default:
      return { ...look, wearing: { ...look.wearing, [item.kind]: undefined } };
  }
}

/** Reads a saved look, without anything damaged or no longer in the catalog. */
export function parseLook(saved: string | null): Look {
  if (saved === null) return NEW_LOOK;
  try {
    const { pose, place, wearing, rooms } = { ...NEW_LOOK, ...JSON.parse(saved) };
    return {
      pose: findItem("pose", pose)?.id ?? NEW_LOOK.pose,
      place: findItem("place", place)?.id ?? NEW_LOOK.place,
      wearing: Object.fromEntries(SLOTS.map((slot) => [slot, findItem(slot, wearing[slot])?.id])),
      rooms: Object.fromEntries(
        Object.entries(rooms as Record<string, Placed[]>).map(([id, room]) => [id, parseRoom(room)]),
      ),
    };
  } catch {
    return NEW_LOOK;
  }
}

function parseRoom(room: Placed[]): Placed[] {
  const known = room.filter(
    ({ id, x, y }) => (id === BILL || findItem("decor", id)) && Number.isFinite(x) && Number.isFinite(y),
  );
  return known.some(({ id }) => id === BILL) ? known : [...known, ...NEW_ROOM];
}
