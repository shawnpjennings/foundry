// The preview keeps its place when its panes change width (foundry-9nm): a drawer opening or closing at 1440 (Import,
// Contrast, Rules, Get Code), or the window resizing.
//
// When the panes narrow, everything in them reflows taller. The browser's own scroll anchoring keeps the element at
// the top edge of the view where it was, but in a sink this tall that can be a states row while the person was working
// further down: in the round 1 walk (W-DoD step 3) the view was at Forms with the Email input focused, Import opened,
// and the Forms heading was pushed out of view under the button states.
//
// What is kept: the element the person is working with in the preview, when it is on screen: the last one they focused
// or pressed there (the field they typed in, the section heading "Go to" focused), even after focus moved on to the
// panel that opened, so closing the panel comes back to the same view; a wheel turn drops it (the person has moved on).
// Otherwise, the element at the top of the view. Its distance from the
// top of the scrolling well is read just before the change (on the pointer press or key press that causes it, and on
// every scroll, for a window resize) and put back after it, over a few frames while off-screen parts above it settle
// to their real heights. Any wheel, key or pointer input during that stops the correction: the person's scroll wins.
//
// A place read at a press wins for a moment over one read at a scroll: the press's own consequences (React commits the
// open drawer, a panel takes focus) can scroll the well before the panes are measured again, and a place read then
// would already be the narrowed layout's.

/** The nearest ancestor that scrolls vertically (the studio's well stage), if any. */
function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === "auto" || oy === "scroll") return p;
  }
  return null;
}

interface Place {
  el: Element;
  /** Distance from the scroller's top edge, px. */
  top: number;
}

interface Kept {
  scroller: HTMLElement;
  panes: Set<HTMLElement>;
  widths: WeakMap<HTMLElement, number>;
  place: Place | null;
  /** The last element the person focused or pressed in a pane; dropped by a wheel turn. */
  working: Element | null;
  /**
   * When the place was last read at a press (performance.now()); -Infinity before any press and after a wheel turn
   * (foundry-aow: it started at 0, so for the page's first second every scroll counted as "just after a press" and was
   * ignored, and a drawer opened then lost an early scroll).
   */
  pressedAt: number;
  observer: ResizeObserver;
  /** The pending correction, cancelled by any input. */
  settling: number;
  snapFrame: number;
  off: () => void;
}

const byScroller = new Map<HTMLElement, Kept>();
/** How long a place read at a press outranks one read at a scroll, ms. */
const PRESS_WINS_MS = 1000;
const inPane = (el: Element | null): el is Element => !!el?.closest("[data-foundry-theme]") && !el.matches("[data-foundry-theme]");

function edge(k: Kept) {
  const r = k.scroller.getBoundingClientRect();
  return { top: r.top + k.scroller.clientTop, bottom: r.top + k.scroller.clientTop + k.scroller.clientHeight };
}

const ours = (k: Kept, el: Element | null): el is Element => inPane(el) && [...k.panes].some((p) => p.contains(el));

/** What the person is looking at now: what they work with in a pane when on screen, else the element at the top. */
function placeOf(k: Kept): Place | null {
  const { top, bottom } = edge(k);
  const working = k.working?.isConnected ? k.working : null;
  if (ours(k, working)) {
    const r = working.getBoundingClientRect();
    if (r.bottom > top && r.top < bottom) return { el: working, top: r.top - top };
  }
  for (const pane of k.panes) {
    const pr = pane.getBoundingClientRect();
    if (pr.bottom <= top || pr.top >= bottom) continue;
    const x = pr.left + Math.min(40, pr.width / 4);
    for (const dy of [2, 16, 40, 80, 160]) {
      const y = Math.max(top, pr.top) + dy;
      if (y >= bottom) break;
      const hit = document.elementFromPoint(x, y);
      if (inPane(hit) && pane.contains(hit)) return { el: hit, top: hit.getBoundingClientRect().top - top };
    }
  }
  return null;
}

