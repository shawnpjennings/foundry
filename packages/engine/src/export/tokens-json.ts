// tokens.json in the Design Tokens Community Group format, 2025.10 (E4 AC 3).
//
// Shape: `light` and `dark` (dark only when exported) are separate top-level groups holding the colour roles
// under `color`; the shared tokens sit in groups named after their editor section (`shape`, `elevation`,
// `type`, `space`, `opacity`) plus `layout` (sidebar width, header height) and `custom`. Every leaf has a
// `$value` and a `$type`. Values use 2025.10's object forms: a colour is `{ colorSpace, components, alpha,
// hex }`, a dimension `{ value, unit }`, a duration `{ value, unit }`, a shadow a list of shadow objects, a font
// family a list of names. Two judgment calls: an `em` dimension (tracking) keeps unit "em" although 2025.10
// lists only px and rem, because converting would change its meaning; and a shadow of `none` is written as
// one transparent zero shadow, since the format has no "none".
// Foundry data that is not a token (the Iconify prefix, the behaviors, sidebar, header and component
// settings, and custom values no token type fits) lives under `$extensions["dev.foundry"]`, the format's own
// extension mechanism: never as a token leaf.
import { dtcgColor, parseColor } from "../color.ts";
import { darkExported, orderedKeys, type DesignMdOptions } from "../designmd/export.ts";
import { GROUP_VARS, ROLE_BY_KEY, ROLE_KEYS, TOKEN_BY_KEY, TOKEN_KEYS, type Bundle } from "../schema.ts";
import { fontFamilies, isCssShadow, isCssTime, isFontStack, isNumeric } from "../values.ts";

export const DTCG_EXTENSION_KEY = "dev.foundry";

type Leaf = { $type: string; $value: unknown; $description?: string };
type Group = { [k: string]: Leaf | Group | string | undefined };

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

function dimension(v: string): { value: number; unit: string } | null {
  const s = v.trim();
  if (s === "0") return { value: 0, unit: "px" };
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(px|rem|em)$/i.exec(s);
  return m ? { value: Number(m[1]), unit: m[2]!.toLowerCase() } : null;
}

function duration(v: string): { value: number; unit: string } | null {
  const s = v.trim();
  if (s === "0") return { value: 0, unit: "ms" };
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(ms|s)$/i.exec(s);
  return m ? { value: Number(m[1]), unit: m[2]!.toLowerCase() } : null;
}

/** Top-level commas of a CSS value (not inside parentheses). */
function splitTop(v: string, sep: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of v) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth === 0 && sep.test(ch)) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter((s) => s !== "");
}

const TRANSPARENT = { colorSpace: "srgb", components: [0, 0, 0], alpha: 0, hex: "#000000" };
const ZERO = { value: 0, unit: "px" };

/** A box-shadow as DTCG shadow objects; `none` is one transparent zero shadow. Null when it does not parse. */
function shadow(v: string): unknown[] | null {
  if (v.trim() === "none") return [{ color: TRANSPARENT, offsetX: ZERO, offsetY: ZERO, blur: ZERO, spread: ZERO }];
  const out: unknown[] = [];
  for (const layer of splitTop(v, /,/)) {
    const words = splitTop(layer, /\s/);
    let inset = false;
    let color: unknown = null;
    const lengths: { value: number; unit: string }[] = [];
    for (const w of words) {
      if (w === "inset") inset = true;
      else if (dimension(w)) lengths.push(dimension(w)!);
      else if (!color && dtcgColor(w)) color = dtcgColor(w);
      else return null;
    }
    if (lengths.length < 2 || lengths.length > 4) return null;
    const [offsetX, offsetY, blur = ZERO, spread = ZERO] = lengths;
    out.push({ color: color ?? { colorSpace: "srgb", components: [0, 0, 0], alpha: 1, hex: "#000000" }, offsetX, offsetY, blur, spread, ...(inset ? { inset: true } : {}) });
  }
  return out.length ? out : null;
}

