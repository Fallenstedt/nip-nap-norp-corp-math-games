import { describe, expect, it } from "vitest";
import { ITEMS } from "./catalog";
import { BILL, isOn, moveTo, NEW_LOOK, parseLook, putOn, roomOf, takeOff, wornIn, type Look } from "./look";

const item = (id: string) => ITEMS.find((other) => other.id === id)!;
const wear = (...ids: string[]) => ids.reduce((look, id) => putOn(look, item(id)), NEW_LOOK);
const names = (look: Look) => wornIn(look).map(({ name }) => name);
/** What's in a room, from back to front. */
const things = (look: Look, place = look.place) => roomOf(look, place).map(({ id }) => id);

const APARTMENT = "place/apartment";
const BEACH = "place/beach";

describe("clothes", () => {
  it("go on together, but only one of each kind", () => {
    const look = wear("hat/cap", "back/cape", "face/sunglasses", "hat/crown");
    expect(names(look)).toEqual(["Hero cape", "Sunglasses", "Crown"]);
    expect(isOn(look, item("hat/crown"))).toBe(true);
    expect(isOn(look, item("hat/cap"))).toBe(false);
  });

  it("come off one at a time", () => {
    expect(names(takeOff(wear("hat/cap", "back/cape"), item("hat/cap")))).toEqual(["Hero cape"]);
  });

  it("stay on in another pose and another place", () => {
    const look = wear("hat/cap", "pose/dance", BEACH);
    expect(look).toMatchObject({ pose: "pose/dance", place: BEACH });
    expect(names(look)).toEqual(["Cap"]);
  });
});

it("always leaves Bill in a pose and a place", () => {
  expect(takeOff(NEW_LOOK, item(NEW_LOOK.pose))).toEqual(NEW_LOOK);
  expect(takeOff(NEW_LOOK, item(NEW_LOOK.place))).toEqual(NEW_LOOK);
});

describe("decorations", () => {
  it("start behind Bill and everything else", () => {
    expect(things(wear("decor/sofa", "decor/lamp"))).toEqual(["decor/lamp", "decor/sofa", BILL]);
  });

  it("only change the place they're in", () => {
    const look = wear("decor/sofa", BEACH, "decor/umbrella", "decor/ball");
    expect(things(look, BEACH)).toEqual(["decor/ball", "decor/umbrella", BILL]);
    expect(things(look, APARTMENT)).toEqual(["decor/sofa", BILL]);
    expect(things(takeOff(look, item("decor/ball")), BEACH)).toEqual(["decor/umbrella", BILL]);
  });

  it("can go in a place Bill is only trying", () => {
    const look = putOn(NEW_LOOK, item("decor/ball"), BEACH);
    expect(look.place).toBe(APARTMENT);
    expect(things(look, BEACH)).toEqual(["decor/ball", BILL]);
    expect(things(look, APARTMENT)).toEqual([BILL]);
    expect(things(takeOff(look, item("decor/ball"), BEACH), BEACH)).toEqual([BILL]);
  });

  it("stay where they were dragged before they were bought", () => {
    const look = putOn(NEW_LOOK, item("decor/sofa"), APARTMENT, { x: 300, y: 600 });
    expect(roomOf(look, APARTMENT)).toContainEqual({ id: "decor/sofa", x: 300, y: 600 });
  });
});

describe("moveTo", () => {
  it("puts the thing in front of the others", () => {
    const look = moveTo(wear("decor/bathtub", "decor/lamp"), APARTMENT, "decor/bathtub", { x: 480, y: 780 });
    expect(things(look)).toEqual(["decor/lamp", BILL, "decor/bathtub"]);
    expect(roomOf(look, APARTMENT).at(-1)).toEqual({ id: "decor/bathtub", x: 480, y: 780 });
  });

  it("never moves a thing where the player can't reach it", () => {
    const far = moveTo(NEW_LOOK, APARTMENT, BILL, { x: 5000, y: -5000 });
    expect(roomOf(far, APARTMENT)).toEqual([{ id: BILL, x: 1000, y: 90 }]);
  });
});

describe("parseLook", () => {
  it("reads back a saved look", () => {
    const look = moveTo(wear("hat/cap", "pose/dance", BEACH, "decor/ball"), BEACH, BILL, { x: 200, y: 700 });
    expect(parseLook(JSON.stringify(look))).toEqual(look);
  });

  it.each([
    ["nothing saved", null],
    ["text that isn't JSON", "{pose:"],
    ["JSON that isn't a look", "null"],
    ["rooms that aren't lists", '{"rooms":{"place/beach":3}}'],
  ])("starts new for %s", (_, saved) => {
    expect(parseLook(saved)).toEqual(NEW_LOOK);
  });

  it("skips things that aren't in the catalog anymore, and keeps the rest", () => {
    const look = parseLook(
      JSON.stringify({
        pose: "pose/moonwalk",
        place: BEACH,
        wearing: { hat: "hat/teapot", neck: "neck/scarf", face: "hat/cap" },
        rooms: { [BEACH]: [{ id: "decor/volcano", x: 1, y: 2 }, { id: "decor/ball", x: 300, y: 700 }, { id: "decor/cake" }] },
      }),
    );
    expect(look).toMatchObject({ pose: NEW_LOOK.pose, place: BEACH });
    expect(names(look)).toEqual(["Scarf"]);
    // Bill was missing from the room.
    expect(things(look)).toEqual(["decor/ball", BILL]);
  });
});
