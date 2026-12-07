// Light and dark side by side, line for line (foundry-e9t; PRD R11).
//
// Parts of the kitchen sink skip rendering while they are off screen (preview.css: `content-visibility: auto`), and a
// skipped part is only as tall as its placeholder: the size it had when it last rendered, or 24rem if it never has.
// The two panes skip on their own: the dark pane sits a banner lower, and a jump ("Go to Pages") renders a different
// set of parts in each, at whatever width the panes had then. So the same section could be its real height in one
// pane and a stale or estimated one in the other, and the panes drifted apart (1,162px by Pages in the round 1 walk).
//
// Here every skipping part is paired with its twin in the other pane: the part at the same position in the same tree
// (the panes render the same sink from the same tokens; only colours differ). Whenever a part is rendered, every
// skipped twin is held at exactly its height (an inline block-size); a twin that renders drops the hold and takes its
// own height, which then holds the others. So each section starts at the same height in both panes, give or take the
// unset banner, whichever pane has shown it. (A placeholder through contain-intrinsic-size cannot do this: for a
// content-visibility: auto element the browser implies `auto`, so the size remembered from an earlier render wins.)
//
// The writes wait for the next animation frame: a size written inside the ResizeObserver callback would resize a twin
// at the same depth in the same frame, which the browser reports as a ResizeObserver loop error.

/** The parts that skip rendering off screen, in tree order (their selector is preview.css's; read from the cascade). */
function skippingParts(pane: HTMLElement): HTMLElement[] {
  return [...pane.querySelectorAll<HTMLElement>(".fks-section, .fks-cv")].filter((el) => getComputedStyle(el).contentVisibility === "auto");
}

/** Whether a part's contents are rendered (not skipped by content-visibility: auto, its own or an ancestor's). */
function rendered(part: HTMLElement): boolean {
  for (const child of part.children) if (child.checkVisibility({ contentVisibilityAuto: true })) return true;
  return false;
}

const HOLD = "block-size";
const panes: HTMLElement[] = [];
const parts = new Map<HTMLElement, HTMLElement[]>();
/** Parts currently held at a twin's height. */
const held = new WeakSet<HTMLElement>();
let observer: ResizeObserver | null = null;
let frame = 0;

function release(part: HTMLElement) {
  if (!held.has(part)) return;
  part.style.removeProperty(HOLD);
  held.delete(part);
}

function sync() {
  frame = 0;
  const lists = panes.map((p) => parts.get(p) ?? []);
  const n = Math.min(...lists.map((l) => l.length));
  for (let i = 0; i < n; i++) {
    const twins = lists.map((l) => l[i]!).filter((t) => t.isConnected);
    const live = twins.filter(rendered);
    if (!live.length) continue;
    // A rendered part is never held: it takes its own height.
    for (const t of live) release(t);
    const h = Math.max(...live.map((t) => t.getBoundingClientRect().height));
    for (const t of twins) {
      if (live.includes(t)) continue;
      const now = parseFloat(t.style.getPropertyValue(HOLD));
      if (held.has(t) && Math.abs(now - h) <= 0.25) continue;
      t.style.setProperty(HOLD, `${h}px`);
      held.add(t);
    }
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(sync);
}

/**
 * Pair this pane's skipping parts with the other panes'. Returns the unregister function. Call once the pane's sink
 * is in the DOM (the sink renders whole in its first commit).
 */
export function alignPane(pane: HTMLElement): () => void {
  if (typeof ResizeObserver === "undefined" || typeof requestAnimationFrame === "undefined") return () => {};
  if (panes.includes(pane)) return () => {};
  observer ??= new ResizeObserver(schedule);
  const list = skippingParts(pane);
  panes.push(pane);
  parts.set(pane, list);
  for (const el of list) {
    observer.observe(el);
    // A held part that starts rendering keeps its size (no resize to observe), so its state change is the signal.
    el.addEventListener("contentvisibilityautostatechange", schedule);
  }
  schedule();
  return () => {
    const at = panes.indexOf(pane);
    if (at >= 0) panes.splice(at, 1);
    for (const el of parts.get(pane) ?? []) {
      observer?.unobserve(el);
      el.removeEventListener("contentvisibilityautostatechange", schedule);
      release(el);
    }
    parts.delete(pane);
    if (!panes.length) {
      observer?.disconnect();
      observer = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

/**
 * Lay out every skipping part once, when the view has mounted all it mounts (data-sink="complete", ./PreviewPane.tsx).
 * A part that has never rendered (it was off screen from its first item to its last) has no boxes yet, and Chrome
 * answers the first box query inside it with an empty box (0 × 0 at the origin) and only then lays the part out: a
 * script reading the sink (`foundry check`, a spec, a person's devtools) saw a 0 × 0 frame around text that has a
 * place (foundry-j35: the first item of a never-rendered gallery group). One read per part, in idle time (a part takes
 * up to ~25 ms; the gallery's 154 took about 1.5 s in one go), and `done` when every part is laid out; a part that has
 * rendered already costs nothing. Returns a cancel function.
 */
export function layOutParts(pane: HTMLElement, done: () => void): () => void {
  const queue = skippingParts(pane);
  let handle = 0;
  let cancelled = false;
  const idle: (cb: (d: { timeRemaining: () => number }) => void) => number =
    typeof requestIdleCallback === "function" ? (cb) => requestIdleCallback(cb, { timeout: 200 }) : (cb) => window.setTimeout(() => cb({ timeRemaining: () => 8 }), 0);
  const cancelIdle = typeof cancelIdleCallback === "function" ? cancelIdleCallback : window.clearTimeout;
  const step = (d: { timeRemaining: () => number }) => {
    handle = 0;
    if (cancelled) return;
    do {
      const part = queue.shift();
      if (!part) return done();
      if (part.isConnected) part.firstElementChild?.getBoundingClientRect();
    } while (d.timeRemaining() > 4);
    handle = idle(step);
  };
  handle = idle(step);
  return () => {
    cancelled = true;
    if (handle) cancelIdle(handle);
  };
}
