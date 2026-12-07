// `foundry check --url` (E8, foundry-y0i; PRD I-10): a page audit against a bundle.
//
// Method (report line 1 states what this can and cannot prove):
//   1. Load the page in headless Chromium (Playwright), wait for it to settle (a page that mounts part of itself after
//      its first paint marks it `data-sink`; the audit waits for "complete", foundry-6as), switch off transitions
//      and animations so every value read is an end state, never a frame of a fade, and render every part that skips
//      rendering off screen, so the read does not depend on how far the page was scrolled.
//   2. Off-token values. For every visible element in scope (the root and its descendants, minus 1×1 hidden
//      inputs), read the computed colour, background colour, border colours and widths (sides with a visible
//      style), outline colour (when an outline shows), corner radii, and the font family of elements that hold
//      text. A value passes when it resolves to the bundle file's tokens: a colour equal (±1.5/255 per channel,
//      any alpha: a token at an opacity is the token) to a role or custom colour of either mode, or to a colour
//      the interaction tables derive from them (darken(x), x at n%); a radius of 0, "full", the radius token,
//      its ladder or a component setting; a border width of 0, a bw-* token or a width the tables name; a font
//      whose first family is a font token's first family. Token values come from the bundle file, not from the
//      page's variables, so a page whose variables drifted from the file is caught. Transparent is not a value.
//   3. Usage: the share of the bundle's observable tokens (colour roles and custom colours, the radius, the
//      three border widths, the three fonts) whose value was seen in scope.
//   4. --states: every visible, enabled, unselected, valid button, input, list item and chip in scope (families from
//      the studio's data-family or the export's family-* classes) is put into :hover, then :focus-visible, with
//      Chrome's DevTools protocol (CSS.forcePseudoState), and each property the state's table cells set is
//      compared with the cell's value resolved in the element's context. Mismatches are listed per family.
//
// Exit: 1 when an off-token value is found (or more than --max-offtoken), usage is below --min-usage, or a
// state mismatches; 0 otherwise. Layout is never read, so layout-only changes never move the exit code.
import { chromium, type Browser, type CDPSession, type Page } from "playwright";
import * as engine from "@foundry/engine";
import type { Bundle, Family, ModeName, State } from "@foundry/engine";

export const FIRST_LINE =
  "This audit proves token discipline and driven state colors. It does not prove layout or feel; run the walk in a browser.";

/** Families --states drives (E8 AC 3: buttons, inputs, list items and chips). */
export const DRIVEN_FAMILIES: readonly Family[] = [
  "button-primary", "button-secondary", "button-ghost", "button-destructive", "input", "list-item", "chip-filter",
];
const DRIVEN_STATES: readonly Exclude<State, "default">[] = ["hover", "focus"];

export interface AuditOptions {
  url: string;
  bundle: Bundle;
  scope?: string;
  states: boolean;
  minUsage?: number;
  maxOffToken?: number;
  json: boolean;
}

export interface OffToken {
  selector: string;
  property: string;
  value: string;
}

export interface StateMismatch {
  family: string;
  state: string;
  property: string;
  expected: string;
  actual: string;
  selector?: string;
}

export interface AuditReport {
  scope: string;
  offToken: OffToken[];
  usage: number;
  states: StateMismatch[];
}

// ---------------------------------------------------------------------------------------------------------------
// colours
// ---------------------------------------------------------------------------------------------------------------

type RGBA = [number, number, number, number];

const srgbLinearToGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** A computed CSS colour → sRGB 0–1 + alpha; null when it is not one. */
export function rgba(value: string): RGBA | null {
  const s = value.trim().toLowerCase();
  const fn = /^color\((srgb|srgb-linear)\s+([^/)]+?)(?:\s*\/\s*([^)]+))?\)$/.exec(s);
  if (fn) {
    const parts = fn[2]!.trim().split(/\s+/).map((x) => (x === "none" ? 0 : x.endsWith("%") ? Number(x.slice(0, -1)) / 100 : Number(x)));
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
    const a = fn[3] === undefined ? 1 : fn[3].trim().endsWith("%") ? Number(fn[3].trim().slice(0, -1)) / 100 : Number(fn[3]);
    const rgb = fn[1] === "srgb-linear" ? parts.map(srgbLinearToGamma) : parts;
    return [...rgb.map((v) => Math.min(1, Math.max(0, v))), Number.isFinite(a) ? a : 1] as RGBA;
  }
  const c = engine.parseColor(s);
  if (!c) return null;
  return [...engine.toSrgb(c), c.alpha] as RGBA;
}

const TOL = 1.5 / 255;
const sameRgb = (a: RGBA, b: RGBA, tol = TOL) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;

