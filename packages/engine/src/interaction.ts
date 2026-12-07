// the interaction tables as data (E1, PLAN phase 1: "interaction tables as data").
// Decision D-B: a variant is a global switch whose meaning is defined per component family and
// per state. Each variant value maps to rows; a row names the families it covers and, per state, the
// declarations that state sets on top of the family's default. Sources are kept per cell:
//   fixture    — taken from the fixture (binding for the critic and the locked specs)
//   derived    — the table's generalization (the critic compares it to the fixture prose instead)
//   shadcn     — shadcn stock behavior (Neutral)
//   none-given — the table records that the fixture gives nothing for this state
// Read by the catalog (K1 CSS), the contrast engine (E5 state pairs), the page audit (E8 --states),
// the registry exporter (E7, variants compiled into CSS) and the critic.
//
// Values: a string is a literal CSS value; { role } / { token } are `var(--key)`; { custom, fallback }
// is `var(--key, <fallback>)`; { darken } is the table's darken(x) = color-mix(in oklch, x, black 12%);
// { alpha, pct } is "x at pct%" = color-mix(in oklch, x pct%, transparent); { tpl } is a template whose
// `{key}` placeholders are roles or tokens. `mark-color` is the check mark / radio dot colour.
import { VARIANT_KEYS, type Bundle, type ModeName, type Variants, type VariantKey } from "./schema.ts";

export const STATES = ["default", "hover", "active", "focus", "disabled", "selected"] as const;
export type State = (typeof STATES)[number];

/** Families with table rows. Ids match the catalog's `foundry-cmp-<family>` (CONTRACT § Studio). */
export const FAMILIES = [
  "button-primary", "button-secondary", "button-ghost", "button-destructive",
  "card", "card-elevated", "input", "list-item", "chip-filter", "chip-status",
  "checkbox", "radio", "nav-item", "label",
] as const;
export type Family = (typeof FAMILIES)[number];

export type Source = "fixture" | "derived" | "shadcn" | "none-given";

export type Value =
  | string
  | { role: string }
  | { token: string }
  | { custom: string; fallback: Value }
  | { darken: Value }
  | { alpha: Value; pct: number }
  | { tpl: string };

export type Style = Record<string, Value>;

export interface Cell {
  /** Declarations this state sets on top of the family's default cell. */
  set: Style;
  source: Source;
  /** The state whose declarations this one repeats ("same as active"). */
  sameAs?: State;
  note?: string;
}

export interface Row {
  /** The row's label in the interaction tables. */
  label: string;
  families: readonly Family[];
  states: Partial<Record<State, Cell>>;
}

export type InteractionTables = { [K in VariantKey]: Record<Variants[K], readonly Row[]> };

// ---------------------------------------------------------------------------------------------------
// value helpers (data authoring only)
// ---------------------------------------------------------------------------------------------------

const r = (role: string) => ({ role });
const t = (token: string) => ({ token });
const darken = (v: Value) => ({ darken: v });
const alpha = (v: Value, pct: number) => ({ alpha: v, pct });
const border = (width: Value, color: Value): Style => ({ "border-width": width, "border-style": "solid", "border-color": color });
const cell = (source: Source, set: Style, note?: string): Cell => (note ? { set, source, note } : { set, source });
const same = (source: Source, sameAs: State, note?: string): Cell => (note ? { set: {}, source, sameAs, note } : { set: {}, source, sameAs });
const none = (note = "the fixture gives none"): Cell => ({ set: {}, source: "none-given", note });

const BUTTONS = ["button-primary", "button-secondary", "button-ghost", "button-destructive"] as const;
const FOCUSABLE = [...BUTTONS, "input", "checkbox", "radio", "chip-filter", "list-item", "nav-item"] as const;
const DISABLED_BORDER = { custom: "disabled-border", fallback: r("border") };

// ---------------------------------------------------------------------------------------------------
// the tables
// ---------------------------------------------------------------------------------------------------

