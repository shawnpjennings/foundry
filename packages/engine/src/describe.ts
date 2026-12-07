// Plain-words descriptions of the bundle's switches, shared by the exported DESIGN.md (generated prose) and
// HANDOFF.md (E3, E4). Each sentence restates what the interaction tables (the `interaction.ts`
// rows) or the preview's sidebar styles do for that value; the tables stay the definition.
import type { Bundle, VariantKey } from "./schema.ts";

export const VARIANT_WORDS: { readonly [K in VariantKey]: Readonly<Record<string, string>> } = {
  interaction: {
    shift: "hover and press shift a control's fill a step (shadcn's stock behavior: a primary button's fill goes to 90%, then 80%); ghost buttons and list items take the `accent` hover surface",
    invert: "hover and press invert a control: fill and text swap (a primary button's `primary` fill turns `background` with `foreground` text) and a pressed button's border grows to `bw-heavy`; list items and filter chips invert when active or selected",
    accent: "hover and press bring in the accent: a primary button's fill turns `highlight` (darker when pressed), a ghost button's text turns `highlight`, a secondary button inverts, and list items take the `card` fill",
  },
  disabled: {
    opacity: "disabled controls fade to `disabled-opacity` with a not-allowed cursor (inputs fade to 0.5 on a `card` fill)",
    "muted-fill": "disabled controls keep full opacity: a `muted` fill for buttons, `card` for inputs, checkboxes and radios, `dim` button text, and a lighter border (the custom token `disabled-border` when the bundle has one, else `border`)",
  },
  focus: {
    ring: "keyboard focus draws a 2px `ring` outline, 2px outside the control",
    "double-ring": "keyboard focus draws a double ring, 2px of `background` then 2px of `foreground`; an input's border also turns `foreground`",
    "border-grow": "keyboard focus thickens the control's border to `bw-heavy`, with no outline",
  },
  emphasis: {
    shadow: "an elevated card lifts with `shadow-md`",
    "heavy-border": "an elevated card takes a `bw-heavy` `foreground` border and no shadow",
    "accent-top": "an elevated card carries a 4px `highlight` bar on top, its other sides a `bw-default` `border`",
    "accent-bottom": "a featured or active nav item carries a 3px `highlight` underline",
  },
  labelCase: {
    none: "labels, chips and button text are set as written, spaced by `tracking-label` and `tracking-button`",
    uppercase: "labels, chips and button text are uppercase, spaced by `tracking-label` and `tracking-button`",
  },
  labelFont: {
    body: "labels and button text use the body font (`font-body`)",
    heading: "labels and button text use the heading font (`font-heading`)",
  },
  inputFont: {
    body: "inputs use the body font (`font-body`)",
    mono: "inputs use the mono font (`font-mono`)",
  },
};

export const SIDEBAR_MENU_WORDS: Readonly<Record<string, string>> = {
  solid: "the rail is a solid `sidebar` fill with `sidebar-foreground` text",
  translucent: "the rail is the `sidebar` fill at 72% over the page, with `sidebar-foreground` text",
  inverted: "the rail swaps fill and text: a `sidebar-foreground` fill with `sidebar` text",
};

export const SIDEBAR_ACCENT_WORDS: Readonly<Record<string, string>> = {
  subtle: "the hovered or active item takes `sidebar-accent` with `sidebar-accent-foreground` text",
  bold: "the hovered or active item takes `sidebar-primary` with `sidebar-primary-foreground` text",
};

export const ICON_WORDS: Readonly<Record<string, string>> = {
  lucide: "Lucide",
  tabler: "Tabler Icons",
  ph: "Phosphor",
  none: "decorative icons are left out and functional ones (a check, a chevron, an icon-only button's glyph) stay",
};

/** One sentence per variant: "`interaction` = `invert`: hover and press invert …". */
export function variantLines(b: Bundle): string[] {
  return (Object.keys(VARIANT_WORDS) as VariantKey[]).map((k) => {
    const v = String(b.variants?.[k] ?? "");
    const words = VARIANT_WORDS[k][v];
    return words ? `\`${k}\` = \`${v}\`: ${words}.` : `\`${k}\` = \`${v}\`.`;
  });
}

/** The sidebar and header settings in plain words. */
export function groupLines(b: Bundle): { sidebar: string[]; header: string[] } {
  const s = b.sidebar ?? ({} as Bundle["sidebar"]);
  const h = b.header ?? ({} as Bundle["header"]);
  const sidebar = [
    `Width \`${s.width}\` (\`--sidebar-width\`).`,
    `Menu style \`${s.menu}\`${SIDEBAR_MENU_WORDS[s.menu] ? `: ${SIDEBAR_MENU_WORDS[s.menu]}` : ""}.`,
    `Menu accent \`${s.menuAccent}\`${SIDEBAR_ACCENT_WORDS[s.menuAccent] ? `: ${SIDEBAR_ACCENT_WORDS[s.menuAccent]}` : ""}.`,
  ];
  const header = [
    `Height \`${h.height}\` (\`--header-height\`).`,
    h.sticky ? "Sticky: it stays at the top while the page scrolls." : "Not sticky: it scrolls away with the page.",
  ];
  return { sidebar, header };
}
