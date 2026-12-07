// Placeholder THEME data for the static chrome render (G1, foundry-64q). These are the edited
// theme's values, not chrome colours: they only ever reach the page inside [data-foundry-theme]
// (preview panes and swatch fills). They approximate shadcn's stock Neutral in sRGB hex. U1/E1
// replace every use of this file with @foundry/engine presets; delete it then.

export type Role =
  | "background"
  | "foreground"
  | "card"
  | "primary"
  | "primary-foreground"
  | "muted"
  | "dim"
  | "border"
  | "input"
  | "ring"
  | "destructive";

export const PLACEHOLDER_BUNDLE = "Neutral";

export const neutral: Record<"light" | "dark", Record<Role, string>> = {
  light: {
    background: "#ffffff",
    foreground: "#0a0a0a",
    card: "#ffffff",
    primary: "#171717",
    "primary-foreground": "#fafafa",
    muted: "#f5f5f5",
    dim: "#737373",
    border: "#e5e5e5",
    input: "#e5e5e5",
    ring: "#a1a1a1",
    destructive: "#e7000b",
  },
  dark: {
    background: "#0a0a0a",
    foreground: "#fafafa",
    card: "#171717",
    primary: "#e5e5e5",
    "primary-foreground": "#171717",
    muted: "#262626",
    dim: "#a1a1a1",
    border: "#2e2e2e",
    input: "#404040",
    ring: "#737373",
    destructive: "#ff6467",
  },
};

export const PLACEHOLDER_FONT_SANS = "ui-sans-serif, system-ui, sans-serif";

/**
 * The colour controls shown in the render: label, schema key, and a contrast flag if the pair fails. The labels are
 * the studio's (the owner's vocabulary, the engine's ROLES: Text, Accent, On Accent), so the render and the live chrome
 * read the same (foundry-f0a); the flag says what its number is, as the live one does (foundry-mgz).
 */
export const colorControls: { label: string; key: Role; flag?: string }[] = [
  { label: "Canvas", key: "background" },
  { label: "Text", key: "foreground" },
  { label: "Panel", key: "card" },
  { label: "Accent", key: "primary" },
  { label: "On Accent", key: "primary-foreground" },
  { label: "Muted Surface", key: "muted" },
  // #737373 on #f5f5f5 is 4.35:1, under WCAG AA's 4.5:1 for body text.
  { label: "Dim", key: "dim", flag: "4.35:1 on Muted Surface" },
  { label: "Border", key: "border" },
];

/** Collapsed control sections (U2 AC 1 order), with how many controls each will hold. */
export const otherSections: { id: string; title: string; count: number }[] = [
  { id: "type", title: "Type", count: 9 },
  { id: "space", title: "Space", count: 3 },
  { id: "elevation", title: "Elevation", count: 2 },
  { id: "behavior", title: "Behavior", count: 7 },
  { id: "icons", title: "Icons", count: 1 },
  { id: "sidebar", title: "Sidebar", count: 8 },
  { id: "header", title: "Header", count: 5 },
  { id: "custom", title: "Custom tokens", count: 0 },
];

/** The first lines of the DESIGN.md tab, as the drawer would show them for Neutral. */
export const designMdSample: string[] = [
  "---",
  "version: alpha",
  "name: Neutral",
  "description: shadcn stock, light and dark.",
  "colors:",
  ...(["background", "foreground", "card", "primary", "primary-foreground", "muted", "dim", "border", "ring"] as Role[]).map(
    (k) => `  ${k}: "${neutral.light[k]}"`,
  ),
  "typography:",
  "  body-md:",
  "    fontFamily: Geist",
  "    fontSize: 14px",
  "rounded:",
  "  md: 10px",
  "foundry:",
  "  variants:",
  "    interaction: shift",
  "    focus: ring",
  "---",
  "",
  "# Neutral",
  "",
  "## Overview",
  "",
  "The stock shadcn look: quiet grays, one",
  "dark primary, soft radius, light shadows.",
];