export const INTERACTION_TABLES: InteractionTables = {
  interaction: {
    invert: [
      { label: "Button primary", families: ["button-primary"], states: {
        default: cell("fixture", { "background-color": r("primary"), color: r("primary-foreground"), ...border(t("bw-default"), r("primary")) }),
        hover: cell("fixture", { "background-color": r("background"), color: r("foreground") }, "full inversion"),
        // decision 39 (2026-10-13): the fixture's press only thickens a border the colour of the fill, which nobody can
        // see (pressed looked like default). Fill, text and heavy width stay the fixture's; the heavy border turns muted, a
        // grey rim around the black core.
        active: cell("fixture", { "background-color": r("primary"), color: r("primary-foreground"), "border-width": t("bw-heavy"), "border-color": r("muted") }, "fixture press; border muted so the heavy width shows (decision 39)"),
      } },
      { label: "Button secondary", families: ["button-secondary"], states: {
        default: cell("fixture", { "background-color": r("background"), color: r("foreground"), ...border(t("bw-default"), r("foreground")) }),
        hover: cell("fixture", { "background-color": r("foreground"), color: r("background") }),
        active: cell("derived", { "background-color": r("muted"), color: r("foreground"), "border-color": r("foreground"), "border-width": t("bw-heavy") }, "as Button primary's press: muted fill, heavy border (decision 39; was hover + an invisible heavy border)"),
      } },
      { label: "Button ghost", families: ["button-ghost"], states: {
        default: cell("fixture", { "background-color": "transparent", color: r("foreground"), "border-style": "none", "text-decoration-line": "underline" }),
        hover: cell("fixture", { color: r("link") }),
        active: cell("derived", { color: r("link"), "text-decoration-line": "underline", "background-color": r("muted") }, "underline stays; a press fills muted, so it differs from hover (decision 39)"),
      } },
      { label: "Button destructive", families: ["button-destructive"], states: {
        default: cell("fixture", { "background-color": r("destructive"), color: r("primary-foreground"), ...border(t("bw-default"), r("foreground")) }),
        hover: cell("fixture", { "background-color": r("foreground"), color: r("destructive") }, "not a swap"),
        active: cell("derived", { "background-color": r("foreground"), color: r("background"), "border-color": r("destructive"), "border-width": t("bw-heavy") }, "black fill, white text, a heavy red border (decision 39; muted with red text would miss 4.5:1)"),
      } },
      { label: "Card default", families: ["card", "card-elevated"], states: {
        default: cell("fixture", { "background-color": r("background"), ...border(t("bw-default"), r("foreground")) }),
        hover: none("no change (the fixture gives none)"),
      } },
      { label: "Input", families: ["input"], states: {
        default: cell("fixture", { "background-color": r("muted"), ...border(t("bw-default"), r("foreground")) }, "muted = surface-sunken"),
        hover: cell("fixture", { "background-color": darken(r("muted")) }, "fixture #E8E8E8"),
      } },
      { label: "List item", families: ["list-item"], states: {
        default: cell("fixture", { "background-color": "transparent", "border-bottom-width": t("bw-default"), "border-bottom-style": "solid", "border-bottom-color": r("foreground") }, "divider"),
        hover: cell("fixture", { "text-decoration-line": "underline" }),
        active: cell("fixture", { "background-color": r("foreground"), color: r("background") }, "full width"),
        selected: cell("derived", { "background-color": r("foreground"), color: r("background"), "box-shadow": { tpl: "inset {bw-heavy} 0 0 0 {background}" } }, "the fixture's active look plus a bar on its leading edge (decision 39)"),
      } },
      // decision 33 (2026-10-13, foundry-8pq): the fixture gives no chip hover or press, so the States row showed five
      // identical cells; chips borrow the preset's secondary button: hover inverts, a press stays inverted.
      { label: "Chip filter", families: ["chip-filter"], states: {
        default: cell("fixture", { "background-color": r("background"), color: r("foreground"), ...border("2px", r("foreground")) }),
        // decision 39 (2026-10-13): every state distinct. The fixture's selected chip is inverted, so hover (decision 33's
        // invert) and press take grey fills instead: hover muted, a press one step darker.
        hover: cell("derived", { "background-color": r("muted") }, "muted fill (decision 39; was invert, decision 33)"),
        active: cell("derived", { "background-color": darken(r("muted")) }, "one step darker than hover (decision 39)"),
        selected: cell("fixture", { "background-color": r("foreground"), color: r("background") }),
      } },
      // decision 35 (2026-10-13, foundry-187): the fixture gives no hover. RawBlock's border-strong is its border's black,
      // so a darker border would not show: the box takes the hover fill its inputs use.
      { label: "Checkbox / Radio", families: ["checkbox", "radio"], states: {
        default: cell("fixture", { "background-color": r("background"), ...border(t("bw-default"), r("foreground")) }),
        hover: cell("derived", { "background-color": darken(r("muted")) }, "as Input hover (decision 35)"),
        selected: cell("fixture", { "background-color": r("foreground"), "mark-color": r("background") }),
      } },
      { label: "Sidebar item", families: ["nav-item"], states: {
        default: cell("derived", { color: r("foreground") }),
        hover: cell("derived", { "text-decoration-line": "underline" }, "from list"),
        active: cell("derived", { "background-color": r("foreground"), color: r("background") }),
        selected: cell("derived", { "background-color": r("foreground"), color: r("background"), "box-shadow": { tpl: "inset {bw-heavy} 0 0 0 {background}" } }, "the press look plus a bar on its leading edge (decision 39)"),
      } },
    ],

    accent: [
      { label: "Button primary", families: ["button-primary"], states: {
        default: cell("fixture", { "background-color": r("primary"), color: r("primary-foreground"), ...border(t("bw-default"), r("primary")) }, "2px = bw-default"),
        hover: cell("fixture", { "background-color": r("highlight"), "border-color": r("highlight") }),
        active: cell("fixture", { "background-color": darken(r("highlight")), "border-color": darken(r("highlight")) }, "fixture #DC2626 (fill and border)"),
      } },
      { label: "Button secondary", families: ["button-secondary"], states: {
        default: cell("fixture", { "background-color": "transparent", color: r("foreground"), ...border(t("bw-default"), r("foreground")) }),
        hover: cell("fixture", { "background-color": r("foreground"), color: r("background") }, "inversion inside the accent preset"),
        active: cell("fixture", { "background-color": darken(r("foreground")), color: r("background") },
          "fixture #262626, normalized to darken(foreground); text background carried from hover: a press is a hovered press (foundry-ac9)"),
      } },
      { label: "Button ghost", families: ["button-ghost"], states: {
        default: cell("fixture", { "background-color": "transparent", color: r("foreground"), "border-style": "none" }),
        hover: cell("fixture", { color: r("highlight") }),
        active: cell("fixture", { color: darken(r("highlight")) }),
      } },
      { label: "Button destructive", families: ["button-destructive"], states: {
        default: cell("fixture", { "background-color": r("destructive"), color: r("primary-foreground"), ...border(t("bw-default"), r("destructive")) }),
        hover: cell("fixture", { "background-color": darken(r("destructive")), "border-color": darken(r("destructive")) }, "fixture #DC2626"),
        active: cell("fixture", { "background-color": darken(darken(r("destructive"))), "border-color": darken(darken(r("destructive"))) }, "fixture #B91C1C"),
      } },
      { label: "Card default", families: ["card", "card-elevated"], states: {
        default: cell("fixture", { "background-color": r("background"), ...border(t("bw-default"), r("border")) }),
        hover: cell("fixture", { "border-color": r("border-strong") }),
      } },
      { label: "Input", families: ["input"], states: {
        default: cell("fixture", { "background-color": r("background"), ...border(t("bw-default"), r("input")) }),
        hover: cell("derived", { "border-color": r("border-strong") }, "the border darkens (decision 35; the fixture gives none)"),
      } },
      { label: "List item", families: ["list-item"], states: {
        default: cell("fixture", { "background-color": "transparent", "border-bottom-width": t("bw-thin"), "border-bottom-style": "solid", "border-bottom-color": r("border") }, "1px divider"),
        hover: cell("fixture", { "background-color": r("card") }, "fixture #F5F5F5"),
        active: cell("fixture", { "background-color": darken(r("card")) }, "fixture #E5E5E5"),
        selected: cell("derived", { "background-color": r("card"), "box-shadow": { tpl: "inset {bw-heavy} 0 0 0 {highlight}" } }, "card fill and a highlight bar on its leading edge (decision 39)"),
      } },
      // decision 33 (2026-10-13, foundry-8pq): the fixture gives no chip hover or press; hover darkens the border and
      // text to foreground, a press fills light grey (card, the list item's hover fill).
      { label: "Chip filter", families: ["chip-filter"], states: {
        default: cell("fixture", { "background-color": "transparent", color: r("muted-foreground"), ...border(t("bw-default"), r("input")) }),
        hover: cell("derived", { color: r("foreground"), "border-color": r("foreground") }, "border and text to foreground (decision 33)"),
        active: cell("derived", { "background-color": r("card"), color: r("foreground"), "border-color": r("foreground") }, "light grey fill (decision 33)"),
        selected: cell("fixture", { "background-color": r("foreground"), color: r("background"), "border-color": r("foreground") }),
      } },
      { label: "Checkbox / Radio", families: ["checkbox", "radio"], states: {
        default: cell("fixture", { "background-color": r("background"), ...border(t("bw-default"), r("foreground")) }),
        hover: cell("fixture", { "background-color": r("card") }),
        selected: cell("fixture", { "background-color": r("foreground"), "mark-color": r("background") }),
      } },
      { label: "Nav / sidebar active item (I-18 gap 11)", families: ["nav-item"], states: {
        default: cell("derived", { color: r("foreground") }),
        hover: cell("derived", { color: r("highlight") }, "from ghost"),
        active: cell("derived", { color: darken(r("highlight")) }, "as Button ghost's press (decision 39)"),
        selected: cell("fixture", { "border-bottom-width": "3px", "border-bottom-style": "solid", "border-bottom-color": r("highlight") }, 'fixture "Red Underline" (= emphasis accent-bottom)'),
      } },
    ],

    shift: [
      { label: "Button primary", families: ["button-primary"], states: {
        default: cell("shadcn", { "background-color": r("primary"), color: r("primary-foreground") }),
        hover: cell("shadcn", { "background-color": alpha(r("primary"), 90) }),
        active: cell("derived", { "background-color": alpha(r("primary"), 80) }),
      } },
      { label: "Button secondary", families: ["button-secondary"], states: {
        default: cell("shadcn", { "background-color": r("secondary"), color: r("secondary-foreground") }),
        hover: cell("shadcn", { "background-color": alpha(r("secondary"), 80) }),
        // decisions 38-39 (2026-10-13, foundry-187): stock shadcn has no pressed look; a press is one step stronger than hover.
        active: cell("derived", { "background-color": darken(r("secondary")) }, "one step stronger than hover (decision 39)"),
      } },
      { label: "Button ghost", families: ["button-ghost"], states: {
        default: cell("shadcn", { "background-color": "transparent" }),
        hover: cell("shadcn", { "background-color": r("accent"), color: r("accent-foreground") }, "accent = the hover surface"),
        active: cell("derived", { "background-color": darken(r("accent")), color: r("accent-foreground") }, "one step stronger than hover (decision 39)"),
      } },
      { label: "Button destructive", families: ["button-destructive"], states: {
        default: cell("shadcn", { "background-color": r("destructive"), color: r("destructive-foreground") }, "text white: destructive-foreground holds it"),
        hover: cell("shadcn", { "background-color": alpha(r("destructive"), 90) }),
        active: cell("derived", { "background-color": darken(r("destructive")) }, "a darker red than hover: white text keeps 4.5:1, where 80% would not (decision 39)"),
      } },
      { label: "Card (shadcn defaults)", families: ["card", "card-elevated"], states: {
        default: cell("shadcn", { "background-color": r("card"), color: r("card-foreground"), ...border(t("bw-thin"), r("border")), "box-shadow": t("shadow") }),
      } },
      // decision 35 (2026-10-13, foundry-187): stock shadcn gives inputs, checkboxes and radios no hover; the border
      // darkens to border-strong.
      { label: "Input (shadcn defaults)", families: ["input"], states: {
        default: cell("shadcn", { "background-color": "transparent", ...border(t("bw-thin"), r("input")) }),
        hover: cell("derived", { "border-color": r("border-strong") }, "the border darkens (decision 35)"),
      } },
      { label: "List (shadcn defaults)", families: ["list-item"], states: {
        default: cell("shadcn", { "background-color": "transparent" }),
        hover: cell("shadcn", { "background-color": r("accent"), color: r("accent-foreground") }),
        active: cell("derived", { "background-color": darken(r("accent")), color: r("accent-foreground") }, "one step stronger than hover (decision 39)"),
        selected: cell("derived", { "background-color": r("accent"), color: r("accent-foreground"), "box-shadow": { tpl: "inset {bw-heavy} 0 0 0 {primary}" } }, "the hover fill and a bar on its leading edge (decision 39)"),
      } },
      { label: "Chip (shadcn defaults: toggle, outline)", families: ["chip-filter"], states: {
        default: cell("shadcn", { "background-color": "transparent", ...border(t("bw-thin"), r("input")) }),
        hover: cell("shadcn", { "background-color": r("muted"), color: r("muted-foreground") }),
        // A press shows the hover fill (decision 38) with full-strength text: stock hover's muted-foreground on muted is
        // 4.34:1, exempt as stock for hover only; a derived cell keeps the 4.5:1 floor (foundry-ac9).
        active: cell("derived", { "background-color": darken(r("muted")), color: r("foreground") }, "one step darker than hover, text at full strength (decisions 38-39; contrast floor)"),
        selected: cell("shadcn", { "background-color": r("accent"), color: r("accent-foreground") }),
      } },
      { label: "Checkbox (shadcn defaults)", families: ["checkbox"], states: {
        default: cell("shadcn", { "background-color": "transparent", ...border(t("bw-thin"), r("input")) }),
        hover: cell("derived", { "border-color": r("border-strong") }, "the border darkens (decision 35)"),
        selected: cell("shadcn", { "background-color": r("primary"), "border-color": r("primary"), "mark-color": r("primary-foreground") }),
      } },
      { label: "Radio (shadcn defaults)", families: ["radio"], states: {
        default: cell("shadcn", { "background-color": "transparent", ...border(t("bw-thin"), r("input")) }),
        hover: cell("derived", { "border-color": r("border-strong") }, "the border darkens (decision 35)"),
        selected: cell("shadcn", { "mark-color": r("primary") }),
      } },
      { label: "Sidebar item (shadcn defaults)", families: ["nav-item"], states: {
        default: cell("shadcn", { color: r("sidebar-foreground") }),
        hover: cell("shadcn", { "background-color": r("sidebar-accent"), color: r("sidebar-accent-foreground") }),
        active: cell("derived", { "background-color": darken(r("sidebar-accent")), color: r("sidebar-accent-foreground") }, "one step stronger than hover (decision 39)"),
        selected: cell("derived", { "background-color": r("sidebar-accent"), color: r("sidebar-accent-foreground"), "box-shadow": { tpl: "inset {bw-heavy} 0 0 0 {sidebar-primary}" } }, "the hover fill and a bar on its leading edge (decision 39)"),
      } },
    ],
  },

  disabled: {
    opacity: [
      { label: "Buttons", families: BUTTONS, states: {
        disabled: cell("fixture", { opacity: t("disabled-opacity"), cursor: "not-allowed" }, "no hover transition; shadcn adds pointer-events: none"),
      } },
      { label: "Inputs", families: ["input"], states: {
        disabled: cell("fixture", { "background-color": r("card"), opacity: "0.5" }, "a per-family row, kept (the owner 2026-09-29)"),
      } },
      { label: "Checkbox / Radio", families: ["checkbox", "radio"], states: {
        disabled: cell("fixture", { opacity: t("disabled-opacity") }),
      } },
      // decision 34 (2026-10-13, foundry-2cc): a disabled list item looked enabled in every preset.
      { label: "List item", families: ["list-item"], states: {
        disabled: cell("derived", { opacity: t("disabled-opacity"), cursor: "not-allowed" }, "as Checkbox / Radio (decision 34)"),
      } },
    ],
    // opacity 1 on every row: fixture rule 4, "Don't use opacity for disabled states" (K1 AC 4).
    "muted-fill": [
      { label: "Buttons", families: BUTTONS, states: {
        disabled: cell("fixture", { "background-color": r("muted"), color: r("dim"), "border-width": t("bw-default"), "border-style": "solid", "border-color": DISABLED_BORDER, cursor: "not-allowed", opacity: "1" },
          "the fixture's #CCCCCC border is the custom token disabled-border (not a role)"),
      } },
      { label: "Inputs", families: ["input"], states: {
        disabled: cell("fixture", { "background-color": r("card"), "border-width": t("bw-default"), "border-style": "solid", "border-color": DISABLED_BORDER, opacity: "1" }, "fixture #F5F5F5 fill"),
      } },
      { label: "Checkbox / Radio", families: ["checkbox", "radio"], states: {
        disabled: cell("fixture", { "background-color": r("card"), "border-color": DISABLED_BORDER, opacity: "1" }),
      } },
      // decision 33 (2026-10-13, foundry-8pq): the fixture's rule names buttons, inputs and checkboxes, so a disabled
      // chip looked enabled; chips take the buttons' muted fill and dim text.
      { label: "Chip filter", families: ["chip-filter"], states: {
        disabled: cell("derived", { "background-color": r("muted"), color: r("dim"), "border-color": DISABLED_BORDER, cursor: "not-allowed", opacity: "1" }, "as Buttons (decision 33)"),
      } },
      // decision 34 (2026-10-13, foundry-2cc): a disabled list item looked enabled; it takes the muted fill and dim text.
      { label: "List item", families: ["list-item"], states: {
        disabled: cell("derived", { "background-color": r("muted"), color: r("dim"), cursor: "not-allowed", opacity: "1" }, "as Buttons, its divider kept (decision 34)"),
      } },
    ],
  },

  focus: {
    ring: [
      { label: "Focusable", families: FOCUSABLE, states: {
        focus: cell("shadcn", { "outline-width": "2px", "outline-style": "solid", "outline-color": r("ring"), "outline-offset": "2px" }),
      } },
    ],
    "double-ring": [
      { label: "Focusable", families: FOCUSABLE, states: {
        focus: cell("fixture", { "box-shadow": { tpl: "0 0 0 2px {background}, 0 0 0 4px {foreground}" } }, 'fixture "Focus Ring"'),
      } },
      { label: "Inputs", families: ["input"], states: {
        focus: cell("fixture", { "border-color": r("foreground") }),
      } },
    ],
    "border-grow": [
      { label: "Inputs, checkbox, radio", families: ["input", "checkbox", "radio"], states: {
        focus: cell("fixture", { "border-width": t("bw-heavy"), "outline-style": "none" }),
      } },
      // decision 39 (2026-10-13): a pressed primary also grows its border, so focus adds an inner line in the canvas
      // colour to stay distinct (the ghost's own row below replaces it).
      { label: "Buttons", families: BUTTONS, states: {
        focus: cell("derived", { "border-width": t("bw-heavy"), "outline-style": "none", "box-shadow": { tpl: "inset 0 0 0 {bw-default} {background}" } }, "heavy border and an inner canvas line (decision 39)"),
      } },
      // decision 33 (2026-10-13, foundry-8pq): chips drew no focus at all (an accessibility floor, as decision 10).
      { label: "Chip filter", families: ["chip-filter"], states: {
        focus: cell("derived", { "border-width": t("bw-heavy"), "outline-style": "none" }, "as Buttons (decision 33)"),
      } },
      // decision 34 (2026-10-13, foundry-2cc): list and sidebar items drew no focus. Like decision 10's ghost: the heavy
      // line inside the edge in the text colour, which takes no room (a list item keeps its divider, nothing shifts).
      { label: "List item, sidebar item", families: ["list-item", "nav-item"], states: {
        focus: cell("derived", { "box-shadow": { tpl: "inset 0 0 0 {bw-heavy} {foreground}" }, "outline-style": "none" }, "the heavy line inside the edge (decision 34)"),
      } },
      // decision 10 (2026-10-03, J10/J35, foundry-hpf): a ghost has no border to grow (RawBlock's is borderless), so
      // focus drew nothing. A visible focus is an accessibility floor: the heavy line drawn inside its edge, in the text
      // colour, which takes no room (the button does not move or resize on focus).
      { label: "Button ghost", families: ["button-ghost"], states: {
        focus: cell("derived", { "box-shadow": { tpl: "inset 0 0 0 {bw-heavy} {foreground}" } }, "a borderless ghost: the heavy line inside its edge (decision 10)"),
      } },
    ],
  },

  emphasis: {
    shadow: [
      { label: "Card elevated", families: ["card-elevated"], states: { default: cell("shadcn", { "box-shadow": t("shadow-md") }) } },
    ],
    "heavy-border": [
      { label: "Card elevated", families: ["card-elevated"], states: {
        default: cell("fixture", { ...border(t("bw-heavy"), r("foreground")), "box-shadow": "none" }),
      } },
    ],
    "accent-top": [
      { label: "Card elevated", families: ["card-elevated"], states: {
        default: cell("fixture", { ...border(t("bw-default"), r("border")), "border-top-width": "4px", "border-top-color": r("highlight"), "box-shadow": "none" },
          "border-top 4px highlight, other sides 2px (bw-default) border"),
      } },
    ],
    "accent-bottom": [
      { label: "Nav / featured item", families: ["nav-item"], states: {
        selected: cell("fixture", { "border-bottom-width": "3px", "border-bottom-style": "solid", "border-bottom-color": r("highlight") }, 'fixture "Red Underline"'),
      } },
      { label: "Card elevated", families: ["card-elevated"], states: { default: none("the table gives no card-elevated rule for accent-bottom") } },
    ],
  },

  labelCase: {
    none: [
      { label: "Buttons", families: BUTTONS, states: { default: cell("shadcn", { "text-transform": "none", "letter-spacing": t("tracking-button") }) } },
      { label: "Labels and chips", families: ["label", "chip-filter", "chip-status"], states: { default: cell("shadcn", { "text-transform": "none", "letter-spacing": t("tracking-label") }) } },
    ],
    uppercase: [
      { label: "Buttons", families: BUTTONS, states: { default: cell("fixture", { "text-transform": "uppercase", "letter-spacing": t("tracking-button") }) } },
      { label: "Labels and chips", families: ["label", "chip-filter", "chip-status"], states: { default: cell("fixture", { "text-transform": "uppercase", "letter-spacing": t("tracking-label") }) } },
    ],
  },

  labelFont: {
    body: [
      { label: "Labels and buttons", families: ["label", ...BUTTONS], states: { default: cell("fixture", { "font-family": t("font-body") }, "VoiceBox: Work Sans 12px 700") } },
    ],
    heading: [
      { label: "Labels", families: ["label"], states: { default: cell("fixture", { "font-family": t("font-heading") }, "RawBlock: Archivo Black 14px") } },
      { label: "Buttons", families: BUTTONS, states: { default: cell("derived", { "font-family": t("font-heading") }, "button labels follow the label font (K1 AC 6)") } },
    ],
  },

  inputFont: {
    body: [{ label: "Inputs", families: ["input"], states: { default: cell("fixture", { "font-family": t("font-body") }) } }],
    mono: [{ label: "Inputs", families: ["input"], states: { default: cell("fixture", { "font-family": t("font-mono") }, "RawBlock: Space Mono 15px") } }],
  },
};

