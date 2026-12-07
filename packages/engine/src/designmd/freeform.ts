// The importer's second path (E2, foundry-z7z): a DESIGN.md that is not a Foundry export — Google front
// matter, freeform markdown, or both — into a bundle and a report. ./import.ts dispatches here when the front
// matter has no `foundry` block.
//
// Colours. When the front matter has `colors`, they are the source and the prose only cross-checks them: a
// same-named colour in the Colors prose with another value is a warning naming both. Otherwise the
// colours come from the Colors section (or the first heading that reads like one: "2. Color Palette & Roles",
// "Register: color"): `**Name** (#hex): use` lists, `| Name | #hex | Role |` tables, and `--name: #hex` /
// `--name: var(--other)` in fenced CSS; plus `kebab-name (#hex)` written inline anywhere else ("surface-sunken
// (#F0F0F0) fill" in RawBlock's Inputs).
//
// Mapping, in three passes, first come first served per role:
//   1. by name: a role key, an alias ("Surface Base" → background, "content-secondary" → muted-foreground), or
//      the sense a name has in its group ("Muted" under a Text heading is muted-foreground). In a document that is
//      not Foundry's, "Secondary" and "Accent" are brand colours: they map to `highlight` (J3), not to shadcn's
//      low-emphasis surfaces.
//   2. by use: an entry no name matched is read by its description ("Links only" → link, "inverse text" →
//      primary-foreground); a named entry's description may add a role nobody has claimed ("Hover backgrounds").
//   3. by component: a few slots the Components section states plainly — the primary, secondary and destructive
//      buttons' fill and text, the input border, the focus colour, the status chips' fills — and the disabled
//      border, which Foundry keeps as the custom token `disabled-border` (INTERACTION_TABLES, muted-fill).
// A role the source does not state stays undefined (validateBundle allows it; `fillRoles` completes a bundle
// from the schema's fallbacks when it is stored). Colours no role takes are kept as custom tokens
// (report.unmapped). A missing background, foreground or primary takes Neutral's value, with a warning.
//
// Undefined references: a colour-role name the prose uses (`content-tertiary text`, `--muted`) that the
// document never gives a value, directly or through the role it names; a `var(--x)` or `{colors.x}` that points
// nowhere. Fonts: the Typography section's font lines and tables, or the front matter's typography; a first
// family Google Fonts does not serve is a warning (the preview and fonts.css fall back to the rest of the stack).
import { parseColor, toHex } from "../color.ts";
import { SYSTEM_FACES, SYSTEM_FAMILIES, googleFont } from "../google-fonts.ts";
import { neutral } from "../presets/neutral.ts";
import { ICON_LIBRARIES, RESERVED_VAR_KEYS, ROLE_BY_KEY, type Bundle } from "../schema.ts";
import { fontFamilies, isCssColor, isCssLength } from "../values.ts";
import { specSection } from "./sections.ts";
import type { ImportReport } from "./import.ts";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** A section as the importer reads it: heading as written, the source's own text (generated blocks removed). */
export interface SourceSection {
  heading: string;
  source: string;
}

