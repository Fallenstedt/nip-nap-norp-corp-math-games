import { describe, expect, it } from "vitest";
import { browserFrom, installMethod } from "./install-method";

const USER_AGENTS = {
  iphoneSafari:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  iphoneChrome:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
  iphoneFirefox:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/132.0 Mobile/15E148 Safari/605.1.15",
  macSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  macChrome:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  macEdge:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  macFirefox:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:132.0) Gecko/20100101 Firefox/132.0",
  windowsFirefox:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0",
  androidFirefox:
    "Mozilla/5.0 (Android 14; Mobile; rv:132.0) Gecko/132.0 Firefox/132.0",
  androidChrome:
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
};

describe("browserFrom", () => {
  it.each([
    ["Safari on an iPhone", USER_AGENTS.iphoneSafari],
    ["Chrome on an iPhone", USER_AGENTS.iphoneChrome],
    ["Firefox on an iPhone", USER_AGENTS.iphoneFirefox],
  ])("finds iOS for %s", (_, userAgent) => {
    expect(browserFrom(userAgent, 5)).toBe("ios");
  });

  it("finds iOS for an iPad that asks for the desktop site", () => {
    expect(browserFrom(USER_AGENTS.macSafari, 5)).toBe("ios");
  });

  it("finds Safari on a Mac", () => {
    expect(browserFrom(USER_AGENTS.macSafari, 0)).toBe("mac-safari");
  });

  it.each([
    ["a Mac", USER_AGENTS.macFirefox],
    ["Windows", USER_AGENTS.windowsFirefox],
    ["Android", USER_AGENTS.androidFirefox],
  ])("finds Firefox on %s", (_, userAgent) => {
    expect(browserFrom(userAgent, 0)).toBe("firefox");
  });

  it.each([
    ["Chrome on a Mac", USER_AGENTS.macChrome],
    ["Edge on a Mac", USER_AGENTS.macEdge],
    ["Chrome on Android", USER_AGENTS.androidChrome],
  ])("finds no special steps for %s", (_, userAgent) => {
    expect(browserFrom(userAgent, 0)).toBe("other");
  });
});

describe("installMethod", () => {
  it("says the app is installed when it runs in its own window", () => {
    expect(
      installMethod({
        browser: "other",
        isStandalone: true,
        canWebInstall: true,
        canPrompt: true,
      }),
    ).toBe("installed");
  });

  it("uses navigator.install when the browser has it", () => {
    expect(
      installMethod({
        browser: "other",
        isStandalone: false,
        canWebInstall: true,
        canPrompt: true,
      }),
    ).toBe("web-install");
  });

  it("uses the browser's dialog when the browser offers it", () => {
    expect(
      installMethod({
        browser: "other",
        isStandalone: false,
        canWebInstall: false,
        canPrompt: true,
      }),
    ).toBe("prompt");
  });

  it.each(["ios", "mac-safari", "firefox"] as const)(
    "gives the steps for %s",
    (browser) => {
      expect(
        installMethod({
          browser,
          isStandalone: false,
          canWebInstall: false,
          canPrompt: false,
        }),
      ).toBe(browser);
    },
  );

  it("points to the browser menu when a browser offers no dialog", () => {
    expect(
      installMethod({
        browser: "other",
        isStandalone: false,
        canWebInstall: false,
        canPrompt: false,
      }),
    ).toBe("browser-menu");
  });
});
