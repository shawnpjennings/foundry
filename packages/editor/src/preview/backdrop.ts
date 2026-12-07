// The preview backdrop (K3, foundry-45t; DESIGN.md § Layout): the well behind the two panes is white,
// black or mid-gray, gray by default, and the choice persists in local storage (K3 AC 3 and 8, R19).
// These are the chrome's colours, not the theme's: the backdrop never reaches inside a pane.
//
// Shared by the minimal host and the shell (U1): U1 renders its own switch in the chrome and reads
// and writes the same value through usePreviewBackdrop, so the persisted choice carries over.
import { useCallback, useState } from "react";
import type { Backdrop } from "../chrome/ChromeShell";

export type { Backdrop };

/** The switch's options, in the order the switch shows them. */
export const BACKDROPS: readonly Backdrop[] = ["white", "black", "gray"];
export const DEFAULT_BACKDROP: Backdrop = "gray";
/** The well's background for each backdrop (K3 AC 3). */
export const BACKDROP_HEX: Readonly<Record<Backdrop, string>> = { white: "#ffffff", black: "#000000", gray: "#808080" };
/** Text drawn straight on the backdrop (pane captions): black on white and gray, white on black. */
export const BACKDROP_INK: Readonly<Record<Backdrop, string>> = { white: "#000000", black: "#ffffff", gray: "#000000" };
export const BACKDROP_STORAGE_KEY = "foundry:preview-backdrop";

type ReadStore = Pick<Storage, "getItem">;
type WriteStore = Pick<Storage, "setItem">;

/** A stored or typed value as a backdrop; anything else is the default. */
export function parseBackdrop(value: unknown): Backdrop {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return (BACKDROPS as readonly string[]).includes(v) ? (v as Backdrop) : DEFAULT_BACKDROP;
}

/** The page's local storage, or null where there is none or it refuses access. */
export function browserStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadBackdrop(store: ReadStore | null = browserStorage()): Backdrop {
  try {
    return parseBackdrop(store?.getItem(BACKDROP_STORAGE_KEY));
  } catch {
    return DEFAULT_BACKDROP;
  }
}

/** Persist the choice; returns false when storage is unavailable (the choice still applies). */
export function saveBackdrop(backdrop: Backdrop, store: WriteStore | null = browserStorage()): boolean {
  if (!store) return false;
  try {
    store.setItem(BACKDROP_STORAGE_KEY, parseBackdrop(backdrop));
    return true;
  } catch {
    return false;
  }
}

/** The backdrop, restored from local storage on first render and saved on every change. */
export function usePreviewBackdrop(): [Backdrop, (next: Backdrop) => void] {
  const [backdrop, setBackdrop] = useState<Backdrop>(() => loadBackdrop());
  const choose = useCallback((next: Backdrop) => {
    const b = parseBackdrop(next);
    setBackdrop(b);
    saveBackdrop(b);
  }, []);
  return [backdrop, choose];
}
