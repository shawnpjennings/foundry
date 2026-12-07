// The registry items' CSS (E7 AC 1, PRD R6 "variants are baked, not attributed", #1): the studio's look for a
// component, compiled for one bundle's variant values into plain rules that select on classes, never on a
// `data-*` attribute.
//
// Two sources, the same two the studio uses:
//   1. INTERACTION_TABLES (the per-variant, per-state behaviour; packages/catalog/src/lib/interaction-css.ts in
//      the studio). The studio emits every variant value keyed on the scope's variant attribute; here only the
//      bundle's chosen value is kept and the attribute disappears. Rules are unlayered, as in the studio, so no
//      leftover utility can override a table cell; they all have one class of specificity (0,1,0) and keep the
//      studio's emit order (defaults in VARIANT_KEYS order, then hover, active, disabled, selected, focus), so
//      the cascade is the studio's cascade.
//   2. packages/catalog/src/styles/families.css (the resting look, @layer components in both places), read from
//      the catalog's source text and rewritten selector by selector.
//
// Hooks: a component element carries `slot-<data-slot>` and `family-<family>` classes (and `variant-<v>` where
// the resting look depends on the variant); ./transform.ts adds them to the exported source. Base UI's own state
// attributes become their ARIA or native equivalents (`:disabled`, `[aria-disabled]`, `[aria-checked]`,
// `[aria-pressed]`); the few with none (the tooltip arrow's `data-side`, a select item's `data-highlighted`) are
// compiled into Tailwind classes on that element instead (Base UI's attribute, read by the component's own
// utilities, as stock shadcn components do), so the item's `css` never selects on `data-*`.
import { INTERACTION_TABLES, cssValue, type Cell, type Family, type Row, type State, type Style } from "../interaction.ts";
import { VARIANT_KEYS, type Variants, type VariantKey } from "../schema.ts";

export const slotClass = (slot: string) => `slot-${slot}`;
export const familyClass = (family: string) => `family-${family}`;
/** `data-family="radio@focus"` in the studio: the element takes only that family's focus cells. */
export const familyFocusClass = (family: string) => `family-focus-${family}`;
/** `data-family="button-secondary@rest"` in the studio: the element takes only that family's default cells (foundry-bst). */
export const familyRestClass = (family: string) => `family-rest-${family}`;
export const variantClass = (variant: string) => `variant-${variant}`;

type ForcedState = Exclude<State, "default">;

const NOT_DISABLED = ':not(:disabled, [aria-disabled="true"])';
const ACTIVE = [`:active${NOT_DISABLED}`];
const SELECTED = ['[aria-pressed="true"]', '[aria-selected="true"]', '[aria-current]:not([aria-current="false"])', '[aria-checked="true"]'];

/**
 * What puts an exported element in each state: the studio's STATE_SELECTORS (lib/interaction-css.ts) without
 * `data-force-state` (a studio-only switch) and with Base UI's data attributes replaced by what Base UI also
 * sets: `disabled` / `aria-disabled` and `aria-checked` / `aria-pressed` (probed on @base-ui/react 1.8.0).
 */
export const EXPORT_STATE_SELECTORS: Readonly<Record<ForcedState, readonly string[]>> = {
  hover: [`:hover${NOT_DISABLED}`],
  active: ACTIVE,
  focus: [":focus-visible", ":has(> input:focus-visible)"],
  disabled: [":disabled", '[aria-disabled="true"]'],
  selected: SELECTED,
};

/** styleFor's order for state cells (interaction.ts STATE_ORDER; interaction-css.ts STATE_KEY_ORDER). */
const STATE_KEY_ORDER: readonly VariantKey[] = ["interaction", "emphasis", "labelCase", "labelFont", "inputFont", "disabled", "focus"];
/** The studio's emit order for states (interaction-css.ts STATE_EMIT_ORDER): later wins when states combine. */
export const STATE_EMIT_ORDER: readonly ForcedState[] = ["hover", "active", "disabled", "selected", "focus"];

/** Table pseudo-properties: the check mark / radio dot colour is a custom property families.css reads. */
const PSEUDO_PROPS: Readonly<Record<string, string>> = { "mark-color": "--mark-color" };

export type Decls = Record<string, string>;
export type CssObject = Record<string, unknown>;

