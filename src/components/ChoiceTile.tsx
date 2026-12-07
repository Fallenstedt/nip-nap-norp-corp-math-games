import { cn } from "@/lib/utils";

type ChoiceTileProps = {
  selected: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
};

/** A big pressable tile for picking one option (e.g. on a game's setup screen). */
export function ChoiceTile({ selected, onClick, className, children }: ChoiceTileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-36 flex-col items-center justify-center gap-3 rounded-3xl border-4 bg-card p-5 transition outline-none focus-visible:ring-4 focus-visible:ring-ring/50 sm:min-h-44 sm:p-8",
        selected ? "border-primary bg-accent shadow-md" : "border-transparent shadow-sm hover:border-primary/30",
        className,
      )}
    >
      {children}
    </button>
  );
}
