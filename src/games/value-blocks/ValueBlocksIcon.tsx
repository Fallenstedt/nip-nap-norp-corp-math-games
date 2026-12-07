/**
 * Game-card icon: a hundreds flat, a tens rod and two ones cubes, in the same
 * colours as the blocks in the game. Sized in `em`, so it scales with the
 * text size of wherever it is shown, like an emoji.
 */
export function ValueBlocksIcon() {
  const cell = 3;
  const flat = { x: 2, y: 2, size: 10 * cell };
  const rod = { x: 36, y: 2 };
  // Ones are drawn a bit bigger than a rod square, as in the game, so they show at small sizes.
  const one = 4.5;
  const ones = [
    { x: 41.5, y: 32 - one },
    { x: 41.5, y: 32 - 2 * one - 1.5 },
  ];
  const gridLine = "stroke-black/20";

  return (
    <svg viewBox="0 0 48 34" className="h-[1em] w-auto drop-shadow-sm" aria-hidden>
      {/* Hundreds flat (10 × 10) */}
      <rect x={flat.x} y={flat.y} width={flat.size} height={flat.size} className="fill-sky-300" />
      {Array.from({ length: 9 }, (_, i) => {
        const at = (i + 1) * cell;
        return (
          <g key={i} className={gridLine} strokeWidth={0.5}>
            <line x1={flat.x + at} y1={flat.y} x2={flat.x + at} y2={flat.y + flat.size} />
            <line x1={flat.x} y1={flat.y + at} x2={flat.x + flat.size} y2={flat.y + at} />
          </g>
        );
      })}
      <rect
        x={flat.x}
        y={flat.y}
        width={flat.size}
        height={flat.size}
        rx={0.75}
        className="fill-none stroke-sky-700"
        strokeWidth={1.5}
      />

      {/* Tens rod (1 × 10) */}
      <rect x={rod.x} y={rod.y} width={cell} height={10 * cell} className="fill-emerald-300" />
      {Array.from({ length: 9 }, (_, i) => (
        <line
          key={i}
          x1={rod.x}
          y1={rod.y + (i + 1) * cell}
          x2={rod.x + cell}
          y2={rod.y + (i + 1) * cell}
          className={gridLine}
          strokeWidth={0.5}
        />
      ))}
      <rect
        x={rod.x}
        y={rod.y}
        width={cell}
        height={10 * cell}
        rx={0.5}
        className="fill-none stroke-emerald-700"
        strokeWidth={1.5}
      />

      {/* Ones cubes */}
      {ones.map(({ x, y }, i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={one}
          height={one}
          rx={0.75}
          className="fill-amber-300 stroke-amber-700"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