// ---------------------------------------------------------------------------------------------------
// lookup
// ---------------------------------------------------------------------------------------------------

export interface CellRef {
  variant: VariantKey;
  value: string;
  row: string;
  state: State;
  source: Source;
  note?: string;
}

/** Tables applied for a state after the defaults; disabled and focus last so they win. */
const STATE_ORDER: readonly VariantKey[] = ["interaction", "emphasis", "labelCase", "labelFont", "inputFont", "disabled", "focus"];

/**
 * The declarations a family has in a state under a set of variant values: every table's default cell,
 * then every table's cell for the state (following "same as"). Later declarations replace earlier ones
 * and move to the end, so emitting the result in order gives the right cascade for shorthands.
 */
export function styleFor(variants: Variants, family: Family, state: State): { style: Style; trace: CellRef[] } {
  const style: Style = {};
  const trace: CellRef[] = [];
  const apply = (key: VariantKey, row: Row, want: State) => {
    // The requested cell, then the cells it repeats ("same as"), applied oldest first.
    const chain: Cell[] = [];
    const seen = new Set<State>();
    let st: State | undefined = want;
    while (st && !seen.has(st)) {
      const c: Cell | undefined = row.states[st];
      if (!c) break;
      chain.push(c);
      seen.add(st);
      st = c.sameAs;
    }
    if (!chain.length) return;
    for (const c of [...chain].reverse())
      for (const [prop, v] of Object.entries(c.set)) {
        delete style[prop];
        style[prop] = v;
      }
    const head = chain[0]!;
    trace.push({ variant: key, value: String(variants[key]), row: row.label, state: want, source: head.source, ...(head.note ? { note: head.note } : {}) });
  };
  const rows = (key: VariantKey) =>
    ((INTERACTION_TABLES[key] as Record<string, readonly Row[]>)[variants[key]] ?? []).filter((row) => row.families.includes(family));

  for (const key of VARIANT_KEYS) for (const row of rows(key)) apply(key, row, "default");
  if (state !== "default") for (const key of STATE_ORDER) for (const row of rows(key)) apply(key, row, state);
  return { style, trace };
}

