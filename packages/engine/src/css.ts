// toCssVars — the bundle as CSS custom properties plus variant attributes, for one mode (E1 AC 5, 6, 9).
// The studio sets `vars` on a preview scope element and `attrs` on the same element. Exports compile
// the variants into component CSS instead (R6 #1), so `attrs` never leaves the studio.
import {
  GROUP_VARS, ROLE_KEYS, TOKEN_KEYS, VARIANT_KEYS,
  type Bundle, type ModeName, type VariantKey,
} from "./schema.ts";

/** Variant key → the data attribute that carries it (`labelCase` → `data-label-case`). */
export const VARIANT_ATTRS: Readonly<Record<VariantKey, string>> = Object.fromEntries(
  VARIANT_KEYS.map((k) => [k, `data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`]),
) as Record<VariantKey, string>;

/** Non-variant switches that the preview also reads from attributes. */
export const SETTING_ATTRS = {
  icons: "data-icons",
  sidebarMenu: "data-sidebar-menu",
  sidebarMenuAccent: "data-sidebar-menu-accent",
  headerSticky: "data-header-sticky",
} as const;

export interface CssVars {
  /** `["--<key>", value]` for every defined role of the mode, every token, the group sizes and every custom token. */
  vars: [string, string][];
  /** Variant and setting attributes: `{ "data-interaction": "invert", …, "data-icons": "lucide" }`. */
  attrs: Record<string, string>;
}

const filled = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** Ordered keys: the schema's order first, then anything else in the record's own order. */
function ordered(rec: Record<string, unknown>, known: readonly string[]): string[] {
  const own = Object.keys(rec);
  const set = new Set(own);
  return [...known.filter((k) => set.has(k)), ...own.filter((k) => !known.includes(k))];
}

export function toCssVars(bundle: Bundle, mode: ModeName): CssVars {
  const vars: [string, string][] = [];
  const seen = new Set<string>();
  const push = (key: string, value: unknown) => {
    const name = `--${key}`;
    if (!filled(value) || seen.has(name)) return;
    seen.add(name);
    vars.push([name, value.trim()]);
  };

  const roles = bundle.modes?.[mode]?.roles ?? {};
  for (const k of ordered(roles, ROLE_KEYS)) push(k, roles[k]);
  const tokens = bundle.tokens ?? {};
  for (const k of ordered(tokens, TOKEN_KEYS)) push(k, tokens[k]);
  for (const [key, path] of Object.entries(GROUP_VARS)) push(key, at(bundle, path));
  const custom = bundle.custom ?? {};
  for (const k of Object.keys(custom)) push(k, custom[k]);

  const attrs: Record<string, string> = {};
  for (const k of VARIANT_KEYS) {
    const v = bundle.variants?.[k];
    if (filled(v)) attrs[VARIANT_ATTRS[k]] = v;
  }
  if (filled(bundle.icons?.library)) attrs[SETTING_ATTRS.icons] = bundle.icons.library;
  if (filled(bundle.sidebar?.menu)) attrs[SETTING_ATTRS.sidebarMenu] = bundle.sidebar.menu;
  if (filled(bundle.sidebar?.menuAccent)) attrs[SETTING_ATTRS.sidebarMenuAccent] = bundle.sidebar.menuAccent;
  if (typeof bundle.header?.sticky === "boolean") attrs[SETTING_ATTRS.headerSticky] = String(bundle.header.sticky);

  return { vars, attrs };
}

/** `vars` as declarations: `--background: #FFFFFF;` one per line, for a style block or a scope's cssText. */
export function cssDeclarations(vars: [string, string][], indent = ""): string {
  return vars.map(([k, v]) => `${indent}${k}: ${v};`).join("\n");
}

function at(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}