const FENCE = /^\s*(```|~~~)/;

// ---------------------------------------------------------------------------------------------------
// Sections by what they are about, numbered or renamed ("3. Typography Rules", "Register: type")
// ---------------------------------------------------------------------------------------------------

export type LooseSection = "Colors" | "Typography" | "Components" | "Do's and Don'ts" | "Spacing" | "Shapes";

const stripNumber = (h: string) => h.replace(/^\s*§?\s*\d+(?:\.\d+)*[.):]?\s+/, "").trim();

/** What a heading is about, for the sections the importer reads; null for anything else. */
export function looseSection(heading: string): LooseSection | null {
  const spec = specSection(heading) ?? specSection(stripNumber(heading));
  if (spec === "Colors" || spec === "Typography" || spec === "Components" || spec === "Do's and Don'ts") return spec;
  if (spec === "Layout") return "Spacing";
  if (spec === "Shapes") return "Shapes";
  const t = stripNumber(heading).toLowerCase().replace(/[’‘]/g, "'");
  if (/\bcolou?rs?\b|\bpalette\b/.test(t)) return "Colors";
  if (/\btypograph|\btype\b|\bfonts?\b/.test(t)) return "Typography";
  if (/\bcomponents?\b/.test(t)) return "Components";
  if (/\bdo'?s\b.*\bdon'?ts\b/.test(t)) return "Do's and Don'ts";
  if (/\bspacing\b|\blayout\b/.test(t)) return "Spacing";
  if (/\bradius\b|\bshapes?\b|\bcorners?\b|\brounding\b/.test(t)) return "Shapes";
  return null;
}

/** The section of a kind: an exact spec heading first, else the first heading that reads like one. */
export function findSection<T extends { heading: string }>(sections: readonly T[], kind: LooseSection): T | undefined {
  return sections.find((s) => specSection(s.heading) === kind) ?? sections.find((s) => looseSection(s.heading) === kind);
}

// ---------------------------------------------------------------------------------------------------
// Names → roles
// ---------------------------------------------------------------------------------------------------

/** Kebab name used to match roles and name custom tokens ("Surface Base" → "surface-base", "--c-black" → "c-black"). */
export const normName = (s: string) =>
  s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Palette and token names → role keys. */
export const ROLE_ALIASES: Readonly<Record<string, string>> = {
  canvas: "background", bg: "background", page: "background", "page-background": "background", "surface-base": "background",
  "app-background": "background", "background-primary": "background", "bg-primary": "background",
  text: "foreground", fg: "foreground", ink: "foreground", "text-primary": "foreground", "content-primary": "foreground",
  "primary-text": "foreground", "text-default": "foreground", "body-text": "foreground", "on-background": "foreground",
  "on-surface": "foreground",
  "on-primary": "primary-foreground", "text-on-primary": "primary-foreground", "on-brand": "primary-foreground",
  "action-text": "primary-foreground",
  surface: "card", panel: "card", "card-background": "card",
  "surface-raised": "popover", "surface-elevated": "popover", raised: "popover", elevated: "popover",
  "surface-sunken": "muted", sunken: "muted",
  "text-secondary": "muted-foreground", "content-secondary": "muted-foreground", "secondary-text": "muted-foreground",
  "text-muted": "muted-foreground", "muted-text": "muted-foreground",
  "text-tertiary": "dim", "content-tertiary": "dim", "tertiary-text": "dim", "text-placeholder": "dim", placeholder: "dim",
  "text-disabled": "dim",
  brand: "primary", "brand-primary": "primary", action: "primary", cta: "primary",
  error: "destructive", danger: "destructive", negative: "destructive", critical: "destructive",
  "on-error": "destructive-foreground", "on-destructive": "destructive-foreground", "on-danger": "destructive-foreground",
  warn: "warning", caution: "warning", positive: "success", information: "info",
  "on-success": "success-foreground", "on-warning": "warning-foreground", "on-warn": "warning-foreground", "on-info": "info-foreground",
  "border-subtle": "border", "border-default": "border", outline: "border", divider: "border", line: "border", hairline: "border",
  "border-emphasis": "border-strong",
  "input-border": "input", "field-border": "input",
  focus: "ring", "focus-ring": "ring",
  hyperlink: "link", "link-color": "link", "text-link": "link",
  emphasis: "highlight", "brand-accent": "highlight",
};

/**
 * Names whose sense in a design system's palette differs from shadcn's role of the same name: "Secondary" is
 * the second brand colour and "Accent" the brand accent (J3: VoiceBox's red "Secondary" is `highlight`).
 */
const PALETTE_SENSE: Readonly<Record<string, string>> = { secondary: "highlight", accent: "highlight" };

const TEXT_GROUP = /\b(text|content|ink|foreground)\b/i;
const LINE_GROUP = /\b(borders?|lines?|dividers?|strokes?|outlines?)\b/i;
/** A name under a Text heading ("Primary", "Muted", "--muted"). */
const TEXT_SENSE: Readonly<Record<string, string>> = {
  primary: "foreground", default: "foreground", base: "foreground", body: "foreground",
  secondary: "muted-foreground", muted: "muted-foreground",
  tertiary: "dim", faint: "dim", disabled: "dim", placeholder: "dim",
  inverse: "primary-foreground", inverted: "primary-foreground", link: "link",
};
/** A name under a Borders heading ("Subtle", "Strong", "Border Subtle"). */
const LINE_SENSE: Readonly<Record<string, string>> = {
  default: "border", primary: "border", base: "border", subtle: "border", standard: "border",
  strong: "border-strong", heavy: "border-strong", emphasis: "border-strong", focus: "ring", input: "input",
};

/** The role a colour name stands for (optionally under a group heading), or null. */
export function roleForName(key: string, group = ""): string | null {
  if (TEXT_GROUP.test(group)) {
    const k = key.replace(/^(?:text|content|fg|foreground|ink)-|-(?:text|content)$/, "");
    if (k in TEXT_SENSE) return TEXT_SENSE[k]!;
  }
  if (LINE_GROUP.test(group)) {
    const k = key.replace(/^(?:border|line|divider|stroke|outline)-|-(?:border|line)$/, "");
    if (k in LINE_SENSE) return LINE_SENSE[k]!;
  }
  if (key in PALETTE_SENSE) return PALETTE_SENSE[key]!;
  if (ROLE_BY_KEY.has(key)) return key;
  return ROLE_ALIASES[key] ?? null;
}

/** What a colour is for, read from its description (pass 2), in priority order. */
const USE_HINTS: readonly [RegExp, string][] = [
  [/\binverse text\b|\btext on (?:dark|primary|accent|brand|inverted)\b|\bon-(?:primary|accent|brand)\b/, "primary-foreground"],
  [/\bhyperlinks?\b|\blinks?\b/, "link"],
  [/\bfocus(?: (?:rings?|outlines?|indicators?|states?|borders?))?$|\bfocus (?:rings?|outlines?|indicators?|borders?)\b/, "ring"],
  [/\bhover (?:backgrounds?|fills?|surfaces?|states?)\b/, "accent"],
  [/\bsidebars?\b|\bside rails?\b/, "sidebar"],
  [/\b(?:raised|elevated|lift(?:ed)?)\b.*\b(?:fills?|surfaces?|backgrounds?|areas?)\b|\bdropdowns?\b|\bpopovers?\b/, "popover"],
  [/\bcards?\b|\bpanels?\b/, "card"],
  [/\bsunken\b|\brecessed\b/, "muted"],
  [/\bplaceholders?\b|\bdisabled text\b|\bfine print\b/, "dim"],
  [/\bsecondary (?:text|copy|prose)\b|\bbylines?\b|\bmetadata\b/, "muted-foreground"],
  [/\binputs?\b.*\bborders?\b|\bborders?\b.*\binputs?\b/, "input"],
  [/\bborders?\b|\bdividers?\b|\bhairlines?\b|\bseams?\b|\brules?\b/, "border"],
  [/\bprimary (?:brand|action|button|cta)s?\b|\bbrand colou?r\b|\bprimary buttons?\b|\bbutton (?:fills?|backgrounds?)\b/, "primary"],
  [/\bpage\b|\bapp\b|\bcanvas\b|\bbackgrounds?\b/, "background"],
  [/\btext\b|\bcopy\b|\bink\b/, "foreground"],
  [/\baccents?\b|\bemphasis\b|\bhighlights?\b/, "highlight"],
  [/\bsuccess\b/, "success"],
  [/\bwarn(?:ings?)?\b/, "warning"],
  [/\berrors?\b|\bdestructive\b|\bdanger\b/, "destructive"],
  [/\binfo(?:rmation(?:al)?)?\b/, "info"],
];

const useHint = (phrase: string): string | null => {
  const p = phrase.toLowerCase();
  for (const [re, role] of USE_HINTS) if (re.test(p)) return role;
  return null;
};

const descPhrases = (desc: string) =>
  desc.replace(/\*\*|`/g, "").split(/[,;:()]|\s[—–]\s|\s-\s|\.\s|\s\+\s/).map((s) => s.trim()).filter(Boolean);

