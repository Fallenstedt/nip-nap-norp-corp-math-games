'use client';

import { useSyncExternalStore } from 'react';

/** True once Math Games is running installed (its own window), not a browser tab. */
export function useIsStandalone(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(display-mode: standalone)');
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(display-mode: standalone)').matches,
    () => false,
  );
}
