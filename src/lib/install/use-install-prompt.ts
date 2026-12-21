"use client";

import { useSyncExternalStore } from "react";

/** Chromium browsers fire this event. The DOM types of TypeScript do not have it. */
type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

let savedEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setSavedEvent(event: InstallPromptEvent | null) {
  savedEvent = event;
  listeners.forEach((listener) => listener());
}

function isInstallPromptEvent(event: Event): event is InstallPromptEvent {
  return "prompt" in event && typeof event.prompt === "function";
}

/** No `preventDefault()`, so the browser can still show its own install UI. */
function saveInstallPrompt(event: Event) {
  if (isInstallPromptEvent(event)) setSavedEvent(event);
}

function forgetInstallPrompt() {
  setSavedEvent(null);
}

// The browser can fire the event before React runs effects. Listen when this
// module loads.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", saveInstallPrompt);
  window.addEventListener("appinstalled", forgetInstallPrompt);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The browser lets a page show the prompt of an event only once. */
async function showInstallPrompt(): Promise<void> {
  const event = savedEvent;
  if (!event) return;
  try {
    await event.prompt();
  } finally {
    forgetInstallPrompt();
  }
}

/**
 * Render this once in the root layout. It loads this module on each page, so
 * the listener above catches the event on any page.
 */
export function InstallPromptListener() {
  return null;
}

/** `canPrompt` is true while the browser lets the page open its install dialog. */
export function useInstallPrompt(): {
  canPrompt: boolean;
  prompt: () => Promise<void>;
} {
  const canPrompt = useSyncExternalStore(
    subscribe,
    () => savedEvent !== null,
    () => false,
  );
  return { canPrompt, prompt: showInstallPrompt };
}
