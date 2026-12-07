import { cn } from "@/lib/utils";
import { handAngles, type Time } from "../logic/time";

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);
const TICKS = Array.from({ length: 60 }, (_, i) => i);

/** An analog clock face. It doesn't say the time out loud — that's the question. */
export function Clock({ time, className }: { time: Time; className?: string }) {
  const angles = handAngles(time);

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="A clock" className={cn("size-full", className)}>
      <circle cx="100" cy="100" r="96" className="fill-white stroke-primary" strokeWidth="6" />
      {TICKS.map((i) => (
        <line
          key={i}
          x1="100"
          y1={i % 5 === 0 ? 10 : 11}
          x2="100"
          y2={i % 5 === 0 ? 20 : 15}
          transform={`rotate(${i * 6} 100 100)`}
          className={i % 5 === 0 ? "stroke-foreground/60" : "stroke-foreground/25"}
          strokeWidth={i % 5 === 0 ? 3 : 1.5}
          strokeLinecap="round"
        />
      ))}
      {/* Hour hand: short and thick. */}
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="60"
        transform={`rotate(${angles.hour} 100 100)`}
        className="stroke-rose-500"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Minute hand: long and thin. */}
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="24"
        transform={`rotate(${angles.minute} 100 100)`}
        className="stroke-sky-500"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Numbers on top of the hands (with a white outline) so none get hidden. */}
      {NUMBERS.map((n) => {
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text
            key={n}
            x={100 + 68 * Math.sin(a)}
            y={100 - 68 * Math.cos(a)}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-foreground stroke-white text-[20px] font-bold"
            strokeWidth="5"
            paintOrder="stroke"
          >
            {n}
          </text>
        );
      })}
      <circle cx="100" cy="100" r="7" className="fill-foreground" />
    </svg>
  );
}
