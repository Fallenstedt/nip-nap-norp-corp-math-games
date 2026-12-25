import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findItem, ITEMS, pictureOf, STAGE, TABS } from "./catalog";
import { NEW_LOOK } from "./look";

/** The numbers in the viewBox of an SVG in public/. */
function viewBox(picture: string): number[] {
  const [, numbers] = /viewBox="([^"]+)"/.exec(readFileSync(`public${picture}`, "utf8"))!;
  return numbers.split(" ").map(Number);
}

describe("catalog", () => {
  // Things are saved by id. Two with the same id would be bought together.
  it("gives everything its own id", () => {
    expect(new Set(ITEMS.map((item) => item.id)).size).toBe(ITEMS.length);
  });

  it("has a picture of everything", () => {
    const pictures = [...ITEMS.map(pictureOf), ...TABS.map((tab) => `/dress-up/${tab.icon}`)];
    expect(pictures.filter((picture) => !existsSync(`public${picture}`))).toEqual([]);
  });

  // With other numbers a picture is stretched, or a hat floats above Bill's head.
  it("has the same measurements as the pictures", () => {
    for (const item of ITEMS) {
      if (item.kind === "pose") continue;
      const picture = viewBox(pictureOf(item));
      if (item.kind === "place") expect(picture, item.id).toEqual([0, 0, STAGE.width, STAGE.height]);
      else if (item.kind === "decor") expect(picture.slice(2), item.id).toEqual(item.size);
      else expect(picture, item.id).toEqual(item.box);
    }
  });

  it("costs whole coins", () => {
    for (const { id, price } of ITEMS) expect(Number.isInteger(price) && price >= 0, id).toBe(true);
  });

  it("starts Bill in a pose and a place that are free", () => {
    expect(findItem("pose", NEW_LOOK.pose)?.price).toBe(0);
    expect(findItem("place", NEW_LOOK.place)?.price).toBe(0);
  });
});

describe("findItem", () => {
  it("only finds things of the right kind", () => {
    expect(findItem("decor", "decor/sofa")?.name).toBe("Sofa");
    expect(findItem("place", "decor/sofa")).toBeUndefined();
    expect(findItem("decor", "decor/swimming-pool")).toBeUndefined();
    expect(findItem("decor", undefined)).toBeUndefined();
  });
});
