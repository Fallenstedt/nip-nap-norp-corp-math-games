/**
 * Everything Bill can have, and what it costs.
 *
 * To add a thing, save its picture as public/dress-up/<kind>/<id>.svg and add a
 * line here. How to draw one is in the README ("Dress Up").
 *
 * Prices: a round of math pays 1 to 3 coins, so the cheapest things take one
 * round and the dearest take a few days.
 */
import type { ForSale } from "@/lib/coins/wallet";

/** Where things go on Bill, from the back of the picture to the front. Bill wears one of each. */
export const SLOTS = ["back", "neck", "face", "hat"] as const;
export type Slot = (typeof SLOTS)[number];

/** x, y, width and height. */
export type Box = readonly [number, number, number, number];
export type Point = { x: number; y: number };

type Named = ForSale & { name: string };

/**
 * Something Bill wears. `box` is where it goes, measured from the middle of the
 * head of a Bill who looks left; the head is a circle with a radius of 130. It's
 * the same as the picture's viewBox. Bill's head has the same shape in every
 * pose, so one box fits them all.
 */
export type Wearable = Named & { kind: Slot; box: Box };

/** The size of a pose's picture. Bill's feet are on the line y = GROUND. */
export const CELL = { width: 680, height: 765 };
export const GROUND = 720;

/** `head` is the middle of the head in the picture, and how many degrees it leans to the right. */
export type Pose = Named & { kind: "pose"; head: Point & { tilt: number; looksRight?: boolean } };

/** Places are this size, and everything in them is measured in the same units. */
export const STAGE = { width: 1000, height: 800 };

export type Place = Named & { kind: "place" };

/** Something to put in a place. `size` is its picture's size and `start` is where the middle of its bottom edge goes. */
export type Decor = Named & {
  kind: "decor";
  size: readonly [number, number];
  start: Point;
  /** For walls and floors: Bill and the furniture are always in front of it. */
  flat?: boolean;
};

export type Item = Wearable | Pose | Place | Decor;

/** Puts the kind in front of the ids, so a bow can be a hat and a pose. */
function all<T extends Item>(kind: T["kind"], items: Omit<T, "kind">[]): T[] {
  return items.map((item) => ({ ...item, kind, id: `${kind}/${item.id}` }) as T);
}

const hats = all<Wearable>("hat", [
  { id: "cap", name: "Cap", price: 0, box: [-214, -216, 334, 170] },
  { id: "bow", name: "Bow", price: 1, box: [-20, -180, 200, 160] },
  { id: "party-hat", name: "Party hat", price: 2, box: [-86, -292, 172, 212] },
  { id: "traffic-cone", name: "Traffic cone", price: 2, box: [-150, -340, 276, 280] },
  { id: "beanie", name: "Snow hat", price: 3, box: [-134, -262, 268, 212] },
  { id: "star-boppers", name: "Star boppers", price: 3, box: [-172, -304, 344, 274] },
  { id: "flower-crown", name: "Flower crown", price: 4, box: [-140, -158, 282, 116] },
  { id: "ice-cream", name: "Ice cream", price: 4, box: [-138, -350, 276, 306] },
  { id: "propeller-hat", name: "Propeller hat", price: 5, box: [-164, -236, 274, 178] },
  { id: "cowboy-hat", name: "Cowboy hat", price: 6, box: [-206, -222, 412, 172] },
  { id: "headphones", name: "Headphones", price: 6, box: [-164, -192, 334, 248] },
  { id: "top-hat", name: "Top hat", price: 7, box: [-142, -256, 288, 208] },
  { id: "pirate-hat", name: "Pirate hat", price: 7, box: [-190, -236, 380, 166] },
  { id: "wizard-hat", name: "Wizard hat", price: 9, box: [-172, -330, 344, 284] },
  { id: "space-helmet", name: "Space helmet", price: 12, box: [-186, -196, 372, 392] },
  { id: "crown", name: "Crown", price: 15, box: [-124, -226, 250, 160] },
]);

