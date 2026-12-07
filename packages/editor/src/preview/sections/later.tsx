// The kitchen sink's one mounting pattern (foundry-6as, foundry-9dr; decision 18, 2026-10-03).
//
// The sink's first paint shows its top: every section, its own rows and K4's registry items. What the sink defers is a
// *slot*: the shadcn core specimens below Actions (./shadcn-core.tsx), and every Kibo UI, Tremor and assistant-ui item
// beyond K4's, figure and all (./kibo.tsx, ./tremor.tsx, ./aui.tsx). After first paint the slots mount in idle time
// (requestIdleCallback), a few per frame, in sink order, so the whole sink is in the DOM within seconds without a
// scroll and without slowing the first paint (foundry-5mz's cold-start bar). A slot whose place scrolls into view
// first mounts at once.
//
// Each slot comes from a specimen module, loaded once for every name in it (one dynamic import, then a store update),
// never through a per-name React.lazy: that suspended each pane on its own, and a pane busy with wheel input took its
// retry hundreds of milliseconds late, so the panes drifted apart (foundry-9dr, ce4a823). A slot's places in every
// pane read it from one external store (useSyncExternalStore), so a slot mounts in both panes in the same React
// commit and the panes stay in line (foundry-e9t). A module that brings a heavy library is that library's first use:
// nothing heavy loads before the idle pipeline (or a scroll) reaches a slot that needs it (foundry-p8c).
//
// When every slot has mounted, the sink is complete: each preview pane showing the sink carries data-sink="complete"
// (data-sink="loading" until then; ../PreviewPane.tsx). Specs and `foundry check --url` wait for it.
import { Component, useEffect, useRef, useSyncExternalStore, type ComponentType, type ReactNode, type RefObject } from "react";

// ---------------------------------------------------------------------------------------------------------------
// specimen modules and slots
// ---------------------------------------------------------------------------------------------------------------

/** A module of specimens: loaded once, by the first slot that needs it, for every name in it. */
export interface SpecimenModule<M = Record<string, unknown>> {
  /** Names the module in a slot's id and in a "did not load" hint. */
  readonly name: string;
  readonly load: () => Promise<M>;
  mod: M | null;
  error: string | null;
  loading: Promise<void> | null;
}

export function specimenModule<M>(name: string, load: () => Promise<M>): SpecimenModule<M> {
  return { name, load, mod: null, error: null, loading: null };
}

/** One deferred place in the sink, shared by its twins in every pane. */
export interface Slot {
  readonly id: string;
  readonly name: string;
  readonly module: SpecimenModule<unknown>;
  /** Its places in the panes, while it is not shown. */
  readonly places: Set<Element>;
  shown: boolean;
  queued: boolean;
  readonly subscribe: (fn: () => void) => () => void;
  readonly get: () => boolean;
  /** Mount it: every place reading it re-renders, in one commit. */
  readonly show: () => void;
}

const slots = new Map<string, Slot>();

/** The slot for `name` in `module` (one per name, shared by both panes and every remount). */
export function slotOf<M>(module: SpecimenModule<M>, name: keyof M & string): Slot {
  const id = `${module.name}:${name}`;
  let s = slots.get(id);
  if (!s) {
    const listeners = new Set<() => void>();
    const made: Slot = {
      id,
      name,
      module: module as SpecimenModule<unknown>,
      places: new Set(),
      shown: false,
      queued: false,
      subscribe: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      get: () => made.shown,
      show: () => {
        if (made.shown) return;
        made.shown = true;
        for (const fn of [...listeners]) fn();
      },
    };
    s = made;
    slots.set(id, s);
  }
  return s;
}

function ready(s: Slot) {
  return s.module.mod !== null || s.module.error !== null;
}

/**
 * A specimen module whose import rejects is tried again before it counts as failed (foundry-2ym): Chromium aborts
 * in-flight requests, localhost included, when the host's network changes (net::ERR_NETWORK_CHANGED, foundry-1ju), and
 * a slot that took the first rejection as final showed "did not load" while the sink read complete. Bounded, so a
 * module that is truly missing still fails and the sink still completes.
 */
