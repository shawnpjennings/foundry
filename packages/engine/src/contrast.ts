// The contrast engine (E5, foundry-mwo): WCAG 2.2 contrast for every role pair a bundle defines, per designed
// mode, plus the component-state pairs the interaction tables paint. Public shape: e2e/helpers/CONTRACT.md
// § Engine (`contrastRatio`, `checkContrast`, `ContrastPair`).
//
// Maths (WCAG 2.2 § relative luminance, contrast ratio): sRGB channels linearised (0.04045 knee), luminance
// 0.2126 R + 0.7152 G + 0.0722 B, ratio (L1 + 0.05) / (L2 + 0.05), unrounded; a pair's `ratio` is that rounded
// to two decimals, and `pass` compares the unrounded ratio with the threshold (WCAG does not round).
// Colours are any literal CSS colour the bundle may hold (hex, rgb/hsl, oklch/oklab, lab/lch, named: ./color.ts).
// Alpha is blended (J4): a translucent background sits on the canvas, a translucent foreground on its
// background; the canvas itself sits on white in light mode and black in dark mode.
//
// Thresholds (E5 AC 4): 4.5 text, 3.0 large text (at least 24px, or 18.66px bold), 3.0 UI boundaries and
// graphical marks (1.4.11). THE ORACLE (PRD § Acceptance criteria, "Contrast oracle") is data here
// (CONTRAST_ORACLE): the numbers the reports must reproduce for RawBlock and VoiceBox.
//
// Pairs:
//   roles   Every defined role pair per mode: Text on Canvas, every `<x>-foreground` on `<x>`, and the schema's
//           own pair hints (ROLES[].on: Muted on Canvas, Link on Canvas, Input Border on Canvas (UI), the
//           status colours on their surfaces, …). A mode marked `unset` is not checked; `skipped` says so.
//   states  The interaction tables (./interaction.ts) per family and state: the text a
//           state shows on the fill it paints (the family's own ink where the tables set no text colour, the
//           canvas where they set no fill), and a checkbox or radio mark on its checked fill (UI, 3.0). A state
//           is listed when it changes the colours of the family's default; `disabled` is exempt (WCAG 1.4.3 sets
//           no minimum for an inactive component). Derived fills (darken, x at n%) are painted colours, so they are
//           reported as the 8-bit hex the browser paints and the ratio is computed from those hex values.
import { oklchToSrgb, srgbToLinear, srgbToOklch, toRgba, type Rgba } from "./color.ts";
import { FAMILIES, STATES, styleFor, type Family, type State, type Value } from "./interaction.ts";
import { ROLES, ROLE_KEYS, completeRoles, type Bundle, type ContrastKind, type ModeName } from "./schema.ts";

export type { Rgba } from "./color.ts";

/** WCAG 2.2 minimums per kind of pair (E5 AC 4). */
export const CONTRAST_THRESHOLDS: Readonly<Record<ContrastKind, number>> = { text: 4.5, large: 3, ui: 3 };

/** WCAG 2.2 "large scale" text: at least 24px, or at least 18.66px when bold (14pt). */
export const LARGE_TEXT = { px: 24, boldPx: 18.66 } as const;

/** The kind of a text pair from its size: `large` at 24px, or 18.66px bold; `text` below. */
export function textKind(px: number, bold = false): Extract<ContrastKind, "text" | "large"> {
  return px >= LARGE_TEXT.px || (bold && px >= LARGE_TEXT.boldPx) ? "large" : "text";
}

export interface ContrastPair {
  mode: ModeName;
  /** Role name of the foreground (or, for a derived state colour, a readable expression: `darken(highlight)`). */
  fg: string;
  /** Role name of the background (`background` when the text sits on the canvas). */
  bg: string;
  /** The bundle's value for a role; the painted 8-bit hex for a derived state colour. */
  fgValue: string;
  bgValue: string;
  /** WCAG 2.2 ratio, rounded to two decimals. */
  ratio: number;
  threshold: number;
  kind: ContrastKind;
  /** ratio ≥ threshold, compared unrounded. */
  pass: boolean;
  group: "roles" | "states";
  /** For a state pair: `<family>:<state>`, e.g. `button-primary:hover`. */
  state?: string;
  /** The colours as painted (alpha blended onto what is behind them), `#rrggbb`. */
  fgHex: string;
  bgHex: string;
}

