/**
 * A value kept in localStorage, for React's useSyncExternalStore.
 *
 * It looks at the saved text every time, so changes made in another tab count
 * too. If storage is blocked or full, the value lasts until the page is closed.
 */
export type SavedStore<T> = {
  get: () => T;
  set: (next: T) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * @param key Where it's kept. Changing it makes every player start over.
 * @param parse Reads the saved text; `null` means nothing is saved yet. Must not throw.
 */
export function savedStore<T>(key: string, parse: (saved: string | null) => T): SavedStore<T> {
  let value = parse(null);
  /** The saved text `value` was read from or written as. */
  let savedText: string | null = null;
  const listeners = new Set<() => void>();

  return {
    get() {
      try {
        const text = localStorage.getItem(key);
        if (text !== savedText) {
          savedText = text;
          value = parse(text);
        }
      } catch {
        // Storage is blocked: keep what we have.
      }
      return value;
    },

    set(next) {
      value = next;
      try {
        const text = JSON.stringify(next);
        localStorage.setItem(key, text);
        savedText = text;
      } catch {
        // Storage is full or blocked: keep it until the page is closed.
      }
      listeners.forEach((listener) => listener());
    },

    subscribe(listener) {
      listeners.add(listener);
      // Only other tabs fire "storage".
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
  };
}