export const LOAD_RETRY_DELAYS_MS: readonly number[] = [300, 1_000, 3_000];

/**
 * The URL a rejected dynamic import names ("Failed to fetch dynamically imported module: <url>"). Chromium keeps a
 * failed import in its module map and replays the rejection without a new request, so calling `load()` again never
 * refetches; the retry imports the named URL under a fresh query instead (the dev server serves any query).
 */
function failedUrl(e: unknown): string | null {
  const m = /(https?:\/\/\S+)/.exec(e instanceof Error ? e.message : String(e));
  return m ? m[1]! : null;
}

/**
 * One dynamic import with 2ym's retry: on a rejection, wait and import the named URL again under a fresh query (up to
 * three times), else re-run `load`. Shared by the specimen modules below and by any loader that imports module by module
 * (the Origin particles, foundry-nyp), so a single import cut off by the network gets the same second chances.
 */
export async function importWithRetry<M>(load: () => Promise<M>): Promise<M> {
  try {
    return await load();
  } catch (first) {
    let last: unknown = first;
    for (const [i, wait] of LOAD_RETRY_DELAYS_MS.entries()) {
      await new Promise((r) => setTimeout(r, wait));
      const url = failedUrl(last);
      try {
        if (url === null) return await load();
        const u = new URL(url);
        u.searchParams.set("foundry-retry", String(i + 1));
        return (await import(/* @vite-ignore */ u.href)) as M;
      } catch (e) {
        last = e;
      }
    }
    throw last;
  }
}

const loadWithRetry = <M,>(m: SpecimenModule<M>): Promise<M> => importWithRetry(m.load);

/**
 * When the retries above cannot help, reload the page, at most twice (foundry-2ym): a module whose *dependency* was
 * cut off stays failed in Chromium's module map under any query, and only a reload clears the map. The same policy as
 * the entry script's (apps/studio/index.html, foundry-5mz). The count survives the reloads and is cleared once the sink
 * completes with every module loaded, so a module that is truly missing cannot loop; after the second reload its slots
 * show "did not load" and the sink completes. Unsaved edits come back with the reload (the draft, studio/storage.ts).
 */
export const MAX_SINK_RELOADS = 2;
const RELOAD_KEY = "foundry-sink-reload";
let anyModuleFailed = false;

const isFetchFailure = (e: unknown) =>
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    e instanceof Error ? e.message : String(e),
  );

function reloadForFailedFetch(): boolean {
  try {
    const n = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (n >= MAX_SINK_RELOADS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(n + 1));
  } catch {
    return false; // no session storage: no bound, so no reload
  }
  setTimeout(() => location.reload(), 0);
  return true;
}

/**
 * What a loader does with an import that failed after its retries (foundry-nyp): a cut-off fetch reloads the page under
 * the same bound as a specimen module (returns true: the page is going); anything else marks the sink as having a module
 * that did not load (so the reload count is kept) and returns false, and the caller shows its "did not load" note.
 */
export function onImportFailure(e: unknown): boolean {
  if (isFetchFailure(e) && reloadForFailedFetch()) return true;
  anyModuleFailed = true;
  return false;
}

function loadModule(m: SpecimenModule<unknown>): Promise<void> {
  m.loading ??= loadWithRetry(m).then(
    (x) => {
      m.mod = x;
    },
    (e: unknown) => {
      if (isFetchFailure(e) && reloadForFailedFetch()) return new Promise<never>(() => {}); // the page is going
      anyModuleFailed = true;
      m.error = e instanceof Error ? e.message : String(e);
    },
  ).then(() => {
    mountUrgent();
    pump();
  });
  return m.loading;
}

// ---------------------------------------------------------------------------------------------------------------
// the sink's status: data-sink on each pane
// ---------------------------------------------------------------------------------------------------------------

export type SinkStatus = "loading" | "complete";
let status: SinkStatus = "loading";
const statusListeners = new Set<(s: SinkStatus) => void>();

/** Whether every deferred slot of the sink has mounted (in every pane). */
export function sinkStatus(): SinkStatus {
  return status;
}