// ---------------------------------------------------------------------------------------------------
// Colour literals
// ---------------------------------------------------------------------------------------------------

const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^()]*\)/g;

/** Every colour literal in a text, in order. */
export function colorsIn(text: string): string[] {
  return [...text.matchAll(COLOR_LITERAL)].map((m) => m[0]).filter((c) => isCssColor(c));
}
const firstColor = (text: string): string | null => colorsIn(text)[0] ?? null;

/** Two colour values that paint the same (case, notation and #rgb shorthand ignored). */
export function sameColor(a: string, b: string): boolean {
  if (a.trim().toLowerCase() === b.trim().toLowerCase()) return true;
  const x = parseColor(a);
  const y = parseColor(b);
  if (!x || !y) return false;
  return toHex(x) === toHex(y) && Math.abs(x.alpha - y.alpha) < 0.005;
}

// ---------------------------------------------------------------------------------------------------
// Colour entries: what the source states
// ---------------------------------------------------------------------------------------------------

type EntryKind = "front matter" | "palette" | "css" | "alias" | "inline";

interface Entry {
  /** Names as written (a table cell may give several: "`--c-black` / `--bg` / `--panel`"). */
  names: string[];
  keys: string[];
  value: string;
  desc: string;
  group: string;
  where: string;
  kind: EntryKind;
  /** alias entries: the name the value comes from (`--surface: var(--quay-chalk)`). */
  ref?: string;
  roles: string[];
}

const clean = (s: string) => s.replace(/\*\*|__|`/g, "").trim();

const splitNames = (cell: string) =>
  clean(cell)
    .split(/\s*\/\s*/)
    .map((n) => n.replace(/[:.]$/, "").trim())
    .filter((n) => n !== "" && normName(n) !== "");

const entry = (names: string[], value: string, desc: string, group: string, where: string, kind: EntryKind, ref?: string): Entry => ({
  names, keys: names.map(normName), value, desc: clean(desc), group, where, kind, ref, roles: [],
});

const tableCells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
const isSeparatorRow = (row: string) => tableCells(row).every((c) => c === "" || /^:?-{1,}:?$/.test(c));

/** A markdown table: header cells (when it has a separator row) and body rows. */
function readTable(block: string[]): { header: string[]; rows: string[][] } {
  if (block.length > 1 && isSeparatorRow(block[1]!)) return { header: tableCells(block[0]!), rows: block.slice(2).map(tableCells) };
  return { header: [], rows: block.filter((r) => !isSeparatorRow(r)).map(tableCells) };
}

function tableEntries(block: string[], group: string, where: string): Entry[] {
  const { header, rows } = readTable(block);
  const descCol = header.findIndex((h) => /\b(role|roles|use|usage|description|purpose|notes?|meaning|intended|when)\b/i.test(h));
  const out: Entry[] = [];
  for (const c of rows) {
    if (!c[0] || firstColor(c[0])) continue;
    const vi = c.findIndex((x, j) => j > 0 && firstColor(x) !== null);
    if (vi < 0) continue;
    const names = [...splitNames(c[0]), ...c.slice(1, vi).map(clean).filter((x) => x !== "" && normName(x) !== "")];
    if (!names.length) continue;
    const desc = descCol > vi ? c[descCol] ?? "" : c.slice(vi + 1).filter((x) => !firstColor(x)).join("; ");
    out.push(entry(names, firstColor(c[vi]!)!, desc, group, where, "palette"));
  }
  return out;
}

const PARENS = String.raw`\(([^()]*(?:\([^()]*\)[^()]*)*)\)`;
const LIST_NAME_THEN_VALUE = new RegExp(String.raw`^\*\*([^*]+?)\*\*\s*${PARENS}\s*:?\s*(.*)$`);
const LIST_NAME_VALUE_BOLD = new RegExp(String.raw`^\*\*([^*(]+?)\s*${PARENS}\s*:?\s*\*\*\s*:?\s*(.*)$`);
const LIST_NAME_COLON = /^\*\*([^*]+?):?\*\*\s*:?\s*(.*)$/;

/** `- **Name** (#hex): use`, `- **Name (#hex):** use`, `- **Name**: #hex use`. */
function listEntry(line: string, group: string, where: string): Entry | null {
  const item = /^\s*[-*+]\s+(.*)$/.exec(line);
  if (!item) return null;
  const body = item[1]!;
  let m = LIST_NAME_THEN_VALUE.exec(body) ?? LIST_NAME_VALUE_BOLD.exec(body);
  if (m) {
    const value = firstColor(m[2]!);
    const names = splitNames(m[1]!);
    return value && names.length ? entry(names, value, m[3]!.replace(/^[:\s]+/, ""), group, where, "palette") : null;
  }
  m = LIST_NAME_COLON.exec(body);
  if (!m) return null;
  const rest = m[2]!.replace(/^`/, "");
  const lead = new RegExp(`^(?:${COLOR_LITERAL.source})`).exec(rest);
  if (!lead || !isCssColor(lead[0])) return null;
  const names = splitNames(m[1]!);
  return names.length ? entry(names, lead[0], rest.slice(lead[0].length).replace(/^[`\s:—–-]+/, ""), group, where, "palette") : null;
}

/** `--name: <colour>;` and `--name: var(--other);` declarations in a CSS block; `var()` references noted. */
function cssEntries(code: string, group: string, where: string, varRefs: string[]): Entry[] {
  const out: Entry[] = [];
  for (const m of code.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;{}]+);/g)) {
    const name = m[1]!;
    const v = m[2]!.trim();
    const alias = /^var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,[^)]*)?\)$/.exec(v);
    if (alias) out.push(entry([name], "", "", group, where, "alias", normName(alias[1]!)));
    else if (isCssColor(v)) out.push(entry([name], v, "", group, where, "css"));
  }
  for (const m of code.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)) varRefs.push(normName(m[1]!));
  return out;
}