/** A value as a typed DTCG leaf, or null when no token type fits it. */
function leaf(value: string, kind?: string, description?: string): Leaf | null {
  const d = description ? { $description: description } : {};
  const v = value.trim();
  const color = kind === undefined || kind === "color" ? dtcgColor(v) : null;
  if (color) return { $type: "color", $value: color, ...d };
  if (kind === "shadow" || (kind === undefined && isCssShadow(v) && shadow(v))) {
    const s = shadow(v);
    return s ? { $type: "shadow", $value: s, ...d } : null;
  }
  if (kind === "number" || (kind === undefined && isNumeric(v))) return isNumeric(v) ? { $type: "number", $value: Number(v), ...d } : null;
  const dim = dimension(v);
  if (dim && (kind === undefined || kind === "length")) return { $type: "dimension", $value: dim, ...d };
  if (kind === undefined && isCssTime(v)) return { $type: "duration", $value: duration(v), ...d };
  if (kind === "font" || (kind === undefined && isFontStack(v) && !/\d/.test(v) && /[a-z]/i.test(v) && v.includes(","))) {
    return { $type: "fontFamily", $value: fontFamilies(v), ...d };
  }
  return null;
}

const TOKEN_GROUP: Record<string, string> = { shape: "shape", elevation: "elevation", type: "type", space: "space", behavior: "opacity" };

export function tokensJson(b: Bundle, opts: DesignMdOptions = {}): string {
  const doc: Group = {
    $description: `${str(b.name)} — design tokens exported by Foundry (DTCG 2025.10). Colour roles per mode under light and dark; shared tokens in the other groups; Foundry settings that are not tokens under $extensions.${DTCG_EXTENSION_KEY}.`,
  };
  const untyped: Record<string, string> = {};

  const colors = (roles: Record<string, string>): Group => {
    const g: Group = {};
    for (const k of orderedKeys(roles, ROLE_KEYS)) {
      const l = leaf(str(roles[k]), "color", ROLE_BY_KEY.get(k)?.label);
      if (l) g[k] = l;
      else g[k] = { $type: "color", $value: str(roles[k]), $description: `${ROLE_BY_KEY.get(k)?.label ?? k} (not a literal colour; CSS value kept as written)` };
    }
    return g;
  };
  doc.light = { color: colors(b.modes?.light?.roles ?? {}) };
  if (darkExported(b, opts)) doc.dark = { color: colors(b.modes.dark.roles ?? {}) };

  const tokens = b.tokens ?? {};
  for (const k of orderedKeys(tokens, TOKEN_KEYS)) {
    const def = TOKEN_BY_KEY.get(k);
    const group = (def && TOKEN_GROUP[def.section]) ?? "other";
    const l = leaf(str(tokens[k]), def?.kind, def?.label);
    if (!l) {
      untyped[k] = str(tokens[k]);
      continue;
    }
    ((doc[group] ??= {}) as Group)[k] = l;
  }

  const layout: Group = {};
  for (const [key, path] of Object.entries(GROUP_VARS)) {
    const [g, f] = path.split(".") as [string, string];
    const v = str((b as unknown as Record<string, Record<string, unknown>>)[g]?.[f]);
    const l = leaf(v, "length", key === "sidebar-width" ? "Rail width" : "Header height");
    if (l) layout[key] = l;
    else if (v) untyped[key] = v;
  }
  if (Object.keys(layout).length) doc.layout = layout;

  const custom: Group = {};
  for (const [k, v] of Object.entries(b.custom ?? {})) {
    const l = leaf(str(v));
    if (l) custom[k] = l;
    else untyped[k] = str(v);
  }
  if (Object.keys(custom).length) doc.custom = custom;

  const ext: Record<string, unknown> = {
    bundle: str(b.name),
    icons: { library: str(b.icons?.library) },
    variants: b.variants,
    sidebar: b.sidebar,
    header: b.header,
    components: b.components,
  };
  if (b.modes?.dark?.unset && !opts.includeUnset) ext.unset = ["dark"];
  if (Object.keys(untyped).length) ext.untyped = untyped;
  (doc as Record<string, unknown>).$extensions = { [DTCG_EXTENSION_KEY]: ext };
  return `${JSON.stringify(doc, null, 2)}\n`;
}

/** Whether a string parses as a literal colour (used by callers that sort custom tokens). */
export const isLiteralColor = (v: unknown) => !!parseColor(v);
