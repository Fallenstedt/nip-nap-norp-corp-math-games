import { useSyncExternalStore } from "react";
import { savedStore } from "@/lib/saved-store";
import { parseLook, type Look } from "./logic/look";

const store = savedStore("math-games:bill", parseLook);

export const saveLook = store.set;

/** How the player left Bill. `null` on the server, which can't know. */
export function useLook(): Look | null {
  return useSyncExternalStore<Look | null>(store.subscribe, store.get, () => null);
}