/** The colours a Colors section states: lists, tables and fenced CSS, each with its group heading. */
function paletteEntries(sec: SourceSection, varRefs: string[]): Entry[] {
  const out: Entry[] = [];
  const lines = sec.source.split("\n");
  let group = "";
  let fence: string[] | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (FENCE.test(line)) {
      if (fence) {
        out.push(...cssEntries(fence.join("\n"), group, sec.heading, varRefs));
        fence = null;
      } else fence = [];
      continue;
    }
    if (fence) {
      fence.push(line);
      continue;
    }
    const h = /^#{3,6}\s+(.*)$/.exec(line);
    if (h) {
      group = clean(h[1]!).replace(/[:.]\s*$/, "");
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const block: string[] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i]!)) block.push(lines[i++]!);
      i--;
      out.push(...tableEntries(block, group, sec.heading));
      continue;
    }
    const e = listEntry(line, group, sec.heading);
    if (e) out.push(e);
  }
  if (fence) out.push(...cssEntries(fence.join("\n"), group, sec.heading, varRefs));
  return out;
}

/** Lines outside fenced code. */
function proseLines(text: string): string[] {
  const out: string[] = [];
  let fence = false;
  for (const line of text.split("\n")) {
    if (FENCE.test(line)) {
      fence = !fence;
      continue;
    }
    if (!fence) out.push(line);
  }
  return out;
}

/** `kebab-name (#hex)` written inline in prose ("surface-sunken (#F0F0F0) fill"). */
function inlineEntries(sec: SourceSection): Entry[] {
  const out: Entry[] = [];
  for (const line of proseLines(sec.source))
    for (const m of line.matchAll(/(?<![\w-])([A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)+)\s*\(\s*`?(#[0-9a-fA-F]{3,8})`?\s*\)/g))
      if (isCssColor(m[2]!)) out.push(entry([m[1]!], m[2]!, "", "", sec.heading, "inline"));
  return out;
}

/** Front matter `colors` (nested groups flatten to "group-key"). */
function frontMatterEntries(colors: Obj): Entry[] {
  const flat = (o: Obj, prefix = ""): [string, unknown][] =>
    Object.entries(o).flatMap(([k, v]) => (isObj(v) ? flat(v, `${prefix}${k}-`) : [[`${prefix}${k}`, v] as [string, unknown]]));
  return flat(colors).map(([k, v]) => entry([k], str(v), "", "", "front matter", "front matter"));
}

// ---------------------------------------------------------------------------------------------------
// Components: the few slots a source states plainly
// ---------------------------------------------------------------------------------------------------

type Prop = "fill" | "text" | "border" | "ring";
type Family = "button" | "input" | "chip" | "other";

const PROPS: readonly [RegExp, Prop][] = [
  [/\b(?:background(?:-colou?r)?|bg|fills?)\b/i, "fill"],
  [/\b(?:rings?|outlines?)\b/i, "ring"],
  [/\bborders?(?:-colou?r)?\b|\bstrokes?\b/i, "border"],
  [/\btext(?:-colou?r)?\b|\bcolou?r\b|\bforeground\b/i, "text"],
];
const propOf = (t: string): Prop | null => {
  for (const [re, p] of PROPS) if (re.test(t)) return p;
  return null;
};
const PROP_WORDS = new Set(["background", "bg", "fill", "fills", "ring", "outline", "border", "borders", "stroke", "text", "color", "colour", "foreground"]);

const STATE = /^\s*(hover|active|pressed|focus(?:ed)?|disabled|selected|checked|error|success|warning|info|default|indeterminate|placeholder|visited|open)\b/i;
const stateOf = (t: string): string | null => {
  const m = STATE.exec(clean(t));
  if (!m) return null;
  const s = m[1]!.toLowerCase();
  return s === "focused" ? "focus" : s === "pressed" ? "active" : s;
};
/**
 * A state a clause opens with: "Hover: …", "Focus = …", "Hover brightens …". A status word opens a state only
 * with a colon ("Error: border red"), since "error (#FF0000) fill" names a colour, not a state.
 */
const CLAUSE_STATE = /^\s*(?:(hover|active|pressed|focus(?:ed)?|disabled|selected|checked)\b|(error|success|warning|info|default|indeterminate|placeholder|visited|open)\s*[:=])\s*[:=]?\s*/i;

/** A state named anywhere in a heading or label ("Disabled State", "Error Chip"). */
const stateIn = (t: string): string | null => {
  const m = /\b(hover|active|pressed|focus(?:ed)?|disabled|selected|checked)\b/i.exec(t);
  return m ? stateOf(m[1]!) : null;
};
const statusIn = (t: string): string | null => {
  const m = /\b(success|warning|error|danger|info)\b/i.exec(t);
  return m ? (m[1]!.toLowerCase() === "danger" ? "error" : m[1]!.toLowerCase()) : null;
};
const variantIn = (t: string): string | null => {
  const s = t.toLowerCase();
  if (/\bprimary\b/.test(s)) return "primary";
  if (/\bsecondary\b/.test(s)) return "secondary";
  if (/\bghost\b/.test(s)) return "ghost";
  if (/\b(destructive|danger|delete)\b/.test(s)) return "destructive";
  if (/\boutline(d)?\b/.test(s)) return "outline";
  return null;
};
const familyIn = (t: string): Family | null => {
  const s = t.toLowerCase();
  if (/\binputs?\b|\btext ?fields?\b|\btext ?areas?\b|\bform controls?\b|\bfields?\b/.test(s)) return "input";
  if (/\bbuttons?\b|\bbtns?\b|\bctas?\b/.test(s)) return "button";
  if (/\bchips?\b|\bbadges?\b|\btags?\b|\bpills?\b|\bstatus\b|\balerts?\b|\btoasts?\b/.test(s)) return "chip";
  return null;
};

