/** The browsers that need their own install steps. */
export type Browser = "ios" | "mac-safari" | "firefox" | "other";

/** How this page tells the player to install Math Games. */
export type InstallMethod =
  | "installed"
  | "web-install"
  | "prompt"
  | "ios"
  | "mac-safari"
  | "firefox"
  | "browser-menu";

/** An iPad in desktop mode says "Macintosh". Only its touch points show it. */
function isAppleMobile(userAgent: string, maxTouchPoints: number): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

/** Chrome and Edge on a Mac do not send "Version/". */
function isMacSafari(userAgent: string): boolean {
  return (
    /Macintosh/.test(userAgent) && /Version\/[\d.]+ Safari\//.test(userAgent)
  );
}

/** All browsers on iOS use the share sheet, so Firefox on iOS is "ios". */
export function browserFrom(
  userAgent: string,
  maxTouchPoints: number,
): Browser {
  if (isAppleMobile(userAgent, maxTouchPoints)) return "ios";
  if (/Firefox\//.test(userAgent)) return "firefox";
  if (isMacSafari(userAgent)) return "mac-safari";
  return "other";
}

export function installMethod({
  browser,
  isStandalone,
  canWebInstall,
  canPrompt,
}: {
  browser: Browser;
  isStandalone: boolean;
  canWebInstall: boolean;
  canPrompt: boolean;
}): InstallMethod {
  if (isStandalone) return "installed";
  if (canWebInstall) return "web-install";
  if (canPrompt) return "prompt";
  if (browser === "ios") return "ios";
  if (browser === "mac-safari") return "mac-safari";
  if (browser === "firefox") return "firefox";
  return "browser-menu";
}
