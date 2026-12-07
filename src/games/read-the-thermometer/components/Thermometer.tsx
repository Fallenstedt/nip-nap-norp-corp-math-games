import { cn } from "@/lib/utils";
import { LABEL_EVERY, MAJOR_EVERY, MAX_TEMP, MIN_TEMP, UNIT } from "../logic/config";
import { countUpFrom, lines } from "../logic/questions";

type ThermometerProps = {
  temperature: number;
  /** Point at the reading and light up the lines counted to get there. */
  showAnswer: boolean;
  className?: string;
};

// Layout, in viewBox units.
const WIDTH = 132;
const TOP = 30; // y of the max line
const SCALE = 320; // max line to min line
const TUBE_X = 47;
const TUBE_W = 22;
const LIQUID_X = 53;
const LIQUID_W = 10;
const BULB_Y = TOP + SCALE + 26;
const BULB_R = 21;
const HEIGHT = BULB_Y + BULB_R + 4;
const TICK_X = TUBE_X + TUBE_W;
const LABEL_X = TICK_X + 22;

/**
 * A thermometer with a line every 2 degrees. It doesn't say the reading out
 * loud — that's the question.
 */
export function Thermometer({ temperature, showAnswer, className }: ThermometerProps) {
  const y = (t: number) => TOP + ((MAX_TEMP - t) / (MAX_TEMP - MIN_TEMP)) * SCALE;
  const counted = new Set(showAnswer ? countUpFrom(temperature) : []);
  const top = y(temperature);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Thermometer from ${MIN_TEMP} to ${MAX_TEMP} degrees`}
      className={cn("h-full w-auto overflow-visible", className)}
    >
      <text x={TUBE_X + TUBE_W / 2} y={8} textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[14px] font-bold">
        {UNIT}
      </text>

      {/* Glass: draw the outline of tube + bulb, then fill both white to hide the seam. */}
      <g className="stroke-muted-foreground/40" strokeWidth="4">
        <rect x={TUBE_X} y={TOP - 12} width={TUBE_W} height={BULB_Y - TOP + 12} rx={TUBE_W / 2} />
        <circle cx={TUBE_X + TUBE_W / 2} cy={BULB_Y} r={BULB_R} />
      </g>
      <g className="fill-white">
        <rect x={TUBE_X} y={TOP - 12} width={TUBE_W} height={BULB_Y - TOP + 12} rx={TUBE_W / 2} />
        <circle cx={TUBE_X + TUBE_W / 2} cy={BULB_Y} r={BULB_R} />
      </g>

      {/* The red liquid. A new key replays the rise for each question. */}
      <circle cx={TUBE_X + TUBE_W / 2} cy={BULB_Y} r={BULB_R - 6} className="fill-rose-500" />
      <rect
        key={temperature}
        x={LIQUID_X}
        y={top}
        width={LIQUID_W}
        height={BULB_Y - top}
        className="origin-bottom fill-rose-500 [transform-box:fill-box] motion-safe:animate-rise"
      />

      {lines().map((t) => {
        const major = t % MAJOR_EVERY === 0;
        const lit = counted.has(t);
        return (
          <line
            key={t}
            x1={TICK_X}
            x2={TICK_X + (major ? 16 : 8)}
            y1={y(t)}
            y2={y(t)}
            strokeWidth={lit ? 3 : major ? 2.25 : 1.5}
            strokeLinecap="round"
            className={cn("transition-colors", lit ? "stroke-rose-500" : "stroke-foreground/55")}
          />
        );
      })}

      {lines()
        .filter((t) => t % LABEL_EVERY === 0)
        .map((t) => (
          <text
            key={t}
            x={LABEL_X}
            y={y(t)}
            dominantBaseline="central"
            className={cn("text-[15px] font-bold tabular-nums", counted.has(t) ? "fill-rose-600" : "fill-foreground")}
          >
            {t}
          </text>
        ))}

      {showAnswer && (
        <g className="fill-rose-600">
          <path d={`M ${TUBE_X - 9} ${top - 6} L ${TUBE_X - 2} ${top} L ${TUBE_X - 9} ${top + 6} Z`} />
          <text x={TUBE_X - 12} y={top} textAnchor="end" dominantBaseline="central" className="text-[15px] font-bold tabular-nums">
            {temperature}°
          </text>
        </g>
      )}
    </svg>
  );
}