/** Split a line into clauses at , ; . / + outside backticks and parentheses. */
function clauses(text: string): string[] {
  const out: string[] = [];
  let cur = "";
  let depth = 0;
  let tick = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    const next = text[i + 1] ?? " ";
    if (ch === "`") tick = !tick;
    else if (!tick && ch === "(") depth++;
    else if (!tick && ch === ")") depth = Math.max(0, depth - 1);
    const boundary =
      !tick && depth === 0 &&
      (ch === "," || ch === ";" || (ch === "." && /\s/.test(next)) || ((ch === "/" || ch === "+") && text[i - 1] === " " && next === " "));
    if (boundary) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

interface Slot {
  role?: string;
  custom?: string;
}

function slotFor(family: Family, variant: string | null, state: string | null, status: string | null, prop: Prop): Slot | null {
  const st = state ?? "default";
  if (st === "disabled" && prop === "border") return { custom: "disabled-border" };
  if (st === "focus" && (prop === "border" || prop === "ring")) return { role: "ring" };
  if (family === "chip" && prop === "fill" && status && (st === "default" || st === status))
    return { role: status === "error" ? "destructive-muted" : `${status}-muted` };
  if (st !== "default") return null;
  if (family === "button") {
    const pair: Record<string, [string, string]> = {
      primary: ["primary", "primary-foreground"],
      secondary: ["secondary", "secondary-foreground"],
      destructive: ["destructive", "destructive-foreground"],
    };
    const p = variant ? pair[variant] : undefined;
    if (!p) return null;
    return prop === "fill" ? { role: p[0] } : prop === "text" ? { role: p[1] } : null;
  }
  if (family === "input" && prop === "border" && !status) return { role: "input" };
  return null;
}

interface SlotHit extends Slot {
  value: string;
  name: string;
}

/** The component slots a Components section states, with a colour resolver for words ("black", "orange"). */
function componentSlots(sec: SourceSection, resolve: (word: string) => string | null): SlotHit[] {
  const out: SlotHit[] = [];
  let h3 = "";
  let h4 = "";
  let label = "";

  const colorOf = (clause: string, prop: Prop): string | null => {
    const lits = colorsIn(clause);
    if (lits.length) return prop === "ring" ? lits[lits.length - 1]! : lits[0]!;
    for (const w of clause.match(/--[A-Za-z][\w-]*|[A-Za-z][\w-]*/g) ?? []) {
      if (PROP_WORDS.has(w.toLowerCase())) continue;
      const v = resolve(w);
      if (v) return v;
    }
    return null;
  };

  const take = (content: string, item: string) => {
    const levels = [item, label, h4, h3].filter(Boolean);
    const family = levels.map(familyIn).find((f) => f) ?? "other";
    const variant = levels.map(variantIn).find((v) => v) ?? null;
    let state = [item, label, h4].map((t) => (t === item ? stateOf(t) : stateIn(t))).find((s) => s) ?? null;
    const status = [item, label, h4].map(statusIn).find((s) => s) ?? null;
    const itemProp = item && !stateOf(item) ? propOf(item) : null;
    const where = ["Components", h3, h4, clean(label), clean(item)].filter(Boolean).join(" › ");
    for (const raw of clauses(content)) {
      let clause = clean(raw);
      const cs = CLAUSE_STATE.exec(clause);
      if (cs) {
        state = stateOf(cs[1] ?? cs[2]!);
        clause = clause.slice(cs[0].length);
      }
      const prop = propOf(clause) ?? itemProp;
      if (!prop) continue;
      const slot = slotFor(family, variant, state, status, prop);
      if (!slot) continue;
      const value = colorOf(clause, prop);
      if (!value || parseColor(value)?.alpha === 0) continue;
      out.push({ ...slot, value, name: `${where}: ${prop}` });
    }
  };

  const lines = proseLines(sec.source);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const h = /^(#{3,6})\s+(.*)$/.exec(line);
    if (h) {
      if (h[1]!.length === 3) {
        h3 = clean(h[2]!);
        h4 = "";
      } else h4 = clean(h[2]!);
      label = "";
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const block: string[] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i]!)) block.push(lines[i++]!);
      i--;
      for (const row of readTable(block).rows) if (row.length > 1) take(row.slice(1).join("; "), clean(row[0]!));
      continue;
    }
    const bold = /^\s*[-*+]\s+\*\*(.+?)\*\*\s*:?\s*(.*)$/.exec(line);
    if (bold) {
      take(bold[2]!, bold[1]!.replace(/[:.]\s*$/, ""));
      continue;
    }
    const kv = /^\s*[-*+]\s+([A-Za-z][\w /-]{0,40}?)\s*:\s+(.*)$/.exec(line);
    if (kv) {
      take(kv[2]!, kv[1]!);
      continue;
    }
    const plainItem = /^\s*[-*+]\s+(.*)$/.exec(line);
    if (plainItem) {
      take(plainItem[1]!, "");
      continue;
    }
    const para = /^\s*\*\*(.+?)\*\*\s*(.*)$/.exec(line);
    if (para) {
      label = para[1]!.replace(/[:.]\s*$/, "").trim();
      if (para[2]!.trim()) take(para[2]!.replace(/^[:.]\s*/, ""), "");
      continue;
    }
    if (line.trim()) take(line, "");
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------------------------------

type FontSlot = "font-heading" | "font-body" | "font-mono";
const GENERIC_FOR: Record<FontSlot, string> = { "font-heading": "sans-serif", "font-body": "sans-serif", "font-mono": "monospace" };