export interface ContrastReport {
  pairs: ContrastPair[];
  /** Modes left out, with the reason (an `unset` mode, E5 AC 5; a mode the bundle does not have). */
  skipped: { mode: ModeName; reason: string }[];
  /** Pairs that could not be checked because a value is not a literal colour (var(), color-mix(), …). */
  unreadable: { mode: ModeName; fg: string; bg: string; value: string; state?: string }[];
}

// ---------------------------------------------------------------------------------------------------
// The oracle (the product spec § Acceptance criteria, "Contrast oracle"), as data
// ---------------------------------------------------------------------------------------------------

export interface OracleEntry {
  preset: "rawblock" | "voicebox";
  what: string;
  fg: string;
  bg: string;
  ratio: number;
  /** Needs 3.0 instead of 4.5 (a UI boundary). */
  ui?: boolean;
  /** One of the two passing controls. */
  pass?: boolean;
}

/** PRD § Acceptance: the failing pairs with their listed ratios, and the two passing controls. Kept faithful. */
export const CONTRAST_ORACLE: readonly OracleEntry[] = [
  { preset: "rawblock", what: "warning #FFA500 on #FFFFFF", fg: "#FFA500", bg: "#FFFFFF", ratio: 1.97 },
  { preset: "rawblock", what: "error #FF0000 on #FFFFFF", fg: "#FF0000", bg: "#FFFFFF", ratio: 4.0 },
  { preset: "rawblock", what: "white on #FF0000", fg: "#FFFFFF", bg: "#FF0000", ratio: 4.0 },
  { preset: "voicebox", what: "#FAFAFA on #EF4444", fg: "#FAFAFA", bg: "#EF4444", ratio: 3.61 },
  { preset: "voicebox", what: "warning #CA8A04 on #FEFCE8", fg: "#CA8A04", bg: "#FEFCE8", ratio: 2.84 },
  { preset: "voicebox", what: "error #EF4444 on #FEF2F2", fg: "#EF4444", bg: "#FEF2F2", ratio: 3.44 },
  { preset: "voicebox", what: "success #16A34A on #F0FDF4", fg: "#16A34A", bg: "#F0FDF4", ratio: 3.15 },
  { preset: "voicebox", what: "tertiary #A3A3A3 on #FAFAFA", fg: "#A3A3A3", bg: "#FAFAFA", ratio: 2.42 },
  { preset: "voicebox", what: "input border #D4D4D4 on #FAFAFA (needs 3.0)", fg: "#D4D4D4", bg: "#FAFAFA", ratio: 1.42, ui: true },
  { preset: "rawblock", what: "link #0000FF on #FFFFFF", fg: "#0000FF", bg: "#FFFFFF", ratio: 8.59, pass: true },
  { preset: "voicebox", what: "#525252 on #FAFAFA", fg: "#525252", bg: "#FAFAFA", ratio: 7.49, pass: true },
];

// ---------------------------------------------------------------------------------------------------
// Colour maths
// ---------------------------------------------------------------------------------------------------

const WHITE: Rgba = [1, 1, 1, 1];
const BLACK: Rgba = [0, 0, 0, 1];

/** Source-over compositing of `top` on `under` (straight alpha). */
export function over(top: Rgba, under: Rgba): Rgba {
  const a = top[3] + under[3] * (1 - top[3]);
  if (a <= 0) return [0, 0, 0, 0];
  const ch = (i: number) => (top[i]! * top[3] + under[i]! * under[3] * (1 - top[3])) / a;
  return [ch(0), ch(1), ch(2), a];
}