function snap(k: Kept) {
  if (k.settling) return;
  k.place = placeOf(k);
}

/** Put the kept element back at its distance from the top; again on the next frames while the parts above settle. */
function restore(k: Kept) {
  const place = k.place;
  if (!place) return;
  if (k.settling) cancelAnimationFrame(k.settling);
  let frames = 0;
  const step = () => {
    k.settling = 0;
    if (!place.el.isConnected) return;
    const d = place.el.getBoundingClientRect().top - edge(k).top - place.top;
    if (Math.abs(d) > 0.5) k.scroller.scrollTop += d;
    if (++frames < 10) k.settling = requestAnimationFrame(step);
  };
  step();
}

function start(scroller: HTMLElement): Kept {
  const k: Kept = {
    scroller,
    panes: new Set(),
    widths: new WeakMap(),
    place: null,
    working: null,
    pressedAt: Number.NEGATIVE_INFINITY,
    settling: 0,
    snapFrame: 0,
    observer: new ResizeObserver((entries) => {
      let changed = false;
      for (const e of entries) {
        const pane = e.target as HTMLElement;
        const w = e.contentRect.width;
        const was = k.widths.get(pane);
        k.widths.set(pane, w);
        if (was !== undefined && Math.abs(was - w) > 0.5) changed = true;
      }
      if (changed) restore(k);
    }),
    off: () => {},
  };
  const stopSettling = () => {
    if (k.settling) cancelAnimationFrame(k.settling);
    k.settling = 0;
  };
  // Read the place at the moment of the input that may change the layout, before React re-renders.
  const onPress = (e: Event) => {
    stopSettling();
    if (e.type === "pointerdown" && e.target instanceof Element && ours(k, e.target)) k.working = e.target;
    snap(k);
    k.pressedAt = performance.now();
  };
  const onFocus = (e: FocusEvent) => {
    if (e.target instanceof Element && ours(k, e.target)) k.working = e.target;
  };
  // A wheel turn is the person scrolling: the scroll that follows is where they are now.
  const onWheel = () => {
    stopSettling();
    k.working = null;
    k.pressedAt = Number.NEGATIVE_INFINITY;
  };
  const onScroll = () => {
    if (performance.now() - k.pressedAt < PRESS_WINS_MS) return;
    if (!k.snapFrame) k.snapFrame = requestAnimationFrame(() => ((k.snapFrame = 0), snap(k)));
  };
  const opts = { capture: true, passive: true } as const;
  window.addEventListener("pointerdown", onPress, opts);
  window.addEventListener("keydown", onPress, opts);
  window.addEventListener("wheel", onWheel, opts);
  window.addEventListener("focusin", onFocus, opts);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  k.off = () => {
    window.removeEventListener("pointerdown", onPress, opts);
    window.removeEventListener("keydown", onPress, opts);
    window.removeEventListener("wheel", onWheel, opts);
    window.removeEventListener("focusin", onFocus, opts);
    scroller.removeEventListener("scroll", onScroll);
    k.observer.disconnect();
    if (k.settling) cancelAnimationFrame(k.settling);
    if (k.snapFrame) cancelAnimationFrame(k.snapFrame);
  };
  return k;
}

/** Keep this pane's scrolling well at its place when the pane changes width. Returns the unregister function. */
export function keepPlace(pane: HTMLElement): () => void {
  if (typeof ResizeObserver === "undefined" || typeof requestAnimationFrame === "undefined") return () => {};
  const scroller = scrollerOf(pane);
  if (!scroller) return () => {};
  let k = byScroller.get(scroller);
  if (!k) byScroller.set(scroller, (k = start(scroller)));
  const kept = k;
  kept.panes.add(pane);
  kept.observer.observe(pane);
  requestAnimationFrame(() => snap(kept));
  return () => {
    kept.panes.delete(pane);
    kept.observer.unobserve(pane);
    if (!kept.panes.size) {
      kept.off();
      byScroller.delete(scroller);
    }
  };
}
