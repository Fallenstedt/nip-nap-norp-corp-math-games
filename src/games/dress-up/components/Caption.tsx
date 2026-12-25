import type { Item } from "../logic/catalog";

/**
 * Under the stage: the name of the last thing the player put on, or what to do.
 * On a phone in landscape it's only as wide as the small stage, so the text is smaller there.
 */
export function Caption({ item }: { item: Item | null }) {
  const [title, hint] = item
    ? [item.name, item.kind === "decor" ? "Drag it where you like!" : "Looking good, Bill!"]
    : ["What should Bill wear?", "Tap things to put them on."];

  return (
    <div className="@container">
      <p aria-live="polite" className="flex min-h-16 flex-col justify-center gap-0.5 px-1 text-balance @2xs:px-2">
        <span className="text-lg leading-none font-bold @2xs:text-xl">{title}</span>
        <span className="text-sm leading-tight font-medium text-muted-foreground @2xs:text-base">{hint}</span>
      </p>
    </div>
  );
}
