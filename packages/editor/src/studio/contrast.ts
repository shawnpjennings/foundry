// The studio's view of the contrast engine (E5 `checkContrast`; U6 foundry-8tt): one report per bundle object,
// shared by the footer summary, the contrast panel and the flags beside the controls, so an edit computes it
// once however many parts show it.
//
// The footer's count is the number of failing *colour pairs* (engine `failingColors`): a state that paints the
// same two colours as a failing role pair (RawBlock's destructive button, white on #FF0000) is one failure seen
// twice, so it counts once; the panel still lists both rows.
//
// Flags (U6 AC 2, 5): a failing role pair flags the control of its foreground role, the value a person changes
// to fix it (a failing UI boundary flags its line colour: Input Border on Canvas flags Input Border). A failing
// state pair flags the Behavior section (and its Interaction control, the variant that paints the states), never
// a colour control. A colour control shows and edits the editing mode's value, so its flag (and its section's)
// speaks for the modes being edited: with Light selected, a dark pair that fails flags nothing beside the light
// value (W-DoD step 6: fixing light's Warning clears its flag after step 4 designed dark); the footer and the
// panel still count and list every mode.
import {
  checkContrast, failingColors, ratioOf as engineRatio, ROLE_BY_KEY, type Bundle, type ContrastPair, type ContrastReport, type FailingColors,
  type ModeName,
} from "@foundry/engine";
import type { Rgba } from "./color";

const reports = new WeakMap<Bundle, ContrastReport>();

/** The engine's report for a bundle, computed once per bundle object. */
export function contrastReport(bundle: Bundle): ContrastReport {
  let r = reports.get(bundle);
  if (!r) {
    r = checkContrast(bundle);
    reports.set(bundle, r);
  }
  return r;
}

export interface ContrastSummary {
  /** Failing colour pairs (the footer's number). */
  failing: number;
  /** Failing rows: role pairs plus state pairs. */
  failingRows: number;
  checked: number;
  pairs: ContrastPair[];
  groups: FailingColors[];
  /** Modes left out because they are undesigned copies. */
  skipped: ModeName[];
  reasons: string[];
}

const summaries = new WeakMap<Bundle, ContrastSummary>();

export function contrastSummary(bundle: Bundle): ContrastSummary {
  let s = summaries.get(bundle);
  if (!s) {
    const r = contrastReport(bundle);
    const groups = failingColors(r);
    s = {
      failing: groups.length,
      failingRows: r.pairs.filter((p) => !p.pass).length,
      checked: r.pairs.length,
      pairs: r.pairs,
      groups,
      skipped: r.skipped.map((x) => x.mode),
      reasons: r.skipped.map((x) => x.reason),
    };
    summaries.set(bundle, s);
  }
  return s;
}

/** WCAG 2.2 contrast ratio of two opaque sRGB colours (the controls' Rgba shape), unrounded. */
export function ratioOf(a: Rgba, b: Rgba): number {
  return engineRatio([a.r, a.g, a.b, 1], [b.r, b.g, b.b, 1]);
}

/**
 * Every contrast number the studio shows, from one report (foundry-2qm), each with what it counts:
 *   - `pairs`: failing colour pairs — the headline, the same in the footer and the panel's header;
 *   - `rows`, `checked`: failing rows of all checked rows in the panel (a pair can fail in several rows: a role pair
 *     and the states that paint the same two colours);
 *   - `roles`, `states`: the panel's two groups, their rows and their failing rows (the Behavior badge is
 *     `states.failing`);
 *   - `modes`: the modes checked (an unset mode is not).
 * A colour section's badge counts its flagged controls in the mode being edited (`sectionFlag`), and says so.
 */
export interface ContrastCounts {
  pairs: number;
  rows: number;
  checked: number;
  roles: { rows: number; failing: number };
  states: { rows: number; failing: number };
  modes: ModeName[];
}

const counts = new WeakMap<Bundle, ContrastCounts>();

export function contrastCounts(bundle: Bundle): ContrastCounts {
  let c = counts.get(bundle);
  if (!c) {
    const s = contrastSummary(bundle);
    const group = (g: ContrastPair["group"]) => {
      const rows = s.pairs.filter((p) => p.group === g);
      return { rows: rows.length, failing: rows.filter((p) => !p.pass).length };
    };
    c = { pairs: s.failing, rows: s.failingRows, checked: s.checked, roles: group("roles"), states: group("states"), modes: [...new Set(s.pairs.map((p) => p.mode))] };
    counts.set(bundle, c);
  }
  return c;
}

