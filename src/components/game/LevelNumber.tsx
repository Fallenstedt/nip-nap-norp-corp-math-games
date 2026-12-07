import { cn } from "@/lib/utils";
import { LEVEL_LOOK, type LevelId } from "./levels";

/**
 * The level's numeral in the style of the logo's digits: a bubbly coloured
 * number with a darker outline and a little tilt. One em tall, so size it
 * with a text size class. Screen readers just hear the number.
 */
export function LevelNumber({ level, className }: { level: LevelId; className?: string }) {
  const { number, fill, outline, tilt } = LEVEL_LOOK[level];
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 64 80"
        className={cn("inline-block h-[1.1em] w-auto overflow-visible align-[-0.2em]", className)}
      >
        <text
          x="32"
          y="42"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="80"
          fontWeight="700"
          fill={fill}
          stroke={outline}
          strokeWidth="9"
          strokeLinejoin="round"
          paintOrder="stroke"
          transform={`rotate(${tilt} 32 42)`}
          className="font-sans"
        >
          {number}
        </text>
      </svg>
      <span className="sr-only">{number}</span>
    </>
  );
}

/** "Level 2", with the styled numeral (e.g. in the round header). */
export function LevelLabel({ level, className }: { level: LevelId; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      Level <LevelNumber level={level} className="text-[1.5em]" />
    </span>
  );
}