// ---------------------------------------------------------------------------------------------------------------
// the bundle's accepted values
// ---------------------------------------------------------------------------------------------------------------

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const firstFamily = (stack: string) => str(stack).split(",")[0]!.trim().replace(/^["']|["']$/g, "").toLowerCase();

interface Accepted {
  /** Colour token key → value (a literal the page evaluates); `mode` is null for custom tokens. */
  colorTokens: { key: string; expr: string; mode: ModeName | null }[];
  /** Table-derived colours (darken / alpha of a token), as literal expressions. */
  derivedColors: string[];
  /** radius key → length expressions (the token, its ladder, component settings). */
  radii: { key: string; expr: string }[];
  widths: { key: string; expr: string }[];
  fonts: { key: string; family: string }[];
}

const COLOR_PROPS = new Set(["color", "background-color", "border-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "outline-color", "text-decoration-color"]);
const WIDTH_PROPS = new Set(["border-width", "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-bottom-width"]);

/** Radius multiples the exports use: design/tailwind.css's ladder and the catalog's (xs … 4xl). */
const RADIUS_FACTORS = [0.4, 0.6, 0.8, 1, 1.4, 1.8, 2.2, 2.6];

function accepted(b: Bundle): Accepted {
  const colorTokens: { key: string; expr: string; mode: ModeName | null }[] = [];
  const modes: ModeName[] = ["light", "dark"];
  for (const mode of modes) {
    const roles = b.modes?.[mode]?.roles ?? {};
    for (const [k, v] of Object.entries(roles)) if (engine.parseColor(v)) colorTokens.push({ key: k, expr: v, mode });
  }
  for (const [k, v] of Object.entries(b.custom ?? {})) if (engine.parseColor(v)) colorTokens.push({ key: k, expr: v, mode: null });

  // Every colour value the tables can produce for this bundle's variants, resolved with the file's values.
  const derived = new Set<string>();
  const walk = (v: engine.Value | undefined) => v !== undefined && typeof v === "object" && ("darken" in v || "alpha" in v);
  for (const mode of modes)
    for (const family of engine.FAMILIES)
      for (const state of engine.STATES) {
        const { style } = engine.styleFor(b.variants, family, state);
        for (const [prop, v] of Object.entries(style)) if ((COLOR_PROPS.has(prop) || prop === "mark-color") && walk(v)) derived.add(engine.resolveValue(b, mode, v));
      }

  const t = b.tokens ?? {};
  const radii: { key: string; expr: string }[] = [];
  if (str(t.radius).trim()) for (const f of RADIUS_FACTORS) radii.push({ key: "radius", expr: f === 1 ? t.radius! : `calc(${t.radius} * ${f})` });
  if (str(t.radius).trim() && str(t["bw-default"]).trim()) radii.push({ key: "radius", expr: `max(0px, calc(${t.radius} - ${t["bw-default"]}))` });
  if (str(t.radius).trim()) radii.push({ key: "radius", expr: `min(${t.radius}, 4px)` });
  const comps = b.components as { radio?: { radius?: string }; avatar?: { radius?: string } } | undefined;
  for (const [k, c] of [["radio", comps?.radio], ["avatar", comps?.avatar]] as const) if (c?.radius) radii.push({ key: `components.${k}.radius`, expr: c.radius });

  const widths: { key: string; expr: string }[] = [];
  for (const k of ["bw-thin", "bw-default", "bw-heavy"]) if (str(t[k]).trim()) widths.push({ key: k, expr: t[k]! });
  // Literal widths the interaction tables name (chip 2px, selected nav 3px, accent-top 4px).
  for (const family of engine.FAMILIES)
    for (const state of engine.STATES) {
      const { style } = engine.styleFor(b.variants, family, state);
      for (const [prop, v] of Object.entries(style)) if (/border(-\w+)?-width$/.test(prop) && typeof v === "string") widths.push({ key: `table ${prop}`, expr: v });
    }
  const quote = (b.components as { blockquote?: { ruleWidth?: string } } | undefined)?.blockquote?.ruleWidth;
  if (quote && !/^bw-/.test(quote)) widths.push({ key: "components.blockquote.ruleWidth", expr: quote });

  const fonts: { key: string; family: string }[] = [];
  for (const k of ["font-heading", "font-body", "font-mono"]) if (str(t[k]).trim()) fonts.push({ key: k, family: firstFamily(t[k]!) });
  return { colorTokens, derivedColors: [...derived], radii, widths, fonts };
}

// ---------------------------------------------------------------------------------------------------------------
// the page side
// ---------------------------------------------------------------------------------------------------------------

interface Observation {
  selector: string;
  property: string;
  value: string;
}

/** In the page: computed values of every visible element in scope. */
function collect(scope: string): { observations: Observation[]; elements: number; scopes: number } {
  const roots = Array.from(document.querySelectorAll(scope));
  const seen = new Set<Element>();
  const els: Element[] = [];
  for (const r of roots) {
    if (seen.has(r)) continue;
    for (const el of [r, ...Array.from(r.querySelectorAll("*"))]) {
      if (seen.has(el)) continue;
      seen.add(el);
      els.push(el);
    }
  }
  const esc = (s: string) => (window.CSS && CSS.escape ? CSS.escape(s) : s);
  const cssPath = (el: Element): string => {
    const parts: string[] = [];
    let cur: Element | null = el;
    for (let depth = 0; cur && depth < 5; depth++) {
      if (cur.id) {
        parts.unshift(`#${esc(cur.id)}`);
        break;
      }
      const testid = cur.getAttribute("data-testid");
      if (testid) {
        parts.unshift(`[data-testid="${testid}"]`);
        break;
      }
      let part = cur.tagName.toLowerCase();
      const cls = Array.from(cur.classList).filter((c) => /^[a-zA-Z][\w-]*$/.test(c)).slice(0, 2);
      if (cls.length) part += cls.map((c) => `.${c}`).join("");
      const parent: Element | null = cur.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter((c) => c.tagName === cur!.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(cur) + 1})`;
      }
      parts.unshift(part);
      if (roots.includes(cur)) break;
      cur = parent;
    }
    return parts.join(" > ");
  };
  const obs: Observation[] = [];
  const SIDES = ["top", "right", "bottom", "left"] as const;
  const CORNERS = ["top-left", "top-right", "bottom-right", "bottom-left"] as const;
  let count = 0;
  for (const el of els) {
    if (/^(script|style|template|link|meta|title|head|noscript)$/i.test(el.tagName)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") continue;
    const rect = el.getBoundingClientRect();
    if (el.getClientRects().length === 0) continue;
    if (rect.width <= 1 && rect.height <= 1) continue; // 1×1 hidden form inputs (Base UI's native inputs)
    count++;
    const sel = cssPath(el);
    const push = (property: string, value: string) => obs.push({ selector: sel, property, value });
    push("color", cs.color);
    push("background-color", cs.backgroundColor);
    for (const s of SIDES) {
      const style = cs.getPropertyValue(`border-${s}-style`);
      const w = parseFloat(cs.getPropertyValue(`border-${s}-width`));
      if (style === "none" || style === "hidden" || !(w > 0)) continue;
      push(`border-${s}-width`, cs.getPropertyValue(`border-${s}-width`));
      push(`border-${s}-color`, cs.getPropertyValue(`border-${s}-color`));
    }
    if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) push("outline-color", cs.outlineColor);
    for (const c of CORNERS) push(`border-${c}-radius`, cs.getPropertyValue(`border-${c}-radius`));
    const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? "").trim() !== "");
    if (hasText || /^(input|textarea|select|button)$/i.test(el.tagName)) push("font-family", cs.fontFamily);
  }
  return { observations: obs, elements: count, scopes: roots.length };
}

/** In the page: computed value of each expression for a property, on a probe under `under` (or body). */
function evaluate(items: { prop: string; expr: string }[]): string[] {
  const host = document.body;
  const probe = document.createElement("div");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  host.appendChild(probe);
  const outv: string[] = [];
  for (const { prop, expr } of items) {
    probe.removeAttribute("style");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    if (/border-(\w+-)?width/.test(prop)) probe.style.borderStyle = "solid";
    probe.style.setProperty(prop, expr);
    outv.push(getComputedStyle(probe).getPropertyValue(prop));
  }
  probe.remove();
  return outv;
}

const px = (v: string) => {
  const m = /^(-?[\d.]+(?:e[+-]?\d+)?)px/.exec(v.trim());
  return m ? Number(m[1]) : NaN;
};

/** How long a page that carries `data-sink` may take to mount the rest of its kitchen sink. */
export const SINK_TIMEOUT_MS = 120_000;

/**
 * A page that mounts part of itself after its first paint (the studio's kitchen sink, foundry-6as) marks the elements
 * that do with `data-sink`: "loading" until everything is in, then "complete". The audit waits for every one to be
 * complete, so it reads the whole page, not what happened to be mounted when it looked; a page without the attribute
 * is read as it settles. One that never completes is an error, not a partial audit.
 */
async function waitForSink(page: Page) {
  const marked = await page.locator("[data-sink]").count().catch(() => 0);
  if (!marked) return;
  try {
    await page.waitForFunction(
      () => Array.from(document.querySelectorAll("[data-sink]")).every((el) => el.getAttribute("data-sink") === "complete"),
      null,
      { timeout: SINK_TIMEOUT_MS, polling: 250 },
    );
  } catch {
    const states = await page
      .evaluate(() => Array.from(document.querySelectorAll("[data-sink]")).map((el) => `${el.getAttribute("data-testid") ?? el.tagName.toLowerCase()}: ${el.getAttribute("data-sink")}`))
      .catch(() => [] as string[]);
    throw new Error(
      `the page did not finish mounting within ${SINK_TIMEOUT_MS / 1000} s (data-sink stayed "loading": ${states.join(", ") || "?"}), so an audit now would read only part of it. Is the dev server still transforming modules? Try again once it is warm.`,
    );
  }
}

/** How long a page may take to render anything in the scope before the audit gives up on it. */
export const RENDER_TIMEOUT_MS = 30_000;

/**
 * The scope exists and something has rendered in it (foundry-i9n): an element below it that holds text, other elements
 * or a picture. A client-rendered page's shell (`body` > an empty `#root`) is not rendered yet; reading it would report
 * almost no token usage and the shell's own colours. A page that renders nothing in scope is an error, not an audit.
 */
export async function waitForRender(page: Page, scope: string, timeoutMs = RENDER_TIMEOUT_MS) {
  try {
    await page.waitForFunction(
      (s) => {
        const SKIP = new Set(["SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT", "TEMPLATE"]);
        const PICTURE = new Set(["IMG", "SVG", "CANVAS", "VIDEO", "INPUT", "SELECT", "TEXTAREA", "IFRAME", "PICTURE"]);
        return Array.from(document.querySelectorAll(s)).some((root) =>
          Array.from(root.querySelectorAll("*")).some(
            (d) => !SKIP.has(d.tagName.toUpperCase()) && (PICTURE.has(d.tagName.toUpperCase()) || (d.textContent ?? "").trim() !== "" || Array.from(d.children).some((c) => !SKIP.has(c.tagName.toUpperCase()))),
          ),
        );
      },
      scope,
      { timeout: timeoutMs, polling: 100 },
    );
  } catch {
    throw new Error(`nothing rendered in ${scope} within ${timeoutMs / 1000} s (the page is still an empty shell), so an audit now would read the shell, not the page. Is the page's script failing, or the server still starting?`);
  }
}

async function settle(page: Page, scope: string) {
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
  await waitForRender(page, scope);
  await waitForSink(page);
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
  await page.evaluate(() => document.fonts?.ready).catch(() => undefined);
  // Values stop changing (a bundle file the page fetches, fonts, a first render): up to 5 s.
  let prev = "";
  for (let i = 0; i < 25; i++) {
    const cur = await page.evaluate((s) => {
      const els = Array.from(document.querySelectorAll(s)).slice(0, 4);
      return els.map((e) => {
        const cs = getComputedStyle(e);
        return `${e.querySelectorAll("*").length}|${cs.color}|${cs.backgroundColor}|${cs.getPropertyValue("--background")}`;
      }).join(";");
    }, scope);
    if (cur === prev && i > 1) break;
    prev = cur;
    await page.waitForTimeout(200);
  }
}

const NO_MOTION = "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: auto; }";
/**
 * Every part of the page renders for the read. A part that skips rendering off screen (`content-visibility: auto`, the
 * studio's sink and Registries gallery) lays out only what script asks about, and some things are drawn only once they
 * are laid out (a Leaflet map's tiles, markers and attribution, foundry-6as): without this the audit would read the page
 * as far as it had been scrolled.
 */
const ALL_RENDERED = "* { content-visibility: visible !important; }";

// ---------------------------------------------------------------------------------------------------------------
// states
// ---------------------------------------------------------------------------------------------------------------

/** Longhands the audit compares for a table property. */
function longhands(prop: string): string[] {
  const sides = ["top", "right", "bottom", "left"];
  if (prop === "border-width") return sides.map((s) => `border-${s}-width`);
  if (prop === "border-color") return sides.map((s) => `border-${s}-color`);
  if (prop === "border-style") return sides.map((s) => `border-${s}-style`);
  if (prop === "mark-color" || prop === "cursor" || prop === "transition-property") return [];
  return [prop];
}

/**
 * What a family looks like in a state under the bundle's variants: the whole table style for that state (the
 * defaults and the state's cells, in cascade order, as CSS declarations) and the properties the state's own
 * cells set, which are the ones compared. Resolving the whole style matters: a cell's value can compute
 * differently next to the others (RawBlock's ghost button grows its border on focus, but its border style is
 * `none`, so the tables themselves compute to a 0px border there).
 */
function stateExpectations(b: Bundle, family: Family, state: Exclude<State, "default">): { style: { prop: string; expr: string }[]; compare: string[] } {
  const { style, trace } = engine.styleFor(b.variants, family, state);
  const own = trace.filter((t) => t.state === state);
  if (!own.length) return { style: [], compare: [] };
  const props = new Set<string>();
  for (const t of own) {
    const rows = (engine.INTERACTION_TABLES[t.variant] as Record<string, readonly engine.Row[]>)[t.value] ?? [];
    const row = rows.find((r) => r.label === t.row && r.families.includes(family));
    let st: State | undefined = state;
    const visited = new Set<State>();
    while (row && st && !visited.has(st)) {
      visited.add(st);
      const cell: engine.Cell | undefined = row.states[st];
      if (!cell) break;
      for (const p of Object.keys(cell.set)) props.add(p);
      st = cell.sameAs;
    }
  }
  const compare = [...props].filter((p) => style[p] !== undefined).flatMap(longhands);
  const full = Object.entries(style)
    .filter(([p]) => p !== "mark-color")
    .map(([prop, v]) => ({ prop, expr: engine.cssValue(v) }));
  return { style: full, compare: [...new Set(compare)] };
}

interface Candidate {
  index: number;
  family: Family;
  focusOnly: boolean;
  selector: string;
}

async function driveStates(page: Page, cdp: CDPSession, b: Bundle, scope: string): Promise<{ mismatches: StateMismatch[]; driven: number; compared: number }> {
  const candidates: Candidate[] = await page.evaluate(
    ({ scope, driven }) => {
      const w = window as unknown as { __foundryAudit?: Element[] };
      const roots = Array.from(document.querySelectorAll(scope));
      const all = new Set<Element>();
      for (const r of roots) for (const el of [r, ...Array.from(r.querySelectorAll("*"))]) all.add(el);
      const list: Element[] = [];
      const outc: { index: number; family: string; focusOnly: boolean; selector: string }[] = [];
      const familiesOf = (el: Element) => {
        const fams: { family: string; focusOnly: boolean }[] = [];
        for (const tok of (el.getAttribute("data-family") ?? "").split(/\s+/).filter(Boolean))
          fams.push(tok.endsWith("@focus") ? { family: tok.slice(0, -6), focusOnly: true } : { family: tok, focusOnly: false });
        for (const c of Array.from(el.classList)) {
          if (c.startsWith("family-focus-")) fams.push({ family: c.slice(13), focusOnly: true });
          else if (c.startsWith("family-")) fams.push({ family: c.slice(7), focusOnly: false });
        }
        return fams;
      };
      for (const el of all) {
        const fams = familiesOf(el).filter((f) => driven.includes(f.family));
        if (!fams.length) continue;
        if (el.hasAttribute("data-force-state") || el.closest("[data-force-state]")) continue;
        const he = el as HTMLElement & { disabled?: boolean };
        if (he.disabled || el.matches(":disabled") || el.getAttribute("aria-disabled") === "true") continue;
        if (el.matches('[aria-pressed="true"], [aria-selected="true"], [aria-checked="true"], [aria-current]:not([aria-current="false"])')) continue;
        // An invalid control's look (the destructive border it keeps on hover and focus) is not a table state, as
        // selected and pressed are not (foundry-885).
        if (el.matches('[aria-invalid="true"]')) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || el.getClientRects().length === 0) continue;
        const r = el.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) continue;
        const idx = list.push(el) - 1;
        const id = el.id ? `#${el.id}` : el.getAttribute("data-testid") ? `[data-testid="${el.getAttribute("data-testid")}"]` : `${el.tagName.toLowerCase()}.${fams[0]!.family}`;
        for (const f of fams) outc.push({ index: idx, family: f.family, focusOnly: f.focusOnly, selector: id });
      }
      w.__foundryAudit = list;
      return outc;
    },
    { scope, driven: DRIVEN_FAMILIES as unknown as string[] },
  ) as Candidate[];

  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  await cdp.send("DOM.getDocument", { depth: 0 });
  const nodeIds = new Map<number, number>();
  const nodeOf = async (index: number) => {
    const hit = nodeIds.get(index);
    if (hit !== undefined) return hit;
    const r = await cdp.send("Runtime.evaluate", { expression: `window.__foundryAudit[${index}]` });
    const objectId = r.result.objectId;
    if (!objectId) throw new Error("audit: lost an element");
    const { nodeId } = await cdp.send("DOM.requestNode", { objectId });
    nodeIds.set(index, nodeId);
    return nodeId;
  };

  const mismatches: StateMismatch[] = [];
  const driven = new Set<number>();
  let compared = 0;
  for (const c of candidates) {
    for (const state of DRIVEN_STATES) {
      if (c.focusOnly && state !== "focus") continue;
      const exp = stateExpectations(b, c.family, state);
      if (!exp.compare.length) continue;
      const nodeId = await nodeOf(c.index);
      const forced = state === "hover" ? ["hover"] : ["focus", "focus-visible"];
      await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: forced });
      const got = await page.evaluate(
        ({ index, style, compare }) => {
          const el = (window as unknown as { __foundryAudit: Element[] }).__foundryAudit[index]!;
          const cs = getComputedStyle(el);
          const host = el.parentElement ?? el;
          const probe = document.createElement("span");
          // The tables' declarations for the state, in cascade order, on top of the element's own border and
          // outline styles (which decide whether a width shows at all when the tables leave them alone).
          probe.style.setProperty("display", "block");
          for (const s of ["top", "right", "bottom", "left"]) probe.style.setProperty(`border-${s}-style`, cs.getPropertyValue(`border-${s}-style`));
          probe.style.setProperty("outline-style", cs.getPropertyValue("outline-style"));
          for (const { prop, expr } of style) probe.style.setProperty(prop, expr);
          probe.style.setProperty("position", "absolute");
          probe.style.setProperty("visibility", "hidden");
          host.appendChild(probe);
          const pcs = getComputedStyle(probe);
          const res = compare.map((prop) => ({ prop, expected: pcs.getPropertyValue(prop), actual: cs.getPropertyValue(prop) }));
          probe.remove();
          return res;
        },
        { index: c.index, style: exp.style, compare: exp.compare },
      );
      await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
      driven.add(c.index);
      compared += got.length;
      for (const g of got) {
        if (valuesMatch(g.prop, g.expected, g.actual)) continue;
        mismatches.push({ family: c.family, state, property: g.prop, expected: g.expected.trim(), actual: g.actual.trim(), selector: c.selector });
      }
    }
  }
  return { mismatches, driven: driven.size, compared };
}

function valuesMatch(prop: string, expected: string, actual: string): boolean {
  const e = expected.trim();
  const a = actual.trim();
  if (e === a) return true;
  if (/color$/.test(prop)) {
    const x = rgba(e);
    const y = rgba(a);
    if (x && y) return sameRgb(x, y, 2 / 255) && Math.abs(x[3] - y[3]) <= 0.02;
  }
  const pe = px(e);
  const pa = px(a);
  if (Number.isFinite(pe) && Number.isFinite(pa)) return Math.abs(pe - pa) <= 0.5;
  const ne = Number(e);
  const na = Number(a);
  if (e !== "" && a !== "" && Number.isFinite(ne) && Number.isFinite(na)) return Math.abs(ne - na) <= 0.01;
  return e.replace(/\s+/g, " ") === a.replace(/\s+/g, " ");
}

// ---------------------------------------------------------------------------------------------------------------
// the audit
// ---------------------------------------------------------------------------------------------------------------

export async function audit(opts: Omit<AuditOptions, "json" | "minUsage" | "maxOffToken">): Promise<AuditReport & { elements: number; driven: number; compared: number }> {
  let browser: Browser | undefined;
  try {
    browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const res = await page.goto(opts.url, { waitUntil: "load", timeout: 60_000 });
    if (res && !res.ok()) throw new Error(`${opts.url} answered ${res.status()}`);
    let scope = opts.scope;
    if (!scope) {
      await settle(page, "body");
      scope = (await page.locator("[data-foundry-theme]").count()) > 0 ? "[data-foundry-theme]" : "body";
    }
    await settle(page, scope);
    await page.addStyleTag({ content: NO_MOTION });
    // Everything renders for the read of values, then skips again: --states re-styles the page per element and state.
    const allRendered = await page.addStyleTag({ content: ALL_RENDERED });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

    const { observations, elements, scopes } = await page.evaluate(collect, scope);
    if (!scopes) throw new Error(`no element matches the scope ${scope} on ${opts.url}`);
    await allRendered.evaluate((el) => (el as Element).remove());

    // Accepted values, evaluated by the page's own CSS engine from the file's literals.
    const acc = accepted(opts.bundle);
    const colorExprs = [...acc.colorTokens.map((c) => c.expr), ...acc.derivedColors];
    const lengthItems = [...acc.radii.map((r) => ({ prop: "width", expr: r.expr })), ...acc.widths.map((w) => ({ prop: "border-top-width", expr: w.expr }))];
    const evaluated = await page.evaluate(evaluate, [...colorExprs.map((expr) => ({ prop: "color", expr })), ...lengthItems]);
    const colorVals = evaluated.slice(0, colorExprs.length).map((v) => rgba(v));
    const hex8 = (c: RGBA) => `#${c.slice(0, 3).map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
    const tokenColors = acc.colorTokens.map((c, i) => ({ ...c, rgba: colorVals[i], group: colorVals[i] ? `color:${hex8(colorVals[i]!)}` : `color:?${c.key}` }));
    const derivedColors = colorVals.slice(acc.colorTokens.length).filter((x): x is RGBA => !!x);
    const lengthVals = evaluated.slice(colorExprs.length).map(px);
    const radiusVals = acc.radii.map((r, i) => ({ key: r.key, px: lengthVals[i]! }));
    const widthVals = acc.widths.map((w, i) => ({ key: w.key, px: lengthVals[acc.radii.length + i]! }));
    const radiusToken = radiusVals.find((r) => r.key === "radius" && acc.radii[radiusVals.indexOf(r)]!.expr === opts.bundle.tokens?.radius);

    const used = new Set<string>();
    const findings: OffToken[] = [];
    const unresolved = (o: Observation) => findings.push({ selector: o.selector, property: o.property, value: o.value });
    for (const o of observations) {
      if (COLOR_PROPS.has(o.property)) {
        const c = rgba(o.value);
        if (!c) {
          unresolved(o);
          continue;
        }
        if (c[3] <= 0.001) continue; // transparent: no value
        const hits = tokenColors.filter((t) => t.rgba && sameRgb(t.rgba, c));
        if (hits.length) {
          for (const h of hits) used.add(h.group);
          continue;
        }
        if (derivedColors.some((d) => sameRgb(d, c))) continue;
        unresolved(o);
      } else if (/radius$/.test(o.property)) {
        const v = o.value.trim();
        if (/%$/.test(v.split(/\s+/)[0]!)) continue; // a percentage is a shape (a circle), not a length token
        const n = px(v);
        if (!Number.isFinite(n)) {
          unresolved(o);
          continue;
        }
        if (n >= 999) continue; // "full" (rounded-full is an infinite length)
        const hits = radiusVals.filter((r) => Number.isFinite(r.px) && Math.abs(r.px - n) <= 0.5);
        if (n === 0 || hits.length) {
          if (radiusToken && Math.abs(radiusToken.px - n) <= 0.5) used.add(`radius:${radiusToken.px}`);
          continue;
        }
        unresolved(o);
      } else if (WIDTH_PROPS.has(o.property)) {
        const n = px(o.value);
        const hits = widthVals.filter((w) => Number.isFinite(w.px) && Math.abs(w.px - n) <= 0.5);
        if (n === 0 || hits.length) {
          for (const h of hits) if (/^bw-/.test(h.key)) used.add(`width:${h.px}`);
          continue;
        }
        unresolved(o);
      } else if (o.property === "font-family") {
        const fam = firstFamily(o.value);
        const hits = acc.fonts.filter((f) => f.family === fam);
        if (hits.length) {
          if (hits.length) used.add(`font:${fam}`);
          continue;
        }
        unresolved(o);
      }
    }

    // Usage: the bundle's distinct observable token values (colours of the designed modes and custom colours,
    // the radius, the bw-* widths, the font families) seen in scope. Distinct values, not keys: roles that alias
    // one value (foreground = card-foreground = …) are one token on the page, and a page cannot say which it used.
    const darkDesigned = !opts.bundle.modes?.dark?.unset;
    const denominator = new Set<string>([
      ...tokenColors.filter((t) => t.mode !== "dark" || darkDesigned).map((t) => t.group),
      ...(radiusToken && Number.isFinite(radiusToken.px) ? [`radius:${radiusToken.px}`] : []),
      ...widthVals.filter((w) => /^bw-/.test(w.key) && Number.isFinite(w.px)).map((w) => `width:${w.px}`),
      ...acc.fonts.map((f) => `font:${f.family}`),
    ]);
    const inUse = [...used].filter((k) => denominator.has(k)).length;
    const usage = denominator.size ? Math.round((inUse / denominator.size) * 1000) / 1000 : 0;

    let states: StateMismatch[] = [];
    let driven = 0;
    let compared = 0;
    if (opts.states) {
      const cdp = await ctx.newCDPSession(page);
      ({ mismatches: states, driven, compared } = await driveStates(page, cdp, opts.bundle, scope));
    }
    return { scope, offToken: collapse(findings), usage, states, elements, driven, compared };
  } finally {
    await browser?.close();
  }
}

/** One finding per element and property group: four equal sides or corners read as one value. */
function collapse(findings: OffToken[]): OffToken[] {
  const groups: [RegExp, string][] = [
    [/^border-(top|right|bottom|left)-color$/, "border-color"],
    [/^border-(top|right|bottom|left)-width$/, "border-width"],
    [/^border-(top-left|top-right|bottom-right|bottom-left)-radius$/, "border-radius"],
  ];
  const out: OffToken[] = [];
  const bySel = new Map<string, OffToken[]>();
  for (const f of findings) {
    const list = bySel.get(f.selector) ?? [];
    list.push(f);
    bySel.set(f.selector, list);
  }
  for (const [selector, list] of bySel) {
    const rest = [...list];
    for (const [re, name] of groups) {
      const members = rest.filter((f) => re.test(f.property));
      if (!members.length) continue;
      const values = new Set(members.map((m) => m.value));
      if (members.length === 4 && values.size === 1) {
        out.push({ selector, property: name, value: members[0]!.value });
        for (const m of members) rest.splice(rest.indexOf(m), 1);
      }
    }
    out.push(...rest);
  }
  // identical findings (the same element read twice through nested scopes) once
  const key = (f: OffToken) => `${f.selector}\u0000${f.property}\u0000${f.value}`;
  return [...new Map(out.map((f) => [key(f), f])).values()];
}

export async function runAudit(opts: AuditOptions): Promise<number> {
  let report: AuditReport & { elements: number; driven: number; compared: number };
  try {
    try {
      report = await audit(opts);
    } catch (first) {
      // The page went away under the audit (a dev server's hot reload replaced the document, so the elements it
      // was driving no longer exist): an interruption, not a finding. Run once more from the start.
      if (!/Could not find node|Execution context was destroyed|Target closed|detached|lost an element/i.test((first as Error).message)) throw first;
      report = await audit(opts);
    }
  } catch (e) {
    const msg = `foundry check --url: ${(e as Error).message}`;
    if (opts.json) process.stderr.write(`${msg}\n`);
    else process.stdout.write(`${FIRST_LINE}\n\n${msg}\n`);
    return 2;
  }
  const maxOff = opts.maxOffToken ?? 0;
  const offFail = report.offToken.length > maxOff;
  const usageFail = opts.minUsage !== undefined && report.usage < opts.minUsage;
  const statesFail = opts.states && report.states.length > 0;
  const code = offFail || usageFail || statesFail ? 1 : 0;
  if (opts.json) {
    const { scope, offToken, usage, states } = report;
    process.stdout.write(`${JSON.stringify({ scope, offToken, usage, states }, null, 2)}\n`);
    return code;
  }
  const L: string[] = [FIRST_LINE, ""];
  L.push(`Page: ${opts.url}`, `Bundle: ${opts.bundle.name}`, `Scope: ${report.scope} (${report.elements} visible elements)`, "");
  L.push(`Off-token values: ${report.offToken.length}${opts.maxOffToken !== undefined ? ` (allowed: ${maxOff})` : ""}`);
  for (const f of report.offToken.slice(0, 200)) L.push(`  ${f.selector}  ${f.property}: ${f.value}`);
  if (report.offToken.length > 200) L.push(`  … ${report.offToken.length - 200} more (--json lists every one)`);
  L.push("", `Token usage: ${(report.usage * 100).toFixed(1)}% of the bundle's colour roles, radius, border widths and fonts seen in scope${opts.minUsage !== undefined ? ` (minimum ${(opts.minUsage * 100).toFixed(1)}%)` : ""}`);
  if (opts.states) {
    L.push("", `State mismatches (hover and focus on buttons, inputs, list items, chips): ${report.states.length} (${report.driven} elements driven, ${report.compared} values compared)`);
    const byFamily = new Map<string, StateMismatch[]>();
    for (const s of report.states) byFamily.set(s.family, [...(byFamily.get(s.family) ?? []), s]);
    for (const [fam, list] of byFamily) {
      L.push(`  ${fam}`);
      for (const s of list.slice(0, 50)) L.push(`    ${s.state} ${s.property}: expected ${s.expected}, got ${s.actual}${s.selector ? `  (${s.selector})` : ""}`);
    }
  }
  L.push("", code === 0 ? "PASS" : `FAIL:${offFail ? " off-token values" : ""}${usageFail ? " usage below the minimum" : ""}${statesFail ? " state mismatches" : ""}`);
  process.stdout.write(`${L.join("\n")}\n`);
  return code;
}