const glasses = all<Wearable>("face", [
  { id: "round-glasses", name: "Round glasses", price: 1, box: [-140, -62, 280, 118] },
  { id: "eye-patch", name: "Eye patch", price: 2, box: [-126, -84, 266, 130] },
  { id: "sunglasses", name: "Sunglasses", price: 3, box: [-142, -58, 284, 112] },
  { id: "shutter-shades", name: "Shutter shades", price: 3, box: [-148, -66, 296, 128] },
  { id: "heart-glasses", name: "Heart glasses", price: 4, box: [-146, -66, 284, 126] },
  { id: "star-glasses", name: "Star glasses", price: 4, box: [-160, -86, 304, 162] },
  { id: "hero-mask", name: "Hero mask", price: 5, box: [-140, -70, 318, 150] },
  { id: "snorkel", name: "Snorkel", price: 6, box: [-140, -222, 314, 332] },
]);

const neckwear = all<Wearable>("neck", [
  { id: "bow-tie", name: "Bow tie", price: 1, box: [-92, 98, 174, 92] },
  { id: "bandana", name: "Bandana", price: 2, box: [-104, 88, 204, 158] },
  { id: "scarf", name: "Scarf", price: 3, box: [-112, 80, 220, 186] },
  { id: "lei", name: "Flower necklace", price: 4, box: [-106, 92, 204, 148] },
  { id: "medal", name: "Gold medal", price: 5, box: [-88, 90, 168, 206] },
  { id: "boa", name: "Tinsel boa", price: 5, box: [-136, 78, 302, 200] },
]);

const backs = all<Wearable>("back", [
  { id: "balloon", name: "Red balloon", price: 3, box: [40, -330, 260, 560] },
  { id: "cape", name: "Hero cape", price: 8, box: [-280, 80, 560, 380] },
  { id: "fairy-wings", name: "Fairy wings", price: 9, box: [-314, -86, 628, 456] },
  { id: "rocket-pack", name: "Rocket pack", price: 12, box: [-262, 0, 524, 460] },
  { id: "guitar", name: "Electric guitar", price: 12, box: [96, -140, 216, 526] },
]);

const poses = all<Pose>("pose", [
  { id: "wave", name: "Hello!", price: 0, head: { x: 345, y: 234, tilt: 4.5 } },
  { id: "proud", name: "Hands on hips", price: 0, head: { x: 335, y: 215, tilt: 0 } },
  { id: "point", name: "Look!", price: 1, head: { x: 333, y: 233, tilt: 0, looksRight: true } },
  { id: "tada", name: "Ta-da!", price: 1, head: { x: 333, y: 233, tilt: 0, looksRight: true } },
  { id: "think", name: "Thinking", price: 1, head: { x: 338, y: 237, tilt: 5 } },
  { id: "walk", name: "Going for a walk", price: 2, head: { x: 357, y: 223, tilt: 0.6, looksRight: true } },
  { id: "sit", name: "Sitting down", price: 2, head: { x: 362, y: 260, tilt: 0.5 } },
  { id: "shy", name: "Who, me?", price: 2, head: { x: 333, y: 233, tilt: -15.8, looksRight: true } },
  { id: "thumbs-up", name: "Good job!", price: 2, head: { x: 357, y: 219, tilt: 0 } },
  { id: "clap", name: "Clapping", price: 2, head: { x: 350, y: 215, tilt: 0 } },
  { id: "wow", name: "Wow!", price: 3, head: { x: 353, y: 227, tilt: -1.5 } },
  { id: "strong", name: "So strong!", price: 3, head: { x: 347, y: 223, tilt: 0, looksRight: true } },
  { id: "cheer", name: "Hooray!", price: 3, head: { x: 345, y: 228, tilt: 4 } },
  { id: "jump", name: "Jump!", price: 3, head: { x: 339, y: 222, tilt: -1.8, looksRight: true } },
  { id: "bow", name: "Take a bow", price: 4, head: { x: 253, y: 261, tilt: -25.9 } },
  { id: "dance", name: "Dancing", price: 4, head: { x: 362, y: 225, tilt: 9.1 } },
]);

const places = all<Place>("place", [
  { id: "apartment", name: "Bill's apartment", price: 0 },
  { id: "pond", name: "The pond", price: 5 },
  { id: "beach", name: "The beach", price: 10 },
  { id: "snow", name: "Snowy hills", price: 15 },
  { id: "disco", name: "Disco room", price: 15 },
  { id: "moon", name: "The moon", price: 20 },
  { id: "concert", name: "Concert stage", price: 20 },
  { id: "pirate-ship", name: "Pirate ship", price: 20 },
]);