/** Be told when the sink's status changes; returns the unsubscribe function. */
export function onSinkStatus(fn: (s: SinkStatus) => void): () => void {
  statusListeners.add(fn);
  return () => {
    statusListeners.delete(fn);
  };
}

/**
 * Views still putting their structure in (the Registries gallery while its module loads): the status stays "loading"
 * until each lets go, so `data-sink` never reads "complete" between a view opening and its places queueing.
 */
let holds = 0;

/** Keep the status "loading" until the returned function is called (once). */
export function holdSink(): () => void {
  holds++;
  setStatus("loading");
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    holds--;
    pump();
  };
}

function setStatus(s: SinkStatus) {
  if (s === status) return;
  status = s;
  if (s === "complete" && !anyModuleFailed) {
    try { sessionStorage.removeItem(RELOAD_KEY); } catch { /* none */ }
  }
  for (const fn of [...statusListeners]) fn(s);
}

// ---------------------------------------------------------------------------------------------------------------
// the idle pipeline
// ---------------------------------------------------------------------------------------------------------------

/** Slots waiting to mount, in the order their places first mounted (the sink's order). */
const queue: Slot[] = [];
/** Slots whose place is in view: they mount as soon as their module is loaded, idle or not. */
const urgent = new Set<Slot>();
/** The first paint has happened: idle mounting may run. */
let painted = false;
let starting = false;
let idleHandle: number | null = null;
/** An idle period is mounting (its commits run in microtasks of one task). */
let working = false;
/** Modules loading at once, ahead of the queue. */
const LOAD_AHEAD = 3;
/** Most slots one idle period mounts. */
const MAX_PER_PERIOD = 8;

interface Deadline {
  timeRemaining: () => number;
  didTimeout?: boolean;
}

function requestIdle(fn: (d: Deadline) => void): number {
  if (typeof requestIdleCallback === "function") return requestIdleCallback(fn, { timeout: 250 });
  return setTimeout(() => fn({ timeRemaining: () => 12 }), 16) as unknown as number;
}

/** A place has mounted with its slot not shown yet: queue the slot (once). */
function enqueue(s: Slot) {
  if (s.shown || s.queued) return;
  s.queued = true;
  queue.push(s);
  setStatus("loading");
  pump();
}

/** A place is in view: mount its slot now (once its module is in). */
function promote(s: Slot) {
  if (s.shown) return;
  urgent.add(s);
  enqueue(s);
  if (ready(s)) mountUrgent();
  else void loadModule(s.module);
}

function mountUrgent() {
  const batch: Slot[] = [];
  for (const s of [...urgent]) {
    if (s.shown) urgent.delete(s);
    else if (ready(s)) {
      urgent.delete(s);
      batch.push(s);
    }
  }
  mount(batch);
}

/**
 * A specimen that mounts off screen must not move the preview or take focus: cmdk and assistant-ui's command palette
 * scroll their selected item into view on mount (`scrollIntoView` scrolls every ancestor, the well too, so the preview
 * jumped to the bottom), and the composer focuses its input. For the length of a mount's commit (synchronous, its
 * effects included) those two calls do nothing; the browser's own scroll anchoring is left alone, so content mounting
 * above the view does not move what is on screen. Anything that still took focus gives it back.
 */
function muteViewChanges(): () => void {
  if (typeof Element === "undefined" || typeof document === "undefined") return () => {};
  const scrollIntoView = Element.prototype.scrollIntoView;
  const focus = HTMLElement.prototype.focus;
  const focused = document.activeElement;
  const kept = keptUnderPointer();
  Element.prototype.scrollIntoView = function scrollIntoViewMuted() {};
  HTMLElement.prototype.focus = function focusMuted() {};
  return () => {
    Element.prototype.scrollIntoView = scrollIntoView;
    HTMLElement.prototype.focus = focus;
    kept?.();
    const now = document.activeElement;
    if (now === focused || !now?.closest("[data-foundry-theme]")) return;
    if (focused instanceof HTMLElement && focused !== document.body && focused.isConnected) focused.focus({ preventScroll: true });
    else if (now instanceof HTMLElement) now.blur();
  };
}