/** "light", "dark" or "light + dark": the modes a number speaks for. */
export const modesText = (modes: readonly string[]) => (modes.length ? [...modes].sort((a, b) => (a === "light" ? -1 : b === "light" ? 1 : 0)).join(" + ") : "no mode");

const roleLabel = (key: string) => ROLE_BY_KEY.get(key)?.label ?? key;

/** A one-line description of a pair: "light · Warning (warning) on Warning Surface (warning-muted) · 1.97 < 4.5". */
export function describePair(p: ContrastPair): string {
  const what = p.group === "states" ? `${p.state}: ${p.fg} on ${p.bg}` : `${roleLabel(p.fg)} (${p.fg}) on ${roleLabel(p.bg)} (${p.bg})`;
  return `${p.mode} · ${what} · ${p.ratio.toFixed(2)} ${p.pass ? "≥" : "<"} ${p.threshold}`;
}

interface FlagIndex {
  /** Role key → its flag text (failing role pairs with it as foreground). */
  roles: Map<string, string>;
  /** Failing role pairs by foreground role. */
  byRole: Map<string, ContrastPair[]>;
  states: string;
}

const indexes = new WeakMap<Bundle, Map<string, FlagIndex>>();

/**
 * The flags of a bundle for the given modes (all when omitted), computed once per bundle object and mode set
 * (every control asks on every edit).
 */
function flagIndex(bundle: Bundle, modes?: readonly ModeName[]): FlagIndex {
  const key = modes ? [...modes].sort().join(",") : "*";
  let perModes = indexes.get(bundle);
  if (!perModes) indexes.set(bundle, (perModes = new Map()));
  let ix = perModes.get(key);
  if (ix) return ix;
  const byRole = new Map<string, ContrastPair[]>();
  const states: ContrastPair[] = [];
  for (const p of contrastReport(bundle).pairs) {
    if (p.pass) continue;
    if (modes && p.group !== "states" && !modes.includes(p.mode)) continue;
    if (p.group === "states") states.push(p);
    else byRole.set(p.fg, [...(byRole.get(p.fg) ?? []), p]);
  }
  const roles = new Map<string, string>();
  for (const [key, list] of byRole) {
    const worst = [...list].sort((a, b) => a.ratio - b.ratio);
    const w = worst[0]!;
    // The flag says what its number is (foundry-mgz): the worst ratio, the background it fails on, the threshold.
    roles.set(key, JSON.stringify({ ratio: w.ratio, modes: [...new Set(worst.map((p) => p.mode))], bg: w.bg, mode: w.mode, threshold: w.threshold, lines: worst.map(describePair) }));
  }
  ix = { roles, byRole, states: states.length ? JSON.stringify({ count: states.length, lines: states.map(describePair) }) : "" };
  perModes.set(key, ix);
  return ix;
}

/**
 * The flag beside a colour control: its failing role pairs (as foreground) in `modes` (every mode when
 * omitted), worst first; "" when none. A primitive, so a control re-renders only when its own flag changes.
 */
export function roleFlag(bundle: Bundle, key: string, modes?: readonly ModeName[]): string {
  return flagIndex(bundle, modes).roles.get(key) ?? "";
}

/** The Behavior section's flag: the failing state pairs; "" when none. */
export function statesFlag(bundle: Bundle): string {
  return flagIndex(bundle).states;
}

/**
 * A colour section's flag: how many of its controls fail as a foreground in `modes` (every mode when omitted), which
 * is how many flags the section shows below it; "" when none. `modes` is kept so the badge can say which mode it counts.
 */
export function sectionFlag(bundle: Bundle, keys: readonly string[], modes?: readonly ModeName[]): string {
  const { byRole } = flagIndex(bundle, modes);
  const failing = keys.flatMap((k) => byRole.get(k) ?? []);
  if (!failing.length) return "";
  return JSON.stringify({ count: new Set(failing.map((p) => p.fg)).size, modes: modes ? [...modes] : [...new Set(failing.map((p) => p.mode))], lines: failing.map(describePair) });
}

export interface FlagInfo {
  ratio?: number;
  count?: number;
  modes?: ModeName[];
  /** A role flag's worst pair: its background role, its mode and the ratio it needs. */
  bg?: string;
  mode?: ModeName;
  threshold?: number;
  lines: string[];
}

export const readFlag = (s: string): FlagInfo | null => (s ? (JSON.parse(s) as FlagInfo) : null);
