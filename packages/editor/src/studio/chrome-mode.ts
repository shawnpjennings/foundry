// The chrome's light/dark choice (U1 AC 8): kept in local storage, read on load. Pure, so it is
// testable without a page; the studio holds it in React state.
import type { ChromeMode } from "../chrome/ChromeShell";
import { browserStorage } from "../preview/backdrop";

export const CHROME_STORAGE_KEY = "foundry:chrome";

export function loadChromeMode(store: Pick<Storage, "getItem"> | null = browserStorage()): ChromeMode {
  try {
    return store?.getItem(CHROME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** Persist the choice; false when storage is unavailable (the choice still applies to the page). */
export function saveChromeMode(mode: ChromeMode, store: Pick<Storage, "setItem"> | null = browserStorage()): boolean {
  if (!store) return false;
  try {
    store.setItem(CHROME_STORAGE_KEY, mode === "dark" ? "dark" : "light");
    return true;
  } catch {
    return false;
  }
}