/** The nearest ancestor that scrolls vertically (the studio's well), if any. */
function scrollerOf(el: Element): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === "auto" || oy === "scroll") return p;
  }
  return null;
}

/**
 * A slot mounting above what the person points at (a tooltip's trigger under Navigation's places, K1 AC 8) would move
 * it out from under the pointer. The element under the pointer, when it is in a pane, is read before the mount; after
 * it, its scroller is moved by however far it went, so it stays where it was on screen. Not while the person wheels or
 * keys through the preview: there the places coming into view above would push the view back as fast as they
 * scrolled up (foundry-e9t's walk back to the top).
 */
function keptUnderPointer(): (() => void) | null {
  if (!pointer || performance.now() < movingUntil) return null;
  const el = document.elementFromPoint(pointer.x, pointer.y);
  if (!el?.closest("[data-foundry-theme]")) return null;
  const scroller = scrollerOf(el);
  if (!scroller) return null;
  const top = el.getBoundingClientRect().top;
  return () => {
    if (!el.isConnected) return;
    const moved = el.getBoundingClientRect().top - top;
    if (Math.abs(moved) >= 1) scroller.scrollTop += moved;
  };
}

/**
 * Show these slots: every place reading them re-renders in one synchronous commit (React flushes store updates in a
 * microtask queued by the first of them, ahead of the one below), with the view held still. Resolves once that is
 * done, still inside the same task.
 */
function mount(batch: Slot[]): Promise<void> {
  if (!batch.length) return Promise.resolve();
  const unmute = muteViewChanges();
  try {
    for (const s of batch) s.show();
  } catch (e) {
    unmute();
    throw e;
  }
  return Promise.resolve().then(unmute);
}

/** Start loading every module the queue needs. */
function loadAll() {
  for (const s of queue) if (!ready(s) && !s.module.loading) void loadModule(s.module);
}

/** Start loading the next modules the queue needs, a couple at a time. */
function loadAhead() {
  let inflight = 0;
  for (const s of queue) {
    const m = s.module;
    if (ready(s)) continue;
    if (!m.loading) void loadModule(m);
    if (++inflight >= LOAD_AHEAD) return;
  }
}

function pump() {
  if (!painted || idleHandle !== null || working || restTimer) return;
  idleHandle = requestIdle((d) => void work(d));
}

/**
 * Whether a slot's place is rendered: not inside a part that skips rendering off screen (content-visibility). A slot
 * mounting there moves what follows it (Actions and Navigation always render; the sections in view do too); one in a
 * skipped part moves nothing until the part renders.
 */
function rendered(s: Slot): boolean {
  for (const el of s.places) {
    const check = (el as Element & { checkVisibility?: (o: object) => boolean }).checkVisibility;
    if (!check || check.call(el, { contentVisibilityAuto: true })) return true;
  }
  return false;
}

/** Every queued slot that is ready and rendered, taken off the queue: they mount in one commit. */
function takeRendered(): Slot[] {
  const out: Slot[] = [];
  for (let i = 0; i < queue.length; i++) {
    const s = queue[i]!;
    if (!s.shown && ready(s) && rendered(s)) {
      out.push(s);
      queue.splice(i--, 1);
    }
  }
  return out;
}

/**
 * Take off the queue what has mounted and what no longer has a place (its view closed: the sink when the Registries
 * gallery opens, and back). An unshown slot that loses its places is queued again when one mounts.
 */
function prune() {
  for (let i = queue.length - 1; i >= 0; i--) {
    const s = queue[i]!;
    if (s.shown) queue.splice(i, 1);
    else if (s.places.size === 0) {
      s.queued = false;
      urgent.delete(s);
      queue.splice(i, 1);
    }
  }
}

/** The next queued slot whose module is in (a slot whose module is still loading waits; later ones may go first). */
function nextReady(): Slot | null {
  for (let i = 0; i < queue.length; i++) {
    const s = queue[i]!;
    if (s.shown) {
      queue.splice(i--, 1);
      continue;
    }
    if (ready(s)) {
      queue.splice(i, 1);
      return s;
    }
  }
  return null;
}