/** A row's declarations for one state: the cell, then the cells it repeats ("same as"), oldest first. */
function cellStyle(row: Row, state: State): Style | null {
  const chain: Cell[] = [];
  const seen = new Set<State>();
  let st: State | undefined = state;
  while (st && !seen.has(st)) {
    const c: Cell | undefined = row.states[st];
    if (!c) break;
    chain.push(c);
    seen.add(st);
    st = c.sameAs;
  }
  if (!chain.length) return null;
  const style: Style = {};
  for (const c of [...chain].reverse())
    for (const [prop, v] of Object.entries(c.set)) {
      delete style[prop];
      style[prop] = v;
    }
  return style;
}

const rowsFor = (variants: Variants, key: VariantKey, family: Family) =>
  ((INTERACTION_TABLES[key] as Record<string, readonly Row[]>)[String(variants[key])] ?? []).filter((r) => r.families.includes(family));

/**
 * One family's table rules for the bundle's variants, in cascade order: `[selector, declarations]`. Consecutive
 * rows for the same state are merged into one rule (same selector, adjacent in the studio's order, so merging
 * keeps the cascade).
 */
export function familyRules(variants: Variants, family: Family): [string, Decls][] {
  const out: [string, Decls][] = [];
  for (const state of ["default", ...STATE_EMIT_ORDER] as State[]) {
    const keys = state === "default" ? VARIANT_KEYS : STATE_KEY_ORDER;
    const merged: Style = {};
    for (const key of keys)
      for (const row of rowsFor(variants, key, family)) {
        const s = cellStyle(row, state);
        if (!s) continue;
        for (const [p, v] of Object.entries(s)) {
          delete merged[p];
          merged[p] = v;
        }
      }
    const entries = Object.entries(merged);
    if (!entries.length) continue;
    const base =
      state === "focus" ? `:is(.${familyClass(family)}, .${familyFocusClass(family)})`
      : state === "default" ? `:is(.${familyClass(family)}, .${familyRestClass(family)})`
      : `.${familyClass(family)}`;
    const selector = state === "default" ? base : `${base}:where(${EXPORT_STATE_SELECTORS[state].join(", ")})`;
    out.push([selector, Object.fromEntries(entries.map(([p, v]) => [PSEUDO_PROPS[p] ?? p, cssValue(v)]))]);
  }
  return out;
}

/**
 * The studio's per-state overrides (packages/catalog/src/lib/interaction-css.ts OVERRIDES), exported: emitted
 * after the tables, same specificity, so they win. Keyed by the family they belong to.
 */
export function overrideRules(): { family: Family; slot?: string; selector: string; decls: Decls }[] {
  return [
    // invalid input: the destructive line (shadcn aria-invalid), except while focused: the theme's focus border wins
    // there (foundry-ut7)
    { family: "input", selector: `.${familyClass("input")}[aria-invalid="true"]:where(:not(${EXPORT_STATE_SELECTORS.focus.join(", ")}))`, decls: { "border-color": "var(--destructive)" } },
    // list item active / selected: secondary text follows the item's colour
    {
      family: "list-item",
      slot: "item-description",
      selector: `.${familyClass("list-item")}:where(${[...ACTIVE, ...SELECTED].join(", ")}) .${slotClass("item-description")}`,
      decls: { color: "inherit" },
    },
  ];
}

// ---------------------------------------------------------------------------------------------------------------
// families.css → exported rules
// ---------------------------------------------------------------------------------------------------------------

export interface RestingRule {
  selector: string;
  decls: Decls;
  /** Hooks the selector names (slot-*, family-*, variant-*), to pick the rules an item needs. */
  slots: string[];
  families: string[];
}

