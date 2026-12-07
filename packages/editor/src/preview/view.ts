// What the preview well shows (decision 20, 2026-10-04; foundry-6as): the kitchen sink (the core catalog and Pages,
// what a theme is edited against) or the Registries gallery (Origin UI, Kibo UI, Tremor and assistant-ui, beside it).
// `?view=registries` opens the gallery; the studio's chrome and the Go-to bar switch between them, and the sink's
// Registries section asks for the gallery through `requestView` (it is preview content, not chrome, so it does not hold
// the studio's state).
export const PREVIEW_VIEWS = ["sink", "registries"] as const;
export type PreviewView = (typeof PREVIEW_VIEWS)[number];

const listeners = new Set<(view: PreviewView) => void>();

/** Ask whoever shows the preview (the studio) to switch to `view`. */
export function requestView(view: PreviewView) {
  for (const fn of [...listeners]) fn(view);
}

/** Be asked to switch views; returns the unsubscribe function. */
export function onViewRequest(fn: (view: PreviewView) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