/** WCAG 2.2 relative luminance of an sRGB colour (alpha ignored). */
export function relativeLuminance([r, g, b]: Rgba | [number, number, number]): number {
  const lin = (c: number) => srgbToLinear(Math.min(1, Math.max(0, c)));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2.2 contrast ratio of two opaque colours, unrounded (order does not matter). */
export function ratioOf(a: Rgba | [number, number, number], b: Rgba | [number, number, number]): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** A colour snapped to what an 8-bit display paints. */
const quantize = (c: Rgba): Rgba => [Math.round(c[0] * 255) / 255, Math.round(c[1] * 255) / 255, Math.round(c[2] * 255) / 255, c[3]];

/** `#rrggbb` of an sRGB colour (alpha ignored). */
export function rgbaHex(c: Rgba): string {
  return `#${[c[0], c[1], c[2]].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("")}`;
}

function readColor(value: unknown, what: string): Rgba {
  const c = toRgba(value);
  if (!c) throw new Error(`contrastRatio: ${what} ${JSON.stringify(value)} is not a CSS colour`);
  return c;
}

/**
 * The WCAG 2.2 contrast ratio of a foreground on a background, unrounded (E5 AC 2). Any literal CSS colour;
 * a translucent background is blended onto white, a translucent foreground onto the background.
 */
export function contrastRatio(fg: string, bg: string): number {
  const b = over(readColor(bg, "background"), WHITE);
  const f = over(readColor(fg, "foreground"), b);
  return ratioOf(f, b);
}

// darken(x) = color-mix(in oklch, x, black 12%) (the interaction tables): black's hue is powerless, so OKLCh
// lightness and chroma scale by 0.88 and the hue stays; alpha mixes like any channel (premultiplied).
function darken(c: Rgba): Rgba {
  const [L, C, H] = srgbToOklch(c[0], c[1], c[2]);
  const a = c[3] * 0.88 + 0.12;
  const k = (c[3] * 0.88) / a; // premultiplied: black adds alpha but no lightness or chroma
  const [r, g, b] = oklchToSrgb(L * k, C * k, H);
  return [r, g, b, a].map((v, i) => (i < 3 ? Math.min(1, Math.max(0, v)) : v)) as Rgba;
}

// ---------------------------------------------------------------------------------------------------
// The report
// ---------------------------------------------------------------------------------------------------

const round2 = (x: number) => Math.round(x * 100) / 100;

/** A mode's roles with fallbacks followed (what the preview paints for a role the bundle leaves out). */
function modeRoles(bundle: Bundle, mode: ModeName): Record<string, string> {
  return completeRoles(bundle.modes?.[mode]?.roles ?? {});
}

/** The role pairs to check, in the schema's order: Text on Canvas, then each role's hints and `-foreground` pair. */
function rolePairList(roles: Record<string, string>): { fg: string; bg: string; kind: ContrastKind }[] {
  const out: { fg: string; bg: string; kind: ContrastKind }[] = [];
  const seen = new Set<string>();
  const add = (fg: string, bg: string, kind: ContrastKind) => {
    const k = `${fg}\u0000${bg}`;
    if (seen.has(k) || roles[fg] === undefined || roles[bg] === undefined) return;
    seen.add(k);
    out.push({ fg, bg, kind });
  };
  add("foreground", "background", "text");
  const keys = [...ROLE_KEYS, ...Object.keys(roles).filter((k) => !ROLE_KEYS.includes(k))];
  const hints = new Map(ROLES.map((r) => [r.key, r.on ?? []]));
  for (const key of keys) {
    for (const { bg, kind } of hints.get(key) ?? []) add(key, bg, kind);
    const base = key.replace(/-foreground$/, "");
    if (base !== key) add(key, base, "text");
  }
  return out;
}

/** The text a family shows where its cells set no `color` (families.css and the components; as the ac9 sweep). */
const INK: Partial<Record<Family, string>> = {
  "button-primary": "foreground", "button-secondary": "foreground", "button-ghost": "foreground", "button-destructive": "foreground",
  card: "card-foreground", "card-elevated": "card-foreground", input: "foreground", "list-item": "foreground",
  "chip-filter": "foreground", "chip-status": "foreground", "nav-item": "foreground", label: "foreground",
};
/** Families whose checked state shows a mark (check, dot) instead of text: a graphical object, 3.0. */
const MARKED: ReadonlySet<Family> = new Set(["checkbox", "radio"]);

interface Painted {
  /** Name shown in the report (a role key, or an expression). */
  name: string;
  /** The value reported: the role's own value, or the painted hex of a derived colour. */
  value: string;
  color: Rgba;
  derived: boolean;
}

/** A table value resolved against one mode: role, token, custom token, darken, x at n%, literal. */
function paint(bundle: Bundle, roles: Record<string, string>, v: Value): Painted | null {
  if (typeof v === "string") {
    const c = toRgba(v);
    return c ? { name: v, value: v, color: c, derived: false } : null;
  }
  if ("role" in v) {
    const raw = roles[v.role];
    const c = raw === undefined ? null : toRgba(raw);
    return c ? { name: v.role, value: raw!, color: c, derived: false } : null;
  }
  if ("token" in v) {
    const raw = bundle.tokens?.[v.token];
    const c = raw === undefined ? null : toRgba(raw);
    return c ? { name: `--${v.token}`, value: raw!, color: c, derived: false } : null;
  }
  if ("custom" in v) {
    const raw = bundle.custom?.[v.custom];
    if (raw !== undefined) {
      const c = toRgba(raw);
      return c ? { name: `--${v.custom}`, value: raw, color: c, derived: false } : null;
    }
    return paint(bundle, roles, v.fallback);
  }
  if ("darken" in v) {
    const inner = paint(bundle, roles, v.darken);
    if (!inner) return null;
    const color = quantize(darken(inner.color));
    return { name: `darken(${inner.name})`, value: rgbaHex(color), color, derived: true };
  }
  if ("alpha" in v) {
    const inner = paint(bundle, roles, v.alpha);
    if (!inner) return null;
    const color: Rgba = [inner.color[0], inner.color[1], inner.color[2], inner.color[3] * (v.pct / 100)];
    return { name: `${inner.name} ${v.pct}%`, value: rgbaHex(color), color, derived: true };
  }
  return null;
}

/** The colours a family shows in a state: its fill and its ink (text or mark), before blending. */
function stateColors(bundle: Bundle, family: Family, state: State) {
  const { style } = styleFor(bundle.variants, family, state);
  const marked = MARKED.has(family);
  const fill = style["background-color"];
  const ink: Value | undefined = marked ? style["mark-color"] : style.color ?? (INK[family] ? { role: INK[family]! } : undefined);
  const setsColour = style["background-color"] !== undefined || style.color !== undefined || style["mark-color"] !== undefined;
  return { fill, ink, marked, setsColour, key: JSON.stringify([fill ?? null, ink ?? null]) };
}

function checkMode(bundle: Bundle, mode: ModeName, report: ContrastReport) {
  const roles = modeRoles(bundle, mode);
  const paper = mode === "dark" ? BLACK : WHITE;
  const canvasRaw = roles.background === undefined ? null : toRgba(roles.background);
  const canvas = canvasRaw ? over(canvasRaw, paper) : paper;

  // Role pairs: the bundle's values as written; alpha blended.
  for (const { fg, bg, kind } of rolePairList(roles)) {
    const f = toRgba(roles[fg]);
    const b = toRgba(roles[bg]);
    if (!f || !b) {
      report.unreadable.push({ mode, fg, bg, value: !f ? roles[fg]! : roles[bg]! });
      continue;
    }
    const bgPainted = bg === "background" ? canvas : over(b, canvas);
    const fgPainted = over(f, bgPainted);
    const r = ratioOf(fgPainted, bgPainted);
    const threshold = CONTRAST_THRESHOLDS[kind];
    report.pairs.push({
      mode, fg, bg, fgValue: roles[fg]!, bgValue: roles[bg]!, ratio: round2(r), threshold, kind, pass: r >= threshold,
      group: "roles", fgHex: rgbaHex(fgPainted), bgHex: rgbaHex(bgPainted),
    });
  }

  // State pairs: what the interaction tables paint.
  for (const family of FAMILIES) {
    const base = stateColors(bundle, family, "default");
    for (const state of STATES) {
      if (state === "disabled") continue; // exempt (WCAG 1.4.3)
      const cur = state === "default" ? base : stateColors(bundle, family, state);
      if (!cur.setsColour || !cur.ink) continue;
      if (state !== "default" && cur.key === base.key) continue; // the state keeps the default's colours
      if (cur.marked && state !== "selected") continue; // an unchecked box or radio shows no mark
      const fill = cur.fill === undefined ? null : paint(bundle, roles, cur.fill);
      const ink = paint(bundle, roles, cur.ink);
      const tag = `${family}:${state}`;
      if ((cur.fill !== undefined && !fill) || !ink) {
        report.unreadable.push({ mode, fg: JSON.stringify(cur.ink), bg: JSON.stringify(cur.fill ?? null), value: "", state: tag });
        continue;
      }
      // No fill, or a transparent one: the text sits on the canvas.
      const onCanvas = !fill || fill.color[3] === 0;
      const bgPainted = onCanvas ? canvas : quantize(over(fill!.color, canvas));
      const bgName = onCanvas ? "background" : fill!.name;
      const bgValue = onCanvas ? roles.background ?? rgbaHex(canvas) : fill!.derived || fill!.color[3] < 1 ? rgbaHex(bgPainted) : fill!.value;
      const fgPainted = ink.derived ? quantize(over(ink.color, bgPainted)) : over(ink.color, bgPainted);
      const kind: ContrastKind = cur.marked ? "ui" : "text";
      const r = ratioOf(fgPainted, bgPainted);
      const threshold = CONTRAST_THRESHOLDS[kind];
      report.pairs.push({
        mode, fg: ink.name, bg: bgName, fgValue: ink.value, bgValue, ratio: round2(r), threshold, kind, pass: r >= threshold,
        group: "states", state: tag, fgHex: rgbaHex(fgPainted), bgHex: rgbaHex(bgPainted),
      });
    }
  }
}

/**
 * Every role pair per designed mode plus the component-state pairs from the interaction tables (E5 AC 1–5).
 * A mode marked `unset` is not checked and is listed in `skipped` with the reason.
 */
export function checkContrast(bundle: Bundle): ContrastReport {
  const report: ContrastReport = { pairs: [], skipped: [], unreadable: [] };
  for (const mode of ["light", "dark"] as const) {
    const m = bundle.modes?.[mode];
    const other = mode === "light" ? "dark" : "light";
    if (!m) {
      report.skipped.push({ mode, reason: `The bundle has no ${mode} mode.` });
      continue;
    }
    if (m.unset) {
      report.skipped.push({ mode, reason: `${mode} is unset: an undesigned copy of ${other}, so it is not checked. Design ${mode} to check it.` });
      continue;
    }
    checkMode(bundle, mode, report);
  }
  return report;
}

// ---------------------------------------------------------------------------------------------------
// Summaries for the studio and the CLI
// ---------------------------------------------------------------------------------------------------

export interface FailingColors {
  mode: ModeName;
  fgHex: string;
  bgHex: string;
  /** The lowest ratio among its pairs. */
  ratio: number;
  /** Every failing pair (role or state) that paints these two colours. */
  pairs: ContrastPair[];
}

/**
 * The failing pairs grouped by the two colours they paint, per mode: the footer's "N failing" (U6). A state that
 * paints the same colours as a failing role pair (RawBlock's destructive button: white on #FF0000) is the same
 * failure seen twice, so it counts once.
 */
export function failingColors(report: Pick<ContrastReport, "pairs">): FailingColors[] {
  const groups = new Map<string, FailingColors>();
  for (const p of report.pairs) {
    if (p.pass) continue;
    const k = `${p.mode}|${p.fgHex}|${p.bgHex}`;
    const g = groups.get(k);
    if (g) {
      g.pairs.push(p);
      g.ratio = Math.min(g.ratio, p.ratio);
    } else groups.set(k, { mode: p.mode, fgHex: p.fgHex, bgHex: p.bgHex, ratio: p.ratio, pairs: [p] });
  }
  return [...groups.values()];
}
