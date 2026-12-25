const HOP: Keyframe[] = [
  { transform: "none", easing: "ease-out" },
  { transform: "scale(1.08, 0.88)", offset: 0.2, easing: "ease-out" },
  { transform: "translateY(-12%) scale(0.96, 1.06)", offset: 0.5, easing: "ease-in" },
  { transform: "scale(1.05, 0.93)", offset: 0.8, easing: "ease-out" },
  { transform: "none" },
];

/** A happy little jump, unless the player has "reduce motion" on. */
export function hop(element: Element | null) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(HOP, 500);
}