export interface RestingLook {
  /** Rules for `@layer components`, in source order. */
  rules: RestingRule[];
  /** Tailwind classes for rules keyed on a Base UI attribute with no ARIA equivalent, per data-slot. */
  slotClasses: Record<string, string[]>;
  /** Slots whose resting look depends on `data-variant` (they get a `variant-<v>` class). */
  variantSlots: string[];
  /** Every data-slot the resting look or the overrides select on. */
  slots: string[];
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Split on commas that are not inside parentheses or brackets. */
export function splitTop(s: string, sep = ","): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = "";
  let cur = "";
  for (const ch of s) {
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    if (!quote && depth === 0 && ch === sep) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

/** The `@layer components { … }` body of families.css as `[selectorList, declarations]` pairs. */
function parseLayer(css: string): [string, Decls][] {
  const text = stripComments(css);
  const open = text.indexOf("@layer components");
  if (open < 0) throw new Error("families.css: no @layer components block");
  const bodyStart = text.indexOf("{", open) + 1;
  let depth = 1;
  let i = bodyStart;
  for (; i < text.length && depth > 0; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") depth--;
  }
  const body = text.slice(bodyStart, i - 1);
  const rules: [string, Decls][] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    const decls: Decls = {};
    for (const d of splitTop(m[2]!, ";")) {
      const c = d.indexOf(":");
      if (c < 0) continue;
      decls[d.slice(0, c).trim()] = d.slice(c + 1).trim();
    }
    rules.push([m[1]!.trim().replace(/\s+/g, " "), decls]);
  }
  return rules;
}

const ATTR = /\[data-([a-z-]+)(?:(~?=)"([^"]*)")?\]/g;

/** A Tailwind arbitrary-property class: `data-[side=top]:[bottom:calc(var(--x)_/_-2)]`. */
function tailwindClass(variant: string, prop: string, value: string): string {
  return `${variant}:[${prop}:${value.replace(/\s+/g, "_")}]`;
}

/**
 * Rewrite one compound selector of families.css. Returns a class-based selector, or Tailwind classes for the
 * slot when it depends on a Base UI attribute without an ARIA equivalent, or null when the rule has no meaning
 * outside the studio (the icon-library switch, compiled into the source instead).
 */
function rewriteSelector(
  sel: string,
  decls: Decls,
): { selector: string; slots: string[]; families: string[]; variants: string[] } | { slot: string; classes: string[] } | null {
  if (/\[data-(icons|foundry-icon)/.test(sel)) return null; // icons: compiled into the source (transform.ts)
  if (/\[data-foundry-theme\]/.test(sel)) return null; // the studio's theme scope only (an exported component carries its hooks as classes)
  // A Base UI attribute with no ARIA equivalent: Tailwind classes on the slot's element.
  const tw = /^\[data-slot="([^"]+)"\](?:\[data-(side|highlighted)(?:="([^"]*)")?\]|:is\((.*)\))$/.exec(sel);
  if (tw && (tw[2] || (tw[4] && /^\s*\[data-(side|highlighted)/.test(tw[4])))) {
    const alts = tw[2] ? [{ name: tw[2], value: tw[3] }] : splitTop(tw[4]!).map((a) => {
      const m = /^\[data-([a-z-]+)(?:="([^"]*)")?\]$/.exec(a);
      if (!m) throw new Error(`families.css: cannot compile "${sel}"`);
      return { name: m[1]!, value: m[2] };
    });
    const classes: string[] = [];
    for (const a of alts) {
      const variant = a.value === undefined ? `data-${a.name}` : `data-[${a.name}=${a.value}]`;
      for (const [p, v] of Object.entries(decls)) classes.push(tailwindClass(variant, p, v));
    }
    return { slot: tw[1]!, classes };
  }
  const slots: string[] = [];
  const families: string[] = [];
  const variants: string[] = [];
  // :is(a, b) lists: drop the studio-only data-force-state entries.
  let s = sel.replace(/:is\(([^()]*)\)/g, (_, list: string) => {
    const kept = splitTop(list).filter((x) => !/^\[data-force-state/.test(x));
    return kept.length === 1 && !/[\s>+~]/.test(kept[0]!) ? kept[0]! : `:is(${kept.join(", ")})`;
  });
  s = s.replace(ATTR, (whole, name: string, op: string | undefined, value: string | undefined) => {
    if (name === "slot" && op === "=") {
      slots.push(value!);
      return `.${slotClass(value!)}`;
    }
    if (name === "family" && op === "~=") {
      families.push(value!);
      return `.${familyClass(value!)}`;
    }
    if (name === "variant" && op === "=") {
      variants.push(value!);
      return `.${variantClass(value!)}`;
    }
    // Base UI state attributes → what Base UI also sets (probed on @base-ui/react 1.8.0): disabled roots carry
    // `disabled` or `aria-disabled`, and a slider's control holds its thumbs' disabled range inputs; a checked
    // switch / checkbox root carries aria-checked, and its thumb or indicator is that root's child.
    if (name === "disabled" && !op) return ':is(:disabled, [aria-disabled="true"], :has(input:disabled))';
    if (name === "checked" && !op) return ':is([aria-checked="true"], [aria-checked="true"] > *)';
    throw new Error(`families.css: cannot compile the attribute ${whole} in "${sel}"`);
  });
  if (/\[data-/.test(s)) throw new Error(`families.css: "${sel}" still selects on data-* after compiling: "${s}"`);
  return { selector: s, slots, families, variants };
}

let restingCache: { css: string; look: RestingLook } | undefined;

/** families.css compiled for export (see the file comment). Pure function of the stylesheet text. */
export function restingLook(familiesCss: string): RestingLook {
  if (restingCache?.css === familiesCss) return restingCache.look;
  const rules: RestingRule[] = [];
  const slotClasses: Record<string, string[]> = {};
  const variantSlots = new Set<string>();
  const allSlots = new Set<string>();
  for (const [list, decls] of parseLayer(familiesCss)) {
    const kept: { selector: string; slots: string[]; families: string[] }[] = [];
    for (const sel of splitTop(list)) {
      const r = rewriteSelector(sel, decls);
      if (!r) continue;
      if ("classes" in r) {
        (slotClasses[r.slot] ??= []).push(...r.classes);
        allSlots.add(r.slot);
        continue;
      }
      if (r.variants.length) for (const sl of r.slots) variantSlots.add(sl);
      for (const sl of r.slots) allSlots.add(sl);
      kept.push(r);
    }
    if (!kept.length) continue;
    rules.push({
      selector: kept.map((k) => k.selector).join(", "),
      decls,
      slots: [...new Set(kept.flatMap((k) => k.slots))],
      families: [...new Set(kept.flatMap((k) => k.families))],
    });
  }
  for (const o of overrideRules()) if (o.slot) allSlots.add(o.slot);
  const look = { rules, slotClasses, variantSlots: [...variantSlots], slots: [...allSlots] };
  restingCache = { css: familiesCss, look };
  return look;
}

/**
 * A focus ring drawn with box-shadow (the double-ring focus) appears at once in the export. families.css transitions
 * box-shadow for 150 ms, so the ring would fade in: someone tabbing fast sees no focus for a beat, and W-export's walk
 * reads the style the moment focus lands. A transition takes the timing of the state it enters, so leaving focus
 * still fades. Only the timing changes; the table's declarations (familyRules) are untouched. The studio's preview
 * (packages/catalog) still fades the ring in.
 */
export function withFocusTiming(selector: string, decls: Decls): Decls {
  const focus = EXPORT_STATE_SELECTORS.focus.join(", ");
  return selector.endsWith(`:where(${focus})`) && "box-shadow" in decls ? { ...decls, "transition-duration": "0s" } : decls;
}

/**
 * The `css` object of one registry item (shadcn's registry-item `css`): the resting-look rules that name one of
 * the item's slots or families inside `@layer components`, then each family's table rules and overrides.
 */
export function itemCss(variants: Variants, look: RestingLook, hooks: { slots: Set<string>; families: Set<string> }): CssObject {
  const out: CssObject = {};
  const layer: Record<string, Decls> = {};
  for (const r of look.rules)
    if (r.slots.some((s) => hooks.slots.has(s)) || r.families.some((f) => hooks.families.has(f))) layer[r.selector] = { ...r.decls };
  if (Object.keys(layer).length) out["@layer components"] = layer;
  const families = [...hooks.families].filter((f): f is Family => (INTERACTION_FAMILY_SET as Set<string>).has(f));
  for (const f of families) for (const [sel, decls] of familyRules(variants, f)) out[sel] = withFocusTiming(sel, decls);
  for (const o of overrideRules()) if (hooks.families.has(o.family)) out[o.selector] = o.decls;
  return out;
}

const INTERACTION_FAMILY_SET = new Set<string>(
  Object.values(INTERACTION_TABLES).flatMap((byValue) => Object.values(byValue as Record<string, readonly Row[]>).flatMap((rows) => rows.flatMap((r) => r.families))),
);
