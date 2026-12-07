// The controls panel as data (U2, foundry-1i8; U8, foundry-m1m): which control sits in which section
// and in what order, how a control reads and writes the bundle, and how what a person types becomes a
// value. Built on the engine's CONTROLS table (E1), so tiers and sections match the schema (U2 AC 2).
import {
  CONTROLS, ROLE_BY_KEY, SECTIONS, TOKEN_BY_KEY, completeRoles, fontFamilies, isCssColor, isCssLength, isCssShadow,
  isFontStack, isNumeric, type Bundle, type ControlDef, type ModeName, type RoleGroup, type Section,
} from "@foundry/engine";

export type SectionId = Section;

/** The sections in panel order (U2 AC 1), then the custom tokens (U2 AC 11). */
export const SECTION_ORDER: readonly SectionId[] = [...SECTIONS, "custom"];

export const SECTION_TITLES: Readonly<Record<SectionId, string>> = {
  color: "Color",
  type: "Type",
  shape: "Shape",
  space: "Space",
  elevation: "Elevation",
  behavior: "Behavior",
  icons: "Icons",
  sidebar: "Sidebar",
  header: "Header",
  custom: "Custom tokens",
};

/** Behavior reads as the seven variants in schema order, with the opacity amount after `disabled`. */
const BEHAVIOR_ORDER = ["interaction", "disabled", "disabled-opacity", "focus", "emphasis", "labelCase", "labelFont", "inputFont"];
/** Type: faces first, then the scale, then tracking. */
const TYPE_ORDER = ["font-heading", "font-body", "font-mono", "font-size-base", "type-ratio", "tracking-label", "tracking-button"];

const orderBy = (keys: string[]) => (a: ControlDef, b: ControlDef) => {
  const ia = keys.indexOf(a.key);
  const ib = keys.indexOf(b.key);
  return (ia < 0 ? keys.length : ia) - (ib < 0 ? keys.length : ib);
};

export const CONTROL_BY_KEY: ReadonlyMap<string, ControlDef> = new Map(CONTROLS.map((c) => [c.key, c]));

/** The schema's controls in one section, in panel order. */
export function sectionControls(section: SectionId): ControlDef[] {
  const list = CONTROLS.filter((c) => c.section === section);
  if (section === "behavior") return [...list].sort(orderBy(BEHAVIOR_ORDER));
  if (section === "type") return [...list].sort(orderBy(TYPE_ORDER));
  return list;
}

const GROUP_TITLES: Record<RoleGroup, string> = {
  surface: "Surfaces",
  text: "Text",
  brand: "Brand",
  line: "Lines",
  status: "Status",
  chart: "Chart",
  sidebar: "Rail colours",
  header: "Header colours",
  code: "Code",
};

/** The title of the group a control sits under in its section ("Surfaces", "Rail colours", "Settings"), or null. */
export function groupTitleOf(def: ControlDef): string | null {
  if (def.section !== "color" && def.section !== "sidebar" && def.section !== "header") return null;
  return def.kind === "color" ? GROUP_TITLES[ROLE_BY_KEY.get(def.key)!.group] : "Settings";
}

// ---------------------------------------------------------------------------------------------------
// Finding a control by name (foundry-h7r): the controls search
// ---------------------------------------------------------------------------------------------------

/** Words a person may use for a control that its label and key do not carry (the walks' words, the PRD's). */
const ALSO_CALLED: Readonly<Record<string, string>> = {
  interaction: "hover style invert shift accent",
  disabled: "disabled style muted fill",
  "disabled-opacity": "disabled",
  focus: "focus style ring double border grow",
  emphasis: "emphasis style shadow heavy border accent top bottom",
  labelCase: "uppercase capitals label",
  labelFont: "label font heading body",
  inputFont: "input font mono",
  radius: "corners rounding round rounded",
  "bw-thin": "border width line hairline",
  "bw-default": "border width line stroke",
  "bw-heavy": "border width line thick",
  background: "page background canvas",
  primary: "brand primary button accent",
  icons: "icon set library lucide tabler phosphor none iconify",
  "sidebar-menu": "rail menu style solid translucent inverted",
  "sidebar-menu-accent": "rail menu accent subtle bold",
  "sidebar-width": "rail width",
  "header-sticky": "page header sticky scrolls",
  "header-height": "page header height",
  "font-heading": "typeface family display",
  "font-body": "typeface family text",
  "font-mono": "typeface family code monospace",
  "spacing-base": "spacing space unit",
  density: "density spacing compact",
  "font-size-base": "font size text size",
  "type-ratio": "type scale ratio",
};

