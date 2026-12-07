import { cn } from "@/lib/utils";

type DotsProps = {
  n: number;
  /** Once answered, highlight the dot left without a partner. */
  showLeftover: boolean;
};

/** The number as dots stacked in pairs: an odd number has one dot left over. */
export function Dots({ n, showLeftover }: DotsProps) {
  const pairs = Math.ceil(n / 2);
  return (
    <div aria-hidden className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
      {Array.from({ length: pairs }, (_, p) => {
        const lonely = p === pairs - 1 && n % 2 === 1;
        return (
          <div key={p} className="flex flex-col gap-1.5 rounded-full bg-muted/50 p-1 sm:gap-2">
            <span
              className={cn(
                "size-6 rounded-full border-2 border-sky-500 bg-sky-400 sm:size-8",
                lonely && showLeftover && "animate-bounce border-rose-500 bg-rose-400",
              )}
            />
            {lonely ? (
              <span className="size-6 rounded-full border-2 border-dashed border-muted-foreground/30 sm:size-8" />
            ) : (
              <span className="size-6 rounded-full border-2 border-sky-500 bg-sky-400 sm:size-8" />
            )}
          </div>
        );
      })}
    </div>
  );
}
