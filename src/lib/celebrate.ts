/**
 * celebrate — a small wrapper around canvas-confetti
 * (https://github.com/catdad/canvas-confetti) with kid-friendly presets.
 *
 * Usage (from a client component, e.g. in an event handler):
 *
 *   import { celebrate } from "@/lib/celebrate";
 *
 *   celebrate();                               // quick "correct answer" pop
 *   celebrate("win");                          // big finish
 *   celebrate("correct", { from: buttonEl });  // burst from an element
 *   const stop = celebrate("fireworks", { durationMs: 4000 });
 *   celebrate("emoji", { emoji: ["⭐", "🎉"] });
 *   const stopParty = celebrate("party");      // win + fireworks + emoji waves
 *
 * Notes:
 *  - Safe to import anywhere: the library is loaded lazily on first use and
 *    every call is a no-op on the server.
 *  - Honours `prefers-reduced-motion` (no confetti for those users).
 *  - Every preset returns a `stop()` function; `stopCelebrations()` clears all.
 */
import type confettiType from "canvas-confetti";

type Confetti = typeof confettiType;
export type ConfettiOptions = confettiType.Options;

export type CelebrationPreset = "correct" | "streak" | "win" | "fireworks" | "emoji" | "party";

export type CelebrateOptions = {
  /** Element to burst from (uses its centre). Overrides `origin`. */
  from?: Element | null;
  /** Origin as fractions of the viewport (0–1). */
  origin?: { x?: number; y?: number };
  /** Override the colour palette. */
  colors?: string[];
  /** Length of time-based presets ("fireworks", "party"), in ms. */
  durationMs?: number;
  /** Emoji/characters for the "emoji" and "party" presets. */
  emoji?: string[];
  /** Multiplies particle counts (e.g. 0.5 for a smaller celebration). */
  intensity?: number;
  /** Raw canvas-confetti options merged into every burst, for anything else. */
  overrides?: ConfettiOptions;
};

export type StopCelebration = () => void;

/** The logo's colours (teal, coral, sunshine, green, pink). */
export const CELEBRATION_COLORS = ["#3cbece", "#ed553e", "#f9cb5b", "#6cc04a", "#e27f82"];

const BASE: ConfettiOptions = {
  colors: CELEBRATION_COLORS,
  disableForReducedMotion: true,
  zIndex: 1000,
};

const isBrowser = typeof window !== "undefined";
const noop: StopCelebration = () => {};

let confettiPromise: Promise<Confetti> | null = null;
const activeTimers = new Set<ReturnType<typeof setTimeout>>();

function loadConfetti(): Promise<Confetti> {
  confettiPromise ??= import("canvas-confetti").then((mod) => mod.default);
  return confettiPromise;
}

/** Start downloading the library ahead of time (e.g. when a game mounts). */
export function preloadCelebrations(): void {
  if (isBrowser) void loadConfetti();
}

function originFrom(options: CelebrateOptions): ConfettiOptions["origin"] {
  if (options.from && isBrowser) {
    const rect = options.from.getBoundingClientRect();
    return {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };
  }
  return options.origin;
}

function schedule(fn: () => void, delayMs: number) {
  const id = setTimeout(() => {
    activeTimers.delete(id);
    fn();
  }, delayMs);
  activeTimers.add(id);
  return id;
}

/** Fire one burst with the site defaults plus the caller's options. */
function fire(options: CelebrateOptions, burst: ConfettiOptions) {
  const scale = options.intensity ?? 1;
  void loadConfetti().then((confetti) =>
    confetti({
      ...BASE,
      ...(options.colors && { colors: options.colors }),
      ...burst,
      ...options.overrides,
      particleCount: Math.max(1, Math.round((burst.particleCount ?? 50) * scale)),
    }),
  );
}