const inputPending = () =>
  (navigator as unknown as { scheduling?: { isInputPending?: () => boolean } }).scheduling?.isInputPending?.() ?? false;

/**
 * Idle means nobody is using the page: in the Registries gallery (`patient`), while a person points, types, wheels or
 * scrolls the preview (a spec's actions too), the pipeline steps aside and resumes this long after the last of it, so
 * what they do is not queued behind its long run of mounts. A slot in view still mounts at once (promote).
 */
const QUIET_MS = 600;
let quietUntil = 0;
/**
 * Whether the pipeline waits for input to go quiet. The kitchen sink's own deferred set is small (shadcn core's
 * specimens, a couple of seconds of work): it mounts straight after the first paint and is done before a person types,
 * so an edit is never queued behind it (U2 AC 3, W-DoD step 4: within 100 ms) and a long run of input cannot starve it
 * into the middle of one. The Registries gallery's set is large (a thousand items and more): it steps aside.
 */
let patient = false;

/** Set by the view showing: the sink (false) or the Registries gallery (true). */
export function setPatience(on: boolean) {
  patient = on;
}
/** Where the person's pointer last was (client coordinates), to keep what it is over in place through a mount. */
let pointer: { x: number; y: number } | null = null;
/** The person is moving through the preview (wheel, keys, touch): what is under the pointer is passing by, not kept. */
let movingUntil = 0;
/** A pause between periods (after mounting, or while the page is in use). */
let restTimer = 0;
/** Least pause after a period that mounted, ms. */
const REST_MIN_MS = 32;
function noteInput(e: Event) {
  // A specimen scrolling its own box (a thread keeping to its end, a console) is not the person.
  if (e.type === "scroll" && e.target instanceof Element && e.target.closest("[data-foundry-theme]")) return;
  if (e.type === "pointermove" || e.type === "pointerdown") pointer = { x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY };
  if (e.type === "wheel" || e.type === "keydown" || e.type === "touchstart") movingUntil = performance.now() + QUIET_MS;
  quietUntil = performance.now() + QUIET_MS;
}
if (typeof document !== "undefined") {
  for (const type of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"])
    document.addEventListener(type, noteInput, { capture: true, passive: true });
}

/**
 * One idle period: mount slots one at a time (one commit each, in both panes) while the period lasts, at least one,
 * at most a few, and none more once the person has input waiting.
 */
async function work(deadline: Deadline) {
  idleHandle = null;
  working = true;
  let mounted = 0;
  const t0 = performance.now();
  // A roomy period (no frame due for a while) takes several slots; a short one, one.
  const most = deadline.timeRemaining() >= 40 ? MAX_PER_PERIOD : 1;
  const wait = patient ? quietUntil - performance.now() : 0;
  if (wait > 0) {
    // In use: try again once it has been quiet for a while.
    working = false;
    rest(wait + 16);
    return;
  }
  try {
    prune();
    loadAhead();
    // What would move what is rendered goes first and at once: one shift, not one per slot (a spec reading the two
    // panes one after the other, as foundry-e9t does, would otherwise straddle one of them).
    const shifting = takeRendered();
    if (shifting.length) {
      await mount(shifting);
      mounted += shifting.length;
    }
    while (mounted < most && (mounted === 0 || (deadline.timeRemaining() > 1 && !inputPending() && (!patient || performance.now() >= quietUntil)))) {
      const s = nextReady();
      if (!s) break;
      await mount([s]);
      mounted++;
    }
  } finally {
    working = false;
  }
  prune();
  // Nothing left: the sink is complete (this runs a period after the last commit, whose effects queued nothing more).
  if (!queue.length && !mounted && !holds) {
    setStatus("complete");
    return;
  }
  // Something mounted: rest at least as long as it took, so the page's own work (and a person's) gets at least half
  // the main thread. Nothing ready: every queued slot waits on a loading module, whose arrival pumps again.
  if (mounted) rest(Math.max(REST_MIN_MS, performance.now() - t0));
  else loadAhead();
}

/** The next period is asked for after this long (and not sooner). */
function rest(ms: number) {
  if (restTimer) return;
  restTimer = setTimeout(() => {
    restTimer = 0;
    pump();
  }, ms) as unknown as number;
}

/**
 * Start mounting the view's slots, after its first paint (the kitchen sink and the Registries gallery call this once
 * they have committed). A page that never draws a frame (a hidden tab) starts after a second anyway.
 */
export function startSink() {
  if (painted) {
    // A view opening later (the Registries gallery, or the sink again): its places have queued; mount them.
    pump();
    return;
  }
  if (starting) return;
  starting = true;
  // The modules the queued slots need start loading now, while the first paint is drawn: their evaluation lands in the
  // first seconds instead of in the middle of whatever the person does next (a keystroke whose edit must reach the
  // preview within 100 ms, U2 AC 3), however long the person keeps the pipeline waiting.
  loadAll();
  const go = () => {
    if (painted) return;
    painted = true;
    mountUrgent();
    if (!queue.length && !holds) setStatus("complete");
    else pump();
  };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => setTimeout(go, 0));
  setTimeout(go, 1000);
}