const decorations = all<Decor>("decor", [
  { id: "rug", name: "Rug", price: 0, size: [460, 124], start: { x: 500, y: 795 }, flat: true },
  { id: "ball", name: "Beach ball", price: 1, size: [124, 124], start: { x: 190, y: 770 } },
  { id: "box", name: "Cardboard box", price: 1, size: [320, 260], start: { x: 780, y: 790 } },
  { id: "picture", name: "Picture", price: 2, size: [206, 186], start: { x: 790, y: 300 }, flat: true },
  { id: "plant", name: "Plant", price: 2, size: [186, 268], start: { x: 110, y: 690 } },
  { id: "lamp", name: "Lamp", price: 3, size: [190, 440], start: { x: 890, y: 690 } },
  { id: "presents", name: "Presents", price: 3, size: [236, 206], start: { x: 170, y: 770 } },
  { id: "balloons", name: "Balloons", price: 3, size: [236, 380], start: { x: 850, y: 660 } },
  { id: "red-carpet", name: "Red carpet", price: 3, size: [460, 270], start: { x: 500, y: 800 }, flat: true },
  { id: "sandcastle", name: "Sandcastle", price: 4, size: [300, 234], start: { x: 190, y: 770 } },
  { id: "umbrella", name: "Beach umbrella", price: 4, size: [420, 450], start: { x: 760, y: 730 } },
  { id: "cake", name: "Cake", price: 5, size: [230, 262], start: { x: 830, y: 780 } },
  { id: "lights", name: "Party lights", price: 5, size: [860, 150], start: { x: 500, y: 165 }, flat: true },
  { id: "microphone", name: "Microphone", price: 5, size: [200, 370], start: { x: 210, y: 770 } },
  { id: "sofa", name: "Sofa", price: 6, size: [460, 250], start: { x: 700, y: 690 } },
  { id: "bookshelf", name: "Bookshelf", price: 6, size: [252, 392], start: { x: 850, y: 620 } },
  { id: "tree", name: "Sparkly tree", price: 7, size: [310, 450], start: { x: 170, y: 700 } },
  { id: "telescope", name: "Telescope", price: 8, size: [270, 324], start: { x: 170, y: 760 } },
  { id: "bathtub", name: "Bubble bath", price: 8, size: [470, 270], start: { x: 700, y: 780 } },
  { id: "disco-ball", name: "Disco ball", price: 8, size: [220, 330], start: { x: 500, y: 270 } },
  { id: "fireworks", name: "Fireworks", price: 9, size: [760, 400], start: { x: 500, y: 420 }, flat: true },
  { id: "rowboat", name: "Rowboat", price: 9, size: [480, 224], start: { x: 330, y: 790 } },
  { id: "car", name: "Car", price: 10, size: [500, 250], start: { x: 300, y: 780 } },
  { id: "treasure", name: "Treasure chest", price: 10, size: [300, 250], start: { x: 820, y: 785 } },
  { id: "rocket", name: "Rocket", price: 12, size: [230, 440], start: { x: 860, y: 700 } },
  { id: "drums", name: "Drum kit", price: 12, size: [440, 330], start: { x: 770, y: 780 } },
  { id: "gold-microphone", name: "Gold microphone", price: 30, size: [230, 380], start: { x: 210, y: 770 } },
]);

/** The shop's tabs. `icon` is a picture in public/dress-up. */
export const TABS: { id: string; label: string; icon: string; items: Item[] }[] = [
  { id: "hats", label: "Hats", icon: "hat/top-hat.svg", items: hats },
  { id: "glasses", label: "Glasses", icon: "face/sunglasses.svg", items: glasses },
  { id: "extras", label: "Extras", icon: "neck/bow-tie.svg", items: [...neckwear, ...backs] },
  { id: "poses", label: "Poses", icon: "pose/wave.webp", items: poses },
  { id: "places", label: "Places", icon: "place/beach.svg", items: places },
  { id: "decorate", label: "Decorate", icon: "decor/sofa.svg", items: decorations },
];

export const ITEMS: Item[] = TABS.flatMap((tab) => tab.items);

const byId = new Map(ITEMS.map((item) => [item.id, item]));

/** The item with this id, if it's in the catalog and the right kind. */
export function findItem<K extends Item["kind"]>(kind: K, id: unknown): Extract<Item, { kind: K }> | undefined {
  const item = typeof id === "string" ? byId.get(id) : undefined;
  return item?.kind === kind ? (item as Extract<Item, { kind: K }>) : undefined;
}

export function pictureOf(item: Item): string {
  return `/dress-up/${item.id}.${item.kind === "pose" ? "webp" : "svg"}`;
}