/** A table value as CSS that reads the theme's custom properties. */
export function cssValue(v: Value): string {
  if (typeof v === "string") return v;
  if ("role" in v) return `var(--${v.role})`;
  if ("token" in v) return `var(--${v.token})`;
  if ("custom" in v) return `var(--${v.custom}, ${cssValue(v.fallback)})`;
  if ("darken" in v) return `color-mix(in oklch, ${cssValue(v.darken)}, black 12%)`;
  if ("alpha" in v) return `color-mix(in oklch, ${cssValue(v.alpha)} ${v.pct}%, transparent)`;
  return v.tpl.replace(/\{([^}]+)\}/g, (_, k: string) => `var(--${k})`);
}

/** A style as CSS declarations (property → value), in cascade order. */
export function styleCss(style: Style): Record<string, string> {
  return Object.fromEntries(Object.entries(style).map(([p, v]) => [p, cssValue(v)]));
}

/**
 * A table value with the bundle's own values substituted for one mode (roles from the mode, tokens,
 * custom tokens). darken / alpha stay color-mix() expressions around the concrete colour; a reference
 * the bundle does not define stays `var(--key)`.
 */
export function resolveValue(bundle: Bundle, mode: ModeName, v: Value): string {
  const roles = bundle.modes?.[mode]?.roles ?? {};
  const lookup = (k: string) => roles[k] ?? bundle.tokens?.[k] ?? bundle.custom?.[k];
  if (typeof v === "string") return v;
  if ("role" in v) return roles[v.role] ?? `var(--${v.role})`;
  if ("token" in v) return bundle.tokens?.[v.token] ?? `var(--${v.token})`;
  if ("custom" in v) return bundle.custom?.[v.custom] ?? resolveValue(bundle, mode, v.fallback);
  if ("darken" in v) return `color-mix(in oklch, ${resolveValue(bundle, mode, v.darken)}, black 12%)`;
  if ("alpha" in v) return `color-mix(in oklch, ${resolveValue(bundle, mode, v.alpha)} ${v.pct}%, transparent)`;
  return v.tpl.replace(/\{([^}]+)\}/g, (_, k: string) => lookup(k) ?? `var(--${k})`);
}

/** A style with the bundle's values substituted (see resolveValue). */
export function resolveStyle(bundle: Bundle, mode: ModeName, style: Style): Record<string, string> {
  return Object.fromEntries(Object.entries(style).map(([p, v]) => [p, resolveValue(bundle, mode, v)]));
}
