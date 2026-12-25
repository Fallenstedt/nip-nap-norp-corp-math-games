import { CELL, pictureOf, type Pose, type Wearable } from "../logic/catalog";

/** What the drawing shows: the pose's picture, with room around it for tall hats and wide wings. */
export const FRAME = { x: -40, y: -130, width: 760, height: 895 };

/** The middle of the neck, measured from the middle of the head. */
const NECK = { x: -5, y: 128 };

type BillProps = {
  pose: Pose;
  /** From back to front. */
  wearing: Wearable[];
  className?: string;
};

/** Bill in a pose, dressed up. Everything Bill wears is drawn from the middle of the head (see Wearable). */
export function Bill({ pose, wearing, className }: BillProps) {
  const { x, y, tilt, looksRight } = pose.head;
  // Things are drawn for a Bill who looks left.
  const flip = looksRight ? -1 : 1;
  const onHead = `translate(${x} ${y}) rotate(${tilt}) scale(${flip} 1)`;
  // Capes and wings hang straight down from the neck, however the head leans.
  const onBack = `${onHead} rotate(${-tilt * flip} ${NECK.x} ${NECK.y})`;

  const draw = (item: Wearable) => {
    const [left, top, width, height] = item.box;
    return <image key={item.id} href={pictureOf(item)} x={left} y={top} width={width} height={height} />;
  };

  return (
    <svg aria-hidden viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.width} ${FRAME.height}`} className={className}>
      <g transform={onBack}>{wearing.filter((item) => item.kind === "back").map(draw)}</g>
      <image href={pictureOf(pose)} width={CELL.width} height={CELL.height} />
      <g transform={onHead} className="pointer-events-auto">
        {wearing.filter((item) => item.kind !== "back").map(draw)}
      </g>
      {/* The head and the body, to take hold of. The picture's empty corners would get in the way of things behind Bill. */}
      <g transform={onBack} fill="transparent" className="pointer-events-auto">
        <circle r="150" />
        <ellipse cy="310" rx="185" ry="190" />
      </g>
    </svg>
  );
}