/** The slots a label names ("Headline Font", "Display/Headings", "--mono / --body", "Primary"). */
function fontSlots(label: string): FontSlot[] {
  const s = clean(label).toLowerCase();
  const out: FontSlot[] = [];
  if (/head|display|title/.test(s)) out.push("font-heading");
  if (/mono|code/.test(s)) out.push("font-mono");
  if (/body|\bui\b|text|sans|primary|base|default|reading/.test(s)) out.push("font-body");
  if (/\bprimary\b/.test(s) && !out.includes("font-heading")) out.push("font-heading");
  return out;
}

const FAMILY_NAME = /^-?[A-Za-z][A-Za-z0-9 _-]*$/;

/** A font value as a stack: backticks and trailing notes dropped; one family gets its generic fallback. */
function fontStack(raw: string, slot: FontSlot): string | null {
  let v = raw.trim();
  const ticks = [...v.matchAll(/`([^`]+)`/g)].map((m) => m[1]!.trim());
  if (ticks.length) {
    if (ticks.some((t) => /^--|var\(|^h\d$/i.test(t))) return null;
    v = ticks.join(", ");
  } else {
    v = clean(v)
      .replace(/\s*\(.*$/, "")
      .replace(/\s+[—–]\s.*$|\s-\s.*$/, "")
      .replace(/,?\s*\b(?:weight|wght|with fallbacks?)\b.*$/i, "")
      .replace(/\s+\d.*$/, "")
      .replace(/[.;]\s*$/, "")
      .trim();
  }
  const families = fontFamilies(v);
  if (!families.length || !families.every((f) => FAMILY_NAME.test(f) || /^["'].*["']$/.test(f))) return null;
  if (families.length === 1) {
    const f = families[0]!;
    return SYSTEM_FAMILIES.has(f.toLowerCase()) ? f : `${/^[A-Za-z-]+$/.test(f) ? f : `'${f}'`}, ${GENERIC_FOR[slot]}`;
  }
  return families.some((f) => SYSTEM_FAMILIES.has(f.toLowerCase())) ? v : `${v}, ${GENERIC_FOR[slot]}`;
}

/** Fonts the Typography prose states: `**Headline Font**: X` lines and `| Role | Stack |` tables. */
function proseFonts(sec: SourceSection): Partial<Record<FontSlot, string>> {
  const out: Partial<Record<FontSlot, string>> = {};
  const put = (label: string, value: string) => {
    for (const slot of fontSlots(label)) {
      if (slot in out) continue;
      const stack = fontStack(value, slot);
      if (stack) out[slot] = stack;
    }
  };
  for (const line of proseLines(sec.source)) {
    const item = /^\s*[-*+]?\s*\*\*([^*]+?):?\*\*\s*:\s*(.+?)\s*$/.exec(line);
    if (item && (/font|face|family/i.test(item[1]!) || /^(?:primary|display|heading|headline|body|ui|sans|mono|monospace|code)$/i.test(clean(item[1]!)))) {
      put(item[1]!, item[2]!);
      continue;
    }
    if (/^\s*\|/.test(line) && !isSeparatorRow(line)) {
      const c = tableCells(line);
      if (c.length >= 2 && !/^(role|token|level|class|scale|name)$/i.test(clean(c[0]!))) put(c[0]!, c[1]!);
    }
  }
  return out;
}

/** A first family that renders without Google Fonts (generic, system face) or that Google Fonts serves. */
const fontServed = (family: string) => {
  const f = family.trim().toLowerCase();
  return f === "" || SYSTEM_FAMILIES.has(f) || SYSTEM_FACES.has(f) || googleFont(f) !== null;
};

// ---------------------------------------------------------------------------------------------------
// The import
// ---------------------------------------------------------------------------------------------------

export interface FreeformInput {
  frontMatter: Obj;
  title: string | null;
  sections: SourceSection[];
  /** The text before the first `##` heading. */
  preamble: string;
}

