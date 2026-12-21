/** The DOM types of TypeScript do not have the Web Install API yet. */
type WebInstallNavigator = Navigator & { install: () => Promise<unknown> };

function hasWebInstall(nav: Navigator): nav is WebInstallNavigator {
  return "install" in nav && typeof nav.install === "function";
}

/** What happened when the player selected the install button. */
export type WebInstallResult = "installed" | "cancelled" | "failed";

export function canWebInstall(): boolean {
  return hasWebInstall(navigator);
}

/** The browser needs a recent click. Call this first in the click handler. */
export async function webInstall(): Promise<WebInstallResult> {
  const nav = navigator;
  if (!hasWebInstall(nav)) return "failed";
  try {
    await nav.install();
    return "installed";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "cancelled";
    }
    return "failed";
  }
}