const haystacks = new Map<string, string>();
/** Everything a control can be found by: label, key, section, group and its other names. */
function haystack(def: ControlDef): string {
  let h = haystacks.get(def.key);
  if (h === undefined) {
    h = [def.label, def.key, def.key.replace(/-/g, " "), SECTION_TITLES[def.section], groupTitleOf(def) ?? "", ALSO_CALLED[def.key] ?? "", def.tier].join(" ").toLowerCase();
    haystacks.set(def.key, h);
  }
  return h;
}

/** The words of a query, lower-cased; a match needs every one of them. */
export const queryWords = (query: string) => query.toLowerCase().split(/[\s,]+/).map((w) => w.replace(/^#/, "")).filter(Boolean);

/** Does `text` hold every word of the query? */
export const matchesWords = (words: readonly string[], text: string) => {
  const t = text.toLowerCase();
  return words.every((w) => t.includes(w));
};

/** The schema controls a query finds, by key (every control when the query is empty). */
export function searchControls(query: string): ReadonlySet<string> | null {
  const words = queryWords(query);
  if (!words.length) return null;
  return new Set(CONTROLS.filter((c) => matchesWords(words, haystack(c))).map((c) => c.key));
}

/**
 * The control a query means most (Enter in the search goes there): the label itself, then a label that starts with
 * it, the key itself, a label word that starts with it, then any match in panel order. "hover" is Hover, not Hover
 * Surface; "canvas" is Canvas.
 */
export function bestControl(query: string): string | null {
  const q = query.trim().toLowerCase().replace(/^#/, "");
  const hits = searchControls(query);
  if (!q || !hits?.size) return null;
  const score = (c: ControlDef) => {
    const label = c.label.toLowerCase();
    if (label === q) return 6;
    if (c.key === q) return 5;
    if (label.startsWith(q)) return 4;
    if (label.split(/\s+/).some((w) => w.startsWith(q))) return 3;
    if (c.key.startsWith(q)) return 2;
    return 1;
  };
  let best: ControlDef | null = null;
  for (const id of SECTION_ORDER)
    for (const c of id === "custom" ? [] : sectionControls(id)) {
      if (!hits.has(c.key)) continue;
      if (!best || score(c) > score(best)) best = c;
    }
  return best?.key ?? null;
}

/**
 * Where a section's controls show in the preview (foundry-h7r: see a control and its effect together): the kitchen
 * sink section to bring into view. The sidebar and page header live on the composed pages.
 */
export const SECTION_PREVIEW: Readonly<Partial<Record<SectionId, { id: string; title: string }>>> = {
  color: { id: "surfaces", title: "Surfaces" },
  type: { id: "type", title: "Type" },
  shape: { id: "actions", title: "Actions" },
  space: { id: "forms", title: "Forms" },
  elevation: { id: "surfaces", title: "Surfaces" },
  behavior: { id: "actions", title: "Actions" },
  icons: { id: "actions", title: "Actions" },
  sidebar: { id: "pages", title: "Pages" },
  header: { id: "pages", title: "Pages" },
};

// ---------------------------------------------------------------------------------------------------
// Stepping a value with the arrow keys (foundry-clx: the row is one tab stop; Up and Down step its field)
// ---------------------------------------------------------------------------------------------------

const STEP_NUMBER = /^\s*(-?\d*\.?\d+)\s*(px|rem|em|%)?\s*$/i;

/** A length or number one step up or down (Shift: ten steps), within the token's range; null when it is not a plain number. */
export function stepScalar(def: Pick<ControlDef, "key" | "kind">, text: string, dir: 1 | -1, big: boolean): string | null {
  if (def.kind !== "length" && def.kind !== "number") return null;
  const m = STEP_NUMBER.exec(String(text ?? ""));
  if (!m) return null;
  const n = parseFloat(m[1]!);
  const unit = (m[2] ?? "").toLowerCase();
  const token = TOKEN_BY_KEY.get(def.key);
  const unitStep = def.kind === "number" ? ((token?.max ?? Infinity) <= 4 ? 0.05 : 1) : unit === "rem" || unit === "em" ? 0.125 : 1;
  let next = n + dir * unitStep * (big ? 10 : 1);
  if (def.kind === "length") next = Math.max(0, next);
  if (token?.min !== undefined) next = Math.max(token.min, next);
  if (token?.max !== undefined) next = Math.min(token.max, next);
  const out = String(Number(next.toFixed(4)));
  return def.kind === "length" ? `${out}${unit || "px"}` : out;
}

/**
 * Whether a control differs from the bundle as opened, in the modes an edit reaches (reset has something to put back;
 * foundry-clx makes reset a tab stop only then).
 */
export function controlEdited(bundle: Bundle, base: Bundle, def: ControlDef, modes: readonly ModeName[]): boolean {
  if (def.kind !== "color") return readControl(bundle, def, "light") !== readControl(base, def, "light");
  return modes.some((m) => readControl(bundle, def, m) !== readControl(base, def, m));
}

/** A section's controls in labelled groups: colour roles by role group, then the section's settings. */
export function sectionGroups(section: SectionId): { title: string | null; controls: ControlDef[] }[] {
  const list = sectionControls(section);
  if (section !== "color" && section !== "sidebar" && section !== "header") return [{ title: null, controls: list }];
  const groups: { title: string | null; controls: ControlDef[] }[] = [];
  for (const c of list) {
    const g = c.kind === "color" ? GROUP_TITLES[ROLE_BY_KEY.get(c.key)!.group] : "Settings";
    const last = groups[groups.length - 1];
    if (last && last.title === g) last.controls.push(c);
    else groups.push({ title: g, controls: [c] });
  }
  return groups;
}

// ---------------------------------------------------------------------------------------------------
// Reading and writing the bundle
// ---------------------------------------------------------------------------------------------------

type Obj = Record<string, unknown>;

function getAt(obj: unknown, path: readonly string[]): unknown {
  let o = obj;
  for (const k of path) {
    if (!o || typeof o !== "object") return undefined;
    o = (o as Obj)[k];
  }
  return o;
}

/** A copy of `obj` with `path` set to `value` (deleted when undefined), sharing everything else. */
export function setAt<T>(obj: T, path: readonly string[], value: unknown): T {
  const [head, ...rest] = path;
  if (head === undefined) return value as T;
  const src = (obj && typeof obj === "object" ? obj : {}) as Obj;
  const next: Obj = { ...src };
  if (rest.length === 0) {
    if (value === undefined) delete next[head];
    else next[head] = value;
  } else {
    next[head] = setAt(src[head], rest, value);
  }
  return next as T;
}

/** Where a control's value lives, as a path from the bundle root, for one mode. */
export function controlPath(def: ControlDef, mode: ModeName): string[] {
  const parts = def.path.split(".");
  return parts[0] === "roles" ? ["modes", mode, "roles", ...parts.slice(1)] : parts;
}

/**
 * A control's value as the panel shows it (roles as the pane shows them, fallbacks filled). A pane shows its own
 * mode's roles; an unset mode's are the undesigned copy it stores (R2).
 */
export function readControl(bundle: Bundle, def: ControlDef, mode: ModeName): string {
  if (def.kind === "color") {
    const roles = bundle.modes?.[mode]?.roles ?? {};
    return roles[def.key] ?? completeRoles(roles)[def.key] ?? "";
  }
  const v = getAt(bundle, controlPath(def, mode));
  return v === undefined || v === null ? "" : String(v);
}

/** The bundle with a control set in the given modes (colour roles are per mode; the rest is shared). */
export function writeControl(bundle: Bundle, def: ControlDef, value: string, modes: readonly ModeName[]): Bundle {
  const typed: unknown = def.kind === "boolean" ? value === "true" : value;
  if (def.kind !== "color") return setAt(bundle, controlPath(def, "light"), typed);
  return modes.reduce((b, m) => setAt(b, controlPath(def, m), typed), bundle);
}

/**
 * The bundle with a control put back to `base`'s value in the given modes. A role whose base mode was
 * an undesigned copy goes back to the value that copy held (and showed); a value `base` did not have is removed.
 */
export function resetControl(bundle: Bundle, base: Bundle, def: ControlDef, modes: readonly ModeName[]): Bundle {
  if (def.kind !== "color") return setAt(bundle, controlPath(def, "light"), getAt(base, controlPath(def, "light")));
  return modes.reduce((b, m) => setAt(b, controlPath(def, m), getAt(base, controlPath(def, m))), bundle);
}

/** Custom tokens (U2 AC 11): shared by both modes, emitted as `--<key>`. */
export function writeCustom(bundle: Bundle, key: string, value: string | undefined): Bundle {
  return setAt(bundle, ["custom", key], value);
}

export function resetCustom(bundle: Bundle, base: Bundle, key: string): Bundle {
  return setAt(bundle, ["custom", key], base.custom?.[key]);
}

// ---------------------------------------------------------------------------------------------------
// What a person types into a scalar or font field
// ---------------------------------------------------------------------------------------------------

export type Parsed = { ok: true; value: string } | { ok: false; reason: string };

const BARE_NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

/** A scalar field's text as the value to store, or why it cannot be. */
export function parseScalar(def: Pick<ControlDef, "key" | "kind">, text: string): Parsed {
  const t = String(text ?? "").trim();
  if (!t) return { ok: false, reason: "Empty." };
  switch (def.kind) {
    case "length": {
      if (BARE_NUMBER.test(t)) return parseFloat(t) < 0 ? { ok: false, reason: "No negative lengths." } : { ok: true, value: `${parseFloat(t)}px` };
      return isCssLength(t) ? { ok: true, value: t } : { ok: false, reason: "Not a length (12px, 0.75rem, …)." };
    }
    case "number": {
      if (!isNumeric(t)) return { ok: false, reason: "Not a number." };
      const n = parseFloat(t);
      const token = TOKEN_BY_KEY.get(def.key);
      if (token?.min !== undefined && n < token.min) return { ok: false, reason: `At least ${token.min}.` };
      if (token?.max !== undefined && n > token.max) return { ok: false, reason: `At most ${token.max}.` };
      return { ok: true, value: String(n) };
    }
    case "shadow":
      return isCssShadow(t) ? { ok: true, value: t } : { ok: false, reason: "Not a box-shadow (or none)." };
    default:
      return { ok: true, value: t };
  }
}

/** A custom token's text: a colour or any declaration-safe value. */
export function parseCustom(text: string): Parsed {
  const t = String(text ?? "").trim();
  if (!t) return { ok: false, reason: "Empty." };
  if (/[;{}<>]/.test(t)) return { ok: false, reason: "Not a single CSS value." };
  return { ok: true, value: t };
}

export const isColorValue = (v: string) => isCssColor(v);

// ---------------------------------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------------------------------

const GENERIC = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace",
  "ui-rounded", "math", "emoji", "fangsong",
]);
export const isGenericFamily = (f: string) => GENERIC.has(f.trim().toLowerCase());

const quote = (f: string) => (isGenericFamily(f) || /^[A-Za-z-]+$/.test(f) ? f : `'${f.replace(/'/g, "")}'`);

/** The families a font key falls back to when its stack names none of its own. */
const GENERIC_FOR: Record<string, string> = { "font-heading": "sans-serif", "font-body": "sans-serif", "font-mono": "monospace" };

/**
 * A font field's text as a stack. A single family replaces the first family of the current stack and
 * keeps its fallbacks ("Archivo Black" on "Geist, ui-sans-serif, sans-serif" → "'Archivo Black',
 * ui-sans-serif, sans-serif"); a comma-separated list is taken as the whole stack.
 */
export function fontStackFrom(key: string, text: string, current: string): Parsed {
  const t = String(text ?? "").trim();
  if (!t) return { ok: false, reason: "Name a font family." };
  if (t.includes(",")) return isFontStack(t) ? { ok: true, value: t } : { ok: false, reason: "Not a font stack." };
  if (/[;{}<>"]/.test(t)) return { ok: false, reason: "Not a font family name." };
  const family = t.replace(/^'(.*)'$/, "$1").trim();
  const tail = fontFamilies(current).slice(1);
  const generic = GENERIC_FOR[key] ?? "sans-serif";
  const rest = tail.some(isGenericFamily) ? tail : [...tail, generic];
  return { ok: true, value: [family, ...rest].map(quote).join(", ") };
}

/** A stack with some families taken out (a font that failed to load falls back to the rest). */
export function withoutFamilies(stack: string, drop: ReadonlySet<string>): string {
  const keep = fontFamilies(stack).filter((f) => !drop.has(f.toLowerCase()));
  return keep.map(quote).join(", ");
}

export const FONT_KEYS = ["font-heading", "font-body", "font-mono"] as const;

/** The bundle as the preview renders it: families that failed to load are left out of their stacks. */
export function withFailedFontsDropped(bundle: Bundle, failed: ReadonlySet<string>): Bundle {
  if (!failed.size) return bundle;
  let tokens = bundle.tokens;
  for (const k of FONT_KEYS) {
    const stack = tokens[k];
    if (!stack) continue;
    const kept = withoutFamilies(stack, failed);
    if (kept !== stack) tokens = { ...tokens, [k]: kept || GENERIC_FOR[k] || "sans-serif" };
  }
  return tokens === bundle.tokens ? bundle : { ...bundle, tokens };
}