export function fromFreeform({ frontMatter: fm, title, sections, preamble }: FreeformInput, report: ImportReport): Bundle {
  const base = clone(neutral);
  const light: Record<string, string> = {};
  const custom: Record<string, string> = {};
  const varRefs: string[] = [];
  const warn = (message: string, extra: Obj = {}) => report.warnings.push({ message, ...extra });

  const keep = (key: string, value: string, note: string) => {
    if (key in custom) return;
    if (!/^[a-z0-9_][a-z0-9_-]*$/.test(key) || RESERVED_VAR_KEYS.has(key)) {
      warn(`"${key}" (${value}) is not a role and cannot be kept as a custom token (the name is taken or is not a CSS name); dropped`, { name: key, value });
      return;
    }
    custom[key] = value;
    report.unmapped.push({ name: key, value, note });
  };
  const assign = (role: string, value: string, name: string, recordAgreement: boolean): "new" | "agree" | "conflict" => {
    const cur = light[role];
    if (cur === undefined) {
      light[role] = value;
      report.mapped.push({ name, role, value });
      return "new";
    }
    if (!sameColor(cur, value)) return "conflict";
    if (recordAgreement) report.mapped.push({ name, role, value });
    return "agree";
  };

  const colorsSection = findSection(sections, "Colors");
  const fmColors = isObj(fm.colors) && Object.keys(fm.colors).length ? fm.colors : null;
  const others = sections.filter((s) => s !== colorsSection);

  // ---- what the source states ----
  let entries: Entry[];
  if (fmColors) {
    entries = frontMatterEntries(fmColors);
    // I-17: the prose names a front-matter colour with another value.
    const fmByKey = new Map(entries.map((e) => [e.keys[0]!, e]));
    const prose = [...(colorsSection ? paletteEntries(colorsSection, []) : []), ...others.flatMap(inlineEntries)];
    for (const p of prose)
      for (const [i, key] of p.keys.entries()) {
        const hit = fmByKey.get(key);
        if (hit && !sameColor(hit.value, p.value))
          warn(`${p.where} gives ${p.names[i]} as ${p.value}, but the front matter's colors.${hit.names[0]} is ${hit.value}`, {
            name: hit.names[0], prose: p.value, frontMatter: hit.value, section: p.where,
          });
      }
  } else {
    entries = [...(colorsSection ? paletteEntries(colorsSection, varRefs) : []), ...others.flatMap(inlineEntries)];
  }

  // One entry per name: a repeat is dropped; a repeat with another value is a warning (the first stands).
  const byKey = new Map<string, Entry>();
  const kept: Entry[] = [];
  for (const e of entries) {
    const fresh: number[] = [];
    e.keys.forEach((k, i) => {
      const prev = byKey.get(k);
      if (!prev) fresh.push(i);
      else if (prev.kind !== "alias" && e.kind !== "alias" && !sameColor(prev.value, e.value))
        warn(`${e.names[i]} is ${prev.value} in ${prev.where} and ${e.value} in ${e.where}; the first is used`, { name: e.names[i], first: prev.value, second: e.value });
    });
    if (!fresh.length) continue;
    const e2: Entry = { ...e, names: fresh.map((i) => e.names[i]!), keys: fresh.map((i) => e.keys[i]!) };
    for (const k of e2.keys) byKey.set(k, e2);
    kept.push(e2);
  }
  // Aliases take the value they point to (`--surface: var(--quay-chalk)`).
  const valueOf = (key: string, depth = 0): string | null => {
    const e = byKey.get(key);
    if (!e || depth > 8) return null;
    return e.kind === "alias" ? (e.ref ? valueOf(e.ref, depth + 1) : null) : e.value;
  };
  for (const e of kept) if (e.kind === "alias") e.value = valueOf(e.keys[0]!) ?? "";
  const live = kept.filter((e) => e.value !== "" && isCssColor(e.value));

  // ---- pass 1: by name ----
  for (const e of live)
    e.keys.forEach((k, i) => {
      const role = roleForName(k, e.group);
      if (role && !e.roles.includes(role) && assign(role, e.value, e.names[i]!, true) !== "conflict") e.roles.push(role);
    });

  // ---- pass 2: by use ----
  for (const e of live) {
    if (e.kind === "alias" || !e.desc) continue;
    const named = e.roles.length > 0;
    for (const phrase of descPhrases(e.desc)) {
      const role = useHint(phrase);
      if (!role || e.roles.includes(role)) continue;
      if (named && light[role] !== undefined) continue;
      if (assign(role, e.value, e.names[0]!, true) !== "conflict") e.roles.push(role);
    }
  }

  // A colour an alias names takes the alias's roles: `--surface: var(--quay-chalk)` maps quay-chalk to card.
  for (const e of live) {
    if (e.kind !== "alias" || !e.roles.length || !e.ref) continue;
    let target = byKey.get(e.ref);
    for (let d = 0; target?.kind === "alias" && target.ref && d < 8; d++) target = byKey.get(target.ref);
    if (!target || target.kind === "alias") continue;
    for (const role of e.roles) if (!target.roles.includes(role) && assign(role, target.value, target.names[0]!, true) !== "conflict") target.roles.push(role);
  }

  // ---- pass 3: component slots (freeform sources only; front matter states its own components) ----
  if (!fmColors) {
    const lastSegment = new Map<string, string | null>();
    for (const e of live)
      for (const k of e.keys) {
        const seg = k.slice(k.lastIndexOf("-") + 1);
        if (seg === k) continue;
        const had = lastSegment.get(seg);
        lastSegment.set(seg, had === undefined || (had !== null && sameColor(had, e.value)) ? e.value : null);
      }
    const resolve = (word: string): string | null => {
      const k = normName(word);
      if (!k) return null;
      const direct = valueOf(k);
      if (direct) return direct;
      const seg = lastSegment.get(k);
      if (seg) return seg;
      return k === "black" ? "#000000" : k === "white" ? "#FFFFFF" : null;
    };
    const comps = findSection(sections, "Components");
    for (const hit of comps ? componentSlots(comps, resolve) : []) {
      if (hit.role) assign(hit.role, hit.value, hit.name, false);
      else if (hit.custom && !(hit.custom in custom) && !byKey.has(hit.custom))
        keep(hit.custom, hit.value, `not a role: the disabled border colour (${hit.name.replace(/: border$/, "")}); the muted-fill disabled style reads it`);
    }
  }

  // ---- what no role took: custom tokens ----
  for (const e of live) if (!e.roles.length && e.kind !== "alias") keep(e.keys[0]!, e.value, `not a role (${e.where}${e.group ? ` › ${e.group}` : ""})`);

  // ---- undefined references ----
  const defined = new Set(byKey.keys());
  const undef: string[] = [];
  const addRef = (n: string) => {
    if (!undef.includes(n)) undef.push(n);
  };
  for (const r of varRefs) if (!defined.has(r)) addRef(r);
  for (const e of kept) if (e.kind === "alias" && e.value === "" && e.ref) addRef(e.ref);
  if (isObj(fm.components)) for (const path of braceRefs(fm.components)) if (resolvePath(fm, path) === undefined) addRef(path);
  const texts = [preamble, ...sections.map((s) => s.source)];
  for (const text of texts)
    for (const line of proseLines(text))
      for (const m of line.matchAll(/(?<![\w-])(--)?([A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*)(?![\w-])/g)) {
        const key = normName(m[2]!);
        if (!m[1] && !key.includes("-")) continue;
        if (defined.has(key)) continue;
        const role = roleForName(key);
        if (!role || light[role] !== undefined) continue;
        addRef(key);
      }
  report.undefinedReferences.push(...undef);

  // ---- the three roles a bundle must have ----
  for (const k of ["background", "foreground", "primary"]) {
    if (light[k] === undefined) {
      light[k] = base.modes.light.roles[k]!;
      warn(`no ${k} colour found; using Neutral's ${light[k]}`, { role: k });
    }
  }

  // ---- tokens: Neutral's, with what the source states ----
  const tokens = { ...base.tokens };
  const fontFrom: Partial<Record<FontSlot, string>> = {};
  if (isObj(fm.typography)) {
    for (const [name, level] of Object.entries(fm.typography)) {
      if (!isObj(level) || typeof level.fontFamily !== "string") continue;
      const slot: FontSlot | null = /^(h[1-3]|headline|display|heading|title)|title$/i.test(name)
        ? "font-heading"
        : /(code|mono)/i.test(name) ? "font-mono" : /^(body|text|paragraph)/i.test(name) ? "font-body" : null;
      const stack = slot ? fontStack(level.fontFamily, slot) : null;
      if (slot && stack && !(slot in fontFrom)) fontFrom[slot] = stack;
      if (/^body(-md)?$/i.test(name) && isCssLength(level.fontSize)) tokens["font-size-base"] = str(level.fontSize);
    }
  }
  const typeSection = findSection(sections, "Typography");
  if (typeSection) {
    for (const [slot, stack] of Object.entries(proseFonts(typeSection)) as [FontSlot, string][]) if (!(slot in fontFrom)) fontFrom[slot] = stack;
    const size = bodySize(typeSection);
    if (size && !(isObj(fm.typography) && tokens["font-size-base"] !== base.tokens["font-size-base"])) tokens["font-size-base"] = size;
  }
  Object.assign(tokens, fontFrom);
  const unserved = new Map<string, string[]>();
  for (const [slot, stack] of Object.entries(fontFrom) as [FontSlot, string][]) {
    const first = fontFamilies(stack)[0] ?? "";
    if (!fontServed(first)) unserved.set(first, [...(unserved.get(first) ?? []), slot]);
  }
  for (const [family, slots] of unserved) {
    const stack = fontFrom[slots[0] as FontSlot]!;
    const rest = fontFamilies(stack).slice(1).join(", ") || GENERIC_FOR[slots[0] as FontSlot];
    warn(`${family} (${slots.join(", ")}) is not on Google Fonts: the preview and fonts.css fall back to the rest of the stack (${rest})`, {
      font: family, tokens: slots,
    });
  }

  if (isObj(fm.spacing) && isCssLength(fm.spacing.base)) tokens["spacing-base"] = str(fm.spacing.base);
  else {
    const unit = spacingUnit(sections);
    if (unit) tokens["spacing-base"] = unit;
  }
  const radius = radiusOf(fm, sections);
  if (radius) tokens.radius = radius;

  const lib = normName(str(isObj(fm.icons) ? fm.icons.library : ""));
  return {
    name: str(fm.name).trim() || str(title).trim() || "Imported",
    modes: { light: { roles: light, unset: false }, dark: { roles: { ...light }, unset: true } },
    tokens,
    variants: base.variants,
    components: base.components,
    sidebar: base.sidebar,
    header: base.header,
    icons: (ICON_LIBRARIES as readonly string[]).includes(lib) ? { library: lib as Bundle["icons"]["library"] } : base.icons,
    custom,
    rules: [],
    prose: {},
  };
}

/** `{a.b}` references anywhere under a front-matter value. */
function braceRefs(v: unknown): string[] {
  if (typeof v === "string") return [...v.matchAll(/\{([A-Za-z0-9_.-]+)\}/g)].map((m) => m[1]!);
  if (Array.isArray(v)) return v.flatMap(braceRefs);
  if (isObj(v)) return Object.values(v).flatMap(braceRefs);
  return [];
}

function resolvePath(obj: Obj, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), obj);
}

