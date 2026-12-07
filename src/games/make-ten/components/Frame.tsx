import { cn } from "@/lib/utils";
import { TARGET_CONFIG, type Target } from "../logic/config";

type FrameProps = {
  target: Target;
  part: number;
  /** Fill in the partner squares too (once answered). */
  showPartner: boolean;
};

/**
 * The target as a picture: ten-frames (2 rows of 5) for 10 and 20, a
 * hundred square for 100. The part is filled in; the empty squares are the
 * answer, so a player can count them.
 */
export function Frame({ target, part, showPartner }: FrameProps) {
  const { columns } = TARGET_CONFIG[target];
  // Ten-frames come in blocks of 10; the hundred square is one block.
  const blockSize = target === 100 ? 100 : 10;
  const blocks = Array.from({ length: target / blockSize }, (_, b) => b * blockSize);

  return (
    <div aria-hidden className="flex flex-wrap justify-center gap-3">
      {blocks.map((start) => (
        <div
          key={start}
          className={cn(
            "grid gap-1 rounded-xl border-2 border-muted-foreground/20 bg-muted/30 p-1.5",
            target === 100 ? "gap-0.5 p-1" : "sm:gap-1.5",
          )}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: blockSize }, (_, i) => {
            const n = start + i;
            const filled = n < part;
            return (
              <span
                key={n}
                className={cn(
                  "rounded-full border-2 transition-colors",
                  target === 100 ? "size-3.5 rounded-[3px] sm:size-4" : "size-7 sm:size-9",
                  filled && "border-violet-500 bg-violet-400",
                  !filled && showPartner && "border-amber-500 bg-amber-300",
                  !filled && !showPartner && "border-muted-foreground/30 bg-white",
                )}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