const presets: Record<CelebrationPreset, (o: CelebrateOptions) => StopCelebration> = {
  /** A quick pop — for each correct answer. */
  correct(o) {
    fire(o, { particleCount: 40, spread: 60, startVelocity: 30, ticks: 120, origin: originFrom(o) ?? { y: 0.7 } });
    return noop;
  },

  /** A bigger, two-sided burst — for a streak of correct answers. */
  streak(o) {
    const origin = originFrom(o);
    if (origin) {
      fire(o, { particleCount: 90, spread: 100, startVelocity: 40, origin });
    } else {
      fire(o, { particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.75 } });
      fire(o, { particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.75 } });
    }
    return noop;
  },

  /** A layered "big finish" — for completing a game or level. */
  win(o) {
    const origin = originFrom(o) ?? { y: 0.7 };
    const total = 220;
    const layers: [number, ConfettiOptions][] = [
      [0.25, { spread: 26, startVelocity: 55 }],
      [0.2, { spread: 60 }],
      [0.35, { spread: 100, decay: 0.91, scalar: 0.8 }],
      [0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 }],
      [0.1, { spread: 120, startVelocity: 45 }],
    ];
    for (const [ratio, opts] of layers) fire(o, { ...opts, origin, particleCount: total * ratio });
    return noop;
  },

  /** Random bursts across the screen for `durationMs` (default 3s). */
  fireworks(o) {
    const end = Date.now() + (o.durationMs ?? 3000);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const rand = (min: number, max: number) => Math.random() * (max - min) + min;

    const tick = () => {
      if (stopped) return;
      const remaining = end - Date.now();
      if (remaining <= 0) return;
      const count = 50 * (remaining / (o.durationMs ?? 3000));
      const shared = { spread: 360, startVelocity: 30, ticks: 60 };
      fire(o, { ...shared, particleCount: count, origin: { x: rand(0.1, 0.3), y: rand(0.1, 0.5) } });
      fire(o, { ...shared, particleCount: count, origin: { x: rand(0.7, 0.9), y: rand(0.1, 0.5) } });
      timer = schedule(tick, 250);
    };
    tick();

    return () => {
      stopped = true;
      if (timer !== undefined) {
        clearTimeout(timer);
        activeTimers.delete(timer);
      }
    };
  },

  /** Emoji confetti (default ⭐ 🎉 🌈). */
  emoji(o) {
    const emoji = o.emoji?.length ? o.emoji : ["⭐", "🎉", "🌈"];
    void loadConfetti().then((confetti) => {
      const scalar = 2;
      const shapes = emoji.map((text) => confetti.shapeFromText({ text, scalar }));
      fire(o, {
        shapes,
        scalar,
        flat: true,
        particleCount: 30,
        spread: 90,
        startVelocity: 35,
        ticks: 150,
        origin: originFrom(o) ?? { y: 0.6 },
      });
    });
    return noop;
  },

  /**
   * The biggest one — for finishing a whole round. A "win" burst, fireworks,
   * and waves of emoji shot up from alternating bottom corners, for
   * `durationMs` (default 4s).
   */
  party(o) {
    const durationMs = o.durationMs ?? 4000;
    const emoji = o.emoji?.length ? o.emoji : ["🎉", "⭐", "🎊", "🌈", "🎈"];
    const at = { ...o, from: undefined };

    presets.win(at);
    const stopFireworks = presets.fireworks({ ...at, durationMs });

    const waveEveryMs = 500;
    const timers = Array.from({ length: Math.max(1, Math.floor(durationMs / waveEveryMs)) }, (_, i) => {
      const left = i % 2 === 0;
      return schedule(
        () =>
          presets.emoji({
            ...at,
            emoji,
            origin: { x: left ? 0.1 : 0.9, y: 0.95 },
            overrides: { angle: left ? 65 : 115, spread: 50, startVelocity: 60, ticks: 220, ...o.overrides },
          }),
        i * waveEveryMs,
      );
    });

    return () => {
      stopFireworks();
      for (const id of timers) {
        clearTimeout(id);
        activeTimers.delete(id);
      }
    };
  },
};

/**
 * Throw a celebration. Defaults to the "correct" preset.
 * Returns a function that stops it (only matters for "fireworks" and "party").
 */
export function celebrate(
  preset: CelebrationPreset = "correct",
  options: CelebrateOptions = {},
): StopCelebration {
  if (!isBrowser) return noop;
  return presets[preset](options);
}

/** Fire a fully custom burst using canvas-confetti options directly. */
export function celebrateCustom(options: ConfettiOptions): void {
  if (!isBrowser) return;
  void loadConfetti().then((confetti) => confetti({ ...BASE, ...options }));
}

/** Stop any running celebrations and clear the confetti from the screen. */
export function stopCelebrations(): void {
  for (const id of activeTimers) clearTimeout(id);
  activeTimers.clear();
  if (confettiPromise) void confettiPromise.then((confetti) => confetti.reset());
}