/** The body text size a Typography section states (`**body**: … 16px`, `| Body | … | 16px |`). */
function bodySize(sec: SourceSection): string | null {
  for (const line of proseLines(sec.source)) {
    const item = /^\s*[-*+]?\s*\*\*([^*]+?):?\*\*\s*:?\s*(.*)$/.exec(line);
    const cells = /^\s*\|/.test(line) ? tableCells(line) : null;
    const label = item ? clean(item[1]!) : cells ? clean(cells[0]!) : "";
    if (!/^body(?: text| copy| md)?$/i.test(label)) continue;
    const px = /\b(\d+(?:\.\d+)?px)\b/.exec(item ? item[2]! : cells!.slice(1).join(" "));
    if (px) return px[1]!;
  }
  return null;
}

/** "Base unit: 8px" in a spacing section. */
function spacingUnit(sections: readonly SourceSection[]): string | null {
  for (const s of sections) {
    if (looseSection(s.heading) !== "Spacing") continue;
    const m = /\bbase unit\b\s*[:|]?\s*\|?\s*`?(\d+(?:\.\d+)?px)\b/i.exec(s.source);
    if (m) return m[1]!;
  }
  return null;
}

/** The radius a source gives every element ("radius-none (0px): All elements", `rounded.md`). */
function radiusOf(fm: Obj, sections: readonly SourceSection[]): string | null {
  if (isObj(fm.rounded)) {
    const r = fm.rounded;
    for (const k of ["DEFAULT", "default", "md", "base"]) if (isCssLength(r[k])) return str(r[k]);
  }
  for (const s of sections) {
    if (looseSection(s.heading) !== "Shapes") continue;
    for (const line of proseLines(s.source)) {
      if (!/\ball elements\b|\bevery (?:single )?element\b|\beverything\b/i.test(line)) continue;
      const m = /\b(\d+(?:\.\d+)?(?:px|rem))\b/.exec(line);
      if (m) return m[1]!;
    }
  }
  // Elsewhere: a sentence giving every element (or control) one radius ("`border-radius: 0` on every control").
  for (const s of sections)
    for (const line of proseLines(s.source))
      for (const sentence of line.split(/(?<=\.)\s+/)) {
        if (!/\bevery\b|\ball elements\b|\beverything\b/i.test(sentence)) continue;
        const m = /\bradius\b`?\s*[:=]?\s*`?(\d+(?:\.\d+)?)(px|rem)?\b/i.exec(sentence.replace(/`/g, ""));
        if (m) return `${m[1]}${m[2] ?? "px"}`;
      }
  return null;
}