// ---------------------------------------------------------------------------------------------------------------
// places in view
// ---------------------------------------------------------------------------------------------------------------

let io: IntersectionObserver | null = null;
const observed = new Map<Element, Slot>();

function observe(el: Element, s: Slot) {
  if (typeof IntersectionObserver === "undefined") return;
  io ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const hit = observed.get(e.target);
      if (hit) promote(hit);
    }
  });
  observed.set(el, s);
  io.observe(el);
}

function unobserve(el: Element) {
  observed.delete(el);
  io?.unobserve(el);
}

// ---------------------------------------------------------------------------------------------------------------
// components
// ---------------------------------------------------------------------------------------------------------------

/** A slot's state in this place: whether it has mounted, and the ref its place (until then) carries. */
export function useSlot<T extends Element>(s: Slot): { shown: boolean; place: RefObject<T | null> } {
  const shown = useSyncExternalStore(s.subscribe, s.get, s.get);
  const place = useRef<T | null>(null);
  useEffect(() => {
    if (shown) return;
    const el = place.current;
    if (el) s.places.add(el);
    enqueue(s);
    if (el) observe(el, s);
    return () => {
      if (!el) return;
      unobserve(el);
      s.places.delete(el);
    };
  }, [shown, s]);
  return { shown, place };
}

/** One specimen that fails says so in its place instead of taking the sink down (React still logs the error). */
class Contained extends Component<{ name: string; children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  render() {
    if (this.state.error) return <p className="fks-hint">{this.props.name} did not render: {this.state.error}</p>;
    return this.props.children;
  }
}

/** A mounted slot's specimen, in its own error boundary. */
export function SlotBody({ slot: s }: { slot: Slot }) {
  const m = s.module;
  if (m.error) return <p className="fks-hint">{s.name} did not load: {m.error}</p>;
  const Body = (m.mod as Record<string, unknown> | null)?.[s.name] as ComponentType | undefined;
  if (!Body) return <p className="fks-hint">{s.name} is missing from {m.name}</p>;
  return (
    <Contained name={s.name}>
      <Body />
    </Contained>
  );
}

/**
 * A slot with its own frame: `place` until it mounts (it must put the ref on one element, the one watched for view),
 * then `children` around the specimen. The registry groups use it for their items, figure and all.
 */
export function Deferred<T extends Element>({ slot: s, place, children }: { slot: Slot; place: (ref: RefObject<T | null>) => ReactNode; children: (body: ReactNode) => ReactNode }) {
  const { shown, place: ref } = useSlot<T>(s);
  return <>{shown ? children(<SlotBody slot={s} />) : place(ref)}</>;
}

/** A specimen from `module` as a component of its own: an empty block in its place until its slot mounts. */
export function later<M>(module: SpecimenModule<M>, name: keyof M & string): ComponentType {
  const s = slotOf(module, name);
  function Later() {
    const { shown, place } = useSlot<HTMLDivElement>(s);
    if (!shown) return <div ref={place} className="h-8" aria-hidden="true" data-sink-place="" />;
    return <SlotBody slot={s} />;
  }
  Later.displayName = `Later(${name})`;
  return Later;
}
