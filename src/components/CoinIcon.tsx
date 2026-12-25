import { cn } from "@/lib/utils";

/**
 * The coin players earn: gold with a star. Drawn, because the coin emoji shows
 * an eagle on Apple devices (see AGENTS.md). One em tall, so size it with a
 * text size class.
 */
export function CoinIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={cn("inline-block size-[1em] shrink-0", className)}>
      <circle cx="24" cy="24" r="21.5" className="fill-brand-sunshine stroke-amber-600" strokeWidth="5" />
      <polygon
        points="24,13 26.9,20 34.5,20.6 28.8,25.6 30.5,32.9 24,29 17.5,32.9 19.2,25.6 13.5,20.6 21.1,20"
        className="fill-amber-600 stroke-amber-600"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
