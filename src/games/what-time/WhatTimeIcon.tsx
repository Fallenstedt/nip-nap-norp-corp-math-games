import { Clock } from "./components/Clock";

/**
 * Game-card icon: the same clock face the game uses, showing 10:10 so both
 * hands are easy to see. Sized in `em`, so it scales like an emoji.
 */
export function WhatTimeIcon() {
  return <Clock time={{ hour: 10, minute: 10 }} className="size-[1em] drop-shadow-sm" />;
}
