// INTERACTION_TABLES → CSS (K1, foundry-7dg). The catalog's per-variant, per-state behaviour is
// generated from @foundry/engine's tables (the interaction tables as data), never copied by
// hand: every cell becomes one rule, keyed on the variant attribute the theme scope carries
// (toCssVars → `data-interaction="invert"`, …) and on the element's `data-family`.
//
// Cascade, mirroring the engine's styleFor(variants, family, state):
//   1. every table's default cells, in VARIANT_KEYS order;
//   2. each state's cells, keys in styleFor's order (interaction, emphasis, labelCase, labelFont,
//      inputFont, disabled, focus), following "same as" chains.
// Every rule has the same specificity (0,3,0) — scope attributes + one family attribute, states
// inside :where() — so source order alone decides, exactly as styleFor's "later replaces earlier".
// A single forced state therefore computes to styleFor's style. When real states combine, the
// emit order below decides: active over hover, selected over disabled (a checked box stays visibly
// checked), focus last.
//
// The CSS is unlayered: it beats every layered rule (Tailwind utilities, families.css), so an
// installed component's leftover utility can never override a table cell.
import {
  INTERACTION_TABLES, VARIANT_ATTRS, VARIANT_KEYS, cssValue,
  type Cell, type Row, type State, type Style, type VariantKey,
} from "@foundry/engine";

/** styleFor's order for state cells (packages/engine/src/interaction.ts STATE_ORDER). */
export const STATE_KEY_ORDER: readonly VariantKey[] = ["interaction", "emphasis", "labelCase", "labelFont", "inputFont", "disabled", "focus"];

export type ForcedState = Exclude<State, "default">;

/** The order state rules are emitted in (later wins when real states combine). */
export const STATE_EMIT_ORDER: readonly ForcedState[] = ["hover", "active", "disabled", "selected", "focus"];

const NOT_DISABLED = ':not(:disabled, [data-disabled]:not([data-disabled="false"]), [aria-disabled="true"])';

/**
 * What puts an element in each state: the real pseudo-class or ARIA/Base UI attribute, or the
 * catalog contract's `data-force-state` (K1: "honor data-force-state=hover|active|focus|disabled|selected").
 * Disabled elements take no hover or press (INTERACTION_TABLES: "no hover transition").
 */
export const STATE_SELECTORS: Readonly<Record<ForcedState, readonly string[]>> = {
  hover: [`:hover${NOT_DISABLED}`, '[data-force-state="hover"]'],
  active: [`:active${NOT_DISABLED}`, '[data-force-state="active"]'],
  focus: [":focus-visible", ":has(> input:focus-visible)", '[data-force-state="focus"]'],
  disabled: [":disabled", '[data-disabled]:not([data-disabled="false"])', '[aria-disabled="true"]', '[data-force-state="disabled"]'],
  selected: [
    '[aria-pressed="true"]', '[aria-selected="true"]', '[aria-current]:not([aria-current="false"])',
    '[data-checked]:not([data-checked="false"])', '[data-pressed]:not([data-pressed="false"])',
    '[data-selected]:not([data-selected="false"])', '[data-force-state="selected"]',
  ],
};

/** Table pseudo-properties that are not CSS properties: the check mark / radio dot colour. */
const PSEUDO_PROPS: Readonly<Record<string, string>> = { "mark-color": "--mark-color" };

/** A row's declarations for one state: the cell, then the cells it repeats ("same as"), oldest first. */
export function cellStyle(row: Row, state: State): { style: Style; head: Cell } | null {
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
  return { style, head: chain[0]! };
}

export interface InteractionCssOptions {
  /** The theme scope's selector (the element carrying the variant attributes). */
  scope?: string;
  /** Comment each rule with its variant, row, state and source (fixture / derived / shadcn). */
  comments?: boolean;
}

// `<family>@focus` takes only that family's focus cells (a radio's ring); `<family>@rest` only its default cells (a
// button group's text cell looks like the buttons beside it but has no hover, press or focus; foundry-bst).
const familySelector = (families: readonly string[], state: State) =>
  `:is(${families.flatMap((f) => (state === "focus" ? [`[data-family~="${f}"]`, `[data-family~="${f}@focus"]`] : state === "default" ? [`[data-family~="${f}"]`, `[data-family~="${f}@rest"]`] : [`[data-family~="${f}"]`])).join(", ")})`;

function rule(scope: string, key: VariantKey, value: string, row: Row, state: State, style: Style, head: Cell, comments: boolean): string {
  const decls = Object.entries(style).map(([p, v]) => `  ${PSEUDO_PROPS[p] ?? p}: ${cssValue(v)};`);
  if (!decls.length) return "";
  const sel = `${scope}[${VARIANT_ATTRS[key]}="${value}"] ${familySelector(row.families, state)}${state === "default" ? "" : `:where(${STATE_SELECTORS[state].join(", ")})`}`;
  const note = comments ? `/* ${key}=${value} · ${row.label} · ${state} · ${head.source}${head.note ? ` — ${head.note.replace(/\*\//g, "*\\/")}` : ""} */\n` : "";
  return `${note}${sel} {\n${decls.join("\n")}\n}`;
}

/** Per-state overrides the tables do not cover; emitted after them, same specificity, so they win. */
const OVERRIDES = (scope: string) => [
  // Not while focused: the theme's focus border wins there (foundry-ut7: this rule came after the focus cells at the same
  // specificity, so a focused invalid input kept the red line where VoiceBox's double ring draws the foreground).
  `/* invalid input: the destructive line (shadcn aria-invalid), except while focused */\n${scope} [data-family~="input"][aria-invalid="true"]:where(:not(${STATE_SELECTORS.focus.join(", ")})) {\n  border-color: var(--destructive);\n}`,
  // An active or selected list item may invert (RawBlock: foreground fill, background text); its
  // secondary text follows the item's colour instead of keeping a muted colour that can vanish.
  `/* list item active / selected: secondary text follows the item's colour */\n${scope} [data-family~="list-item"]:where(${[...STATE_SELECTORS.active, ...STATE_SELECTORS.selected].join(", ")}) [data-slot="item-description"] {\n  color: inherit;\n}`,
];

/** The whole interaction stylesheet for the studio: every variant value, every family, every state. */
export function interactionCss(opts: InteractionCssOptions = {}): string {
  const scope = opts.scope ?? "[data-foundry-theme]";
  const comments = opts.comments ?? true;
  const out: string[] = [
    "/* @foundry/catalog — generated from @foundry/engine INTERACTION_TABLES (the interaction tables). Do not edit. */",
  ];
  const each = (key: VariantKey, fn: (value: string, row: Row) => void) => {
    for (const [value, rows] of Object.entries(INTERACTION_TABLES[key] as Record<string, readonly Row[]>)) for (const row of rows) fn(value, row);
  };
  for (const key of VARIANT_KEYS)
    each(key, (value, row) => {
      const c = cellStyle(row, "default");
      if (c) out.push(rule(scope, key, value, row, "default", c.style, c.head, comments));
    });
  for (const state of STATE_EMIT_ORDER)
    for (const key of STATE_KEY_ORDER)
      each(key, (value, row) => {
        const c = cellStyle(row, state);
        if (c) out.push(rule(scope, key, value, row, state, c.style, c.head, comments));
      });
  out.push(...OVERRIDES(scope));
  return out.filter(Boolean).join("\n\n") + "\n";
}
