// The token graph schema (E1, foundry-2oo). Source of truth for every projection: DESIGN.md, theme.css,
// Tailwind, DTCG, the registry, the editor's controls and the contrast checker all read these tables.
//
// Tiers (PRD, HANDOFF "The model"): TOKEN = a value shipped as a CSS custom property; VARIANT = a named
// behavior switch, a `data-*` attribute inside the studio and compiled into component CSS on export;
// RULE = prose no setting can enforce (bundle.rules, "Do's and Don'ts").
//
// Shapes follow e2e/helpers/CONTRACT.md § Engine (T0, locked at). Colour roles are shadcn's
// machine keys under the owner's labels (docs/archive/PLAN-oneshot-2026-09-24.md § 3 "Color roles", carried
// by PRD "Kept"), plus the sidebar group, the page-header group, the code roles (R9) and the
// status surfaces that hold VoiceBox's status-chip fills (PRD contrast oracle).

// ---------------------------------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------------------------------

export const MODES = ["light", "dark"] as const;
export type ModeName = (typeof MODES)[number];

/** Variant keys and their allowed values (R10, the interaction tables). Order is the behavior section's order. */
export const VARIANT_VALUES = {
  interaction: ["shift", "invert", "accent"],
  disabled: ["opacity", "muted-fill"],
  focus: ["ring", "double-ring", "border-grow"],
  emphasis: ["shadow", "heavy-border", "accent-top", "accent-bottom"],
  labelCase: ["none", "uppercase"],
  labelFont: ["body", "heading"],
  inputFont: ["body", "mono"],
} as const;

export type VariantKey = keyof typeof VARIANT_VALUES;
export type Variants = { [K in VariantKey]: (typeof VARIANT_VALUES)[K][number] };
export type Interaction = Variants["interaction"];
export type DisabledStyle = Variants["disabled"];
export type FocusStyle = Variants["focus"];
export type Emphasis = Variants["emphasis"];
export type LabelCase = Variants["labelCase"];
export type LabelFont = Variants["labelFont"];
export type InputFont = Variants["inputFont"];

export const VARIANT_KEYS = Object.keys(VARIANT_VALUES) as VariantKey[];

export const SIDEBAR_MENUS = ["solid", "translucent", "inverted"] as const;
export const SIDEBAR_MENU_ACCENTS = ["subtle", "bold"] as const;
/** Iconify prefixes: Lucide, Tabler, Phosphor, or none (decorative icons hidden, functional kept). */
export const ICON_LIBRARIES = ["lucide", "tabler", "ph", "none"] as const;
export type SidebarMenu = (typeof SIDEBAR_MENUS)[number];
export type SidebarMenuAccent = (typeof SIDEBAR_MENU_ACCENTS)[number];
export type IconLibrary = (typeof ICON_LIBRARIES)[number];

export const TOOLTIP_FONTS = ["body", "heading", "mono"] as const;
export const BLOCKQUOTE_SIZES = ["body", "lg"] as const;

// ---------------------------------------------------------------------------------------------------
// The bundle
// ---------------------------------------------------------------------------------------------------

export interface Mode {
  /** Role key → CSS colour. Keys are ROLE_KEYS; only background, foreground and primary are required. */
  roles: Record<string, string>;
  /** An undesigned mode: a copy of the other mode, left out of exports unless asked (R2). */
  unset?: boolean;
}

export interface TooltipSettings {
  /** Arrow size as a CSS length, or "none" (no arrow element is rendered). */
  arrow: string;
  /** Open delay, a CSS time. */
  delay: string;
  /** Close delay, a CSS time. */
  closeDelay?: string;
  /** Which font token the tooltip text uses. */
  font?: (typeof TOOLTIP_FONTS)[number];
  /** max-width as a CSS length, or "none". */
  maxWidth?: string;
}

export interface BlockquoteSettings {
  /** Left rule width: a border-width token key (bw-thin | bw-default | bw-heavy) or a CSS length. */
  ruleWidth: string;
  /** Left rule colour: a role key. */
  ruleColor: string;
  italic: boolean;
  /** Text size: the body size, or one step up the type scale ("Body Large"). */
  size: (typeof BLOCKQUOTE_SIZES)[number];
}

/** Component settings (the interaction tables "Component settings carried in the bundle's components: map"). */
export interface Components {
  tooltip: TooltipSettings;
  radio?: { radius: string };
  avatar?: { radius: string };
  blockquote?: BlockquoteSettings;
  [k: string]: unknown;
}

export interface SidebarSettings {
  /** Rail width, a CSS length. */
  width: string;
  menu: SidebarMenu;
  menuAccent: SidebarMenuAccent;
}

export interface HeaderSettings {
  /** Page-header height, a CSS length. */
  height: string;
  sticky: boolean;
}

export interface Bundle {
  name: string;
  modes: { light: Mode; dark: Mode };
  /** Shared by both modes; keys are TOKEN_KEYS. */
  tokens: Record<string, string>;
  variants: Variants;
  components: Components;
  sidebar: SidebarSettings;
  header: HeaderSettings;
  icons: { library: IconLibrary };
  /** Custom tokens: import leftovers and user-added values, emitted as `--<key>`. */
  custom: Record<string, string>;
  /** RULE tier: Do's and Don'ts, in order. */
  rules: string[];
  /** Source section text keyed by heading text (verbatim, R5). */
  prose: Record<string, string>;
}

// ---------------------------------------------------------------------------------------------------
// Colour roles
// ---------------------------------------------------------------------------------------------------

/** Editor sections (U2 AC 1) plus the custom-token list (U2 AC 11). */
export const SECTIONS = ["color", "type", "shape", "space", "elevation", "behavior", "icons", "sidebar", "header"] as const;
export type Section = (typeof SECTIONS)[number] | "custom";

export type RoleGroup = "surface" | "text" | "brand" | "line" | "status" | "chart" | "sidebar" | "header" | "code";
export type ContrastKind = "text" | "large" | "ui";

export interface RoleDef {
  key: string;
  /** the owner's label (one-shot plan § 3) where one exists; otherwise a plain-words draft. */
  label: string;
  group: RoleGroup;
  section: "color" | "sidebar" | "header";
  /**
   * The role an importer or the editor falls back to when this one is undefined. Not applied by
   * validation; `completeRoles()` applies it. Required roles have none.
   */
  fallback?: string;
  /** Meaningful contrast pairs with this role as the foreground (a hint for the contrast engine, E5). */
  on?: readonly { bg: string; kind: ContrastKind }[];
}

const text = (bg: string) => [{ bg, kind: "text" as const }];
const ui = (bg: string) => [{ bg, kind: "ui" as const }];

export const ROLES: readonly RoleDef[] = [
  // surfaces
  { key: "background", label: "Canvas", group: "surface", section: "color" },
  { key: "card", label: "Panel", group: "surface", section: "color", fallback: "background" },
  { key: "popover", label: "Surface Lift", group: "surface", section: "color", fallback: "card" },
  { key: "muted", label: "Muted Surface", group: "surface", section: "color", fallback: "card" },
  { key: "accent", label: "Hover Surface", group: "surface", section: "color", fallback: "muted" },
  { key: "secondary", label: "Secondary", group: "surface", section: "color", fallback: "muted" },
  // text
  { key: "foreground", label: "Text", group: "text", section: "color", on: text("background") },
  { key: "card-foreground", label: "Text on Panel", group: "text", section: "color", fallback: "foreground", on: text("card") },
  { key: "popover-foreground", label: "Text on Surface Lift", group: "text", section: "color", fallback: "card-foreground", on: text("popover") },
  { key: "muted-foreground", label: "Muted", group: "text", section: "color", fallback: "foreground", on: text("background") },
  { key: "dim", label: "Dim", group: "text", section: "color", fallback: "muted-foreground", on: text("background") },
  { key: "accent-foreground", label: "Text on Hover Surface", group: "text", section: "color", fallback: "foreground", on: text("accent") },
  { key: "secondary-foreground", label: "Text on Secondary", group: "text", section: "color", fallback: "foreground", on: text("secondary") },
  // brand
  { key: "primary", label: "Accent", group: "brand", section: "color" },
  { key: "primary-foreground", label: "On Accent", group: "brand", section: "color", fallback: "background", on: text("primary") },
  { key: "highlight", label: "Highlight", group: "brand", section: "color", fallback: "primary" },
  { key: "link", label: "Link", group: "brand", section: "color", fallback: "primary", on: text("background") },
  // lines
  { key: "border", label: "Border", group: "line", section: "color", fallback: "border-strong" },
  { key: "border-strong", label: "Border Strong", group: "line", section: "color", fallback: "foreground" },
  { key: "input", label: "Input Border", group: "line", section: "color", fallback: "border", on: ui("background") },
  { key: "ring", label: "Focus", group: "line", section: "color", fallback: "foreground", on: ui("background") },
  // status (label group "Status"); `<status>-muted` is the status surface (status chips, alerts)
  { key: "destructive", label: "Destructive", group: "status", section: "color", on: text("destructive-muted") },
  { key: "destructive-foreground", label: "On Destructive", group: "status", section: "color", fallback: "background", on: text("destructive") },
  { key: "destructive-muted", label: "Destructive Surface", group: "status", section: "color", fallback: "background" },
  { key: "success", label: "Success", group: "status", section: "color", on: text("success-muted") },
  { key: "success-foreground", label: "On Success", group: "status", section: "color", fallback: "background", on: text("success") },
  { key: "success-muted", label: "Success Surface", group: "status", section: "color", fallback: "background" },
  { key: "warning", label: "Warning", group: "status", section: "color", on: text("warning-muted") },
  { key: "warning-foreground", label: "On Warning", group: "status", section: "color", fallback: "background", on: text("warning") },
  { key: "warning-muted", label: "Warning Surface", group: "status", section: "color", fallback: "background" },
  { key: "info", label: "Info", group: "status", section: "color", on: text("info-muted") },
  { key: "info-foreground", label: "On Info", group: "status", section: "color", fallback: "background", on: text("info") },
  { key: "info-muted", label: "Info Surface", group: "status", section: "color", fallback: "background" },
  // chart
  { key: "chart-1", label: "Chart 1", group: "chart", section: "color" },
  { key: "chart-2", label: "Chart 2", group: "chart", section: "color" },
  { key: "chart-3", label: "Chart 3", group: "chart", section: "color" },
  { key: "chart-4", label: "Chart 4", group: "chart", section: "color" },
  { key: "chart-5", label: "Chart 5", group: "chart", section: "color" },
  // sidebar group: shadcn's eight --sidebar-* keys; "Rail" is the owner's label
  { key: "sidebar", label: "Rail", group: "sidebar", section: "sidebar", fallback: "background" },
  { key: "sidebar-foreground", label: "Rail Text", group: "sidebar", section: "sidebar", fallback: "foreground", on: text("sidebar") },
  { key: "sidebar-primary", label: "Rail Primary", group: "sidebar", section: "sidebar", fallback: "primary" },
  { key: "sidebar-primary-foreground", label: "On Rail Primary", group: "sidebar", section: "sidebar", fallback: "primary-foreground", on: text("sidebar-primary") },
  { key: "sidebar-accent", label: "Rail Accent", group: "sidebar", section: "sidebar", fallback: "accent" },
  { key: "sidebar-accent-foreground", label: "Text on Rail Accent", group: "sidebar", section: "sidebar", fallback: "accent-foreground", on: text("sidebar-accent") },
  { key: "sidebar-border", label: "Rail Border", group: "sidebar", section: "sidebar", fallback: "border" },
  { key: "sidebar-ring", label: "Rail Focus", group: "sidebar", section: "sidebar", fallback: "ring", on: ui("sidebar") },
  // page-header group
  { key: "header", label: "Header", group: "header", section: "header", fallback: "background" },
  { key: "header-foreground", label: "Header Text", group: "header", section: "header", fallback: "foreground", on: text("header") },
  { key: "header-border", label: "Header Border", group: "header", section: "header", fallback: "border" },
  // code roles (R9; moved to E1 from K4)
  { key: "code-background", label: "Code Background", group: "code", section: "color", fallback: "muted" },
  { key: "code-foreground", label: "Code Text", group: "code", section: "color", fallback: "foreground", on: text("code-background") },
  { key: "code-keyword", label: "Keyword", group: "code", section: "color", fallback: "code-foreground", on: text("code-background") },
  { key: "code-string", label: "String", group: "code", section: "color", fallback: "code-foreground", on: text("code-background") },
  { key: "code-comment", label: "Comment", group: "code", section: "color", fallback: "muted-foreground", on: text("code-background") },
  { key: "code-function", label: "Function", group: "code", section: "color", fallback: "code-foreground", on: text("code-background") },
  { key: "code-number", label: "Number", group: "code", section: "color", fallback: "code-foreground", on: text("code-background") },
];

export const ROLE_KEYS: readonly string[] = ROLES.map((r) => r.key);
export const ROLE_BY_KEY: ReadonlyMap<string, RoleDef> = new Map(ROLES.map((r) => [r.key, r]));
/** validateBundle rejects a mode missing any of these (E1 AC 1). */
export const REQUIRED_ROLES = ["background", "foreground", "primary"] as const;
export const SIDEBAR_ROLES = ROLES.filter((r) => r.group === "sidebar").map((r) => r.key);
export const HEADER_ROLES = ROLES.filter((r) => r.group === "header").map((r) => r.key);
export const CODE_ROLES = ROLES.filter((r) => r.group === "code").map((r) => r.key);

/**
 * Fill undefined roles from ROLES[].fallback (chains followed; roles already set are never touched).
 * Returns a new record; roles whose chain ends nowhere stay undefined.
 */
export function completeRoles(roles: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = { ...roles };
  const has = (k: string) => typeof out[k] === "string" && out[k].trim() !== "";
  const resolve = (key: string, seen: Set<string>): string | undefined => {
    if (has(key)) return out[key];
    const fb = ROLE_BY_KEY.get(key)?.fallback;
    if (!fb || seen.has(fb)) return undefined;
    seen.add(fb);
    return resolve(fb, seen);
  };
  for (const { key } of ROLES) {
    if (has(key)) continue;
    const v = resolve(key, new Set([key]));
    if (v !== undefined) out[key] = v;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------
// Tokens (shared by both modes)
// ---------------------------------------------------------------------------------------------------

export type TokenKind = "length" | "number" | "shadow" | "font";

export interface TokenDef {
  key: string;
  label: string;
  kind: TokenKind;
  section: Exclude<Section, "custom" | "color" | "icons" | "sidebar" | "header">;
  /** Allowed numeric range for kind "number". */
  min?: number;
  max?: number;
  /** What reads it. */
  note: string;
}

export const TOKENS: readonly TokenDef[] = [
  { key: "radius", label: "Radius", kind: "length", section: "shape", note: "corner radius of every component (radio and avatar have their own settings)" },
  { key: "bw-thin", label: "Border thin", kind: "length", section: "shape", note: "dividers, hairlines" },
  { key: "bw-default", label: "Border default", kind: "length", section: "shape", note: "component borders" },
  { key: "bw-heavy", label: "Border heavy", kind: "length", section: "shape", note: "active / focus / emphasis borders (INTERACTION_TABLES)" },
  { key: "shadow", label: "Shadow", kind: "shadow", section: "elevation", note: "default surface shadow" },
  { key: "shadow-sm", label: "Shadow small", kind: "shadow", section: "elevation", note: "elevation ladder, step 1" },
  { key: "shadow-md", label: "Shadow medium", kind: "shadow", section: "elevation", note: "elevation ladder, step 2 (emphasis = shadow)" },
  { key: "shadow-lg", label: "Shadow large", kind: "shadow", section: "elevation", note: "elevation ladder, step 3 (overlays)" },
  { key: "tracking-label", label: "Label tracking", kind: "length", section: "type", note: "letter-spacing of labels and chips" },
  { key: "tracking-button", label: "Button tracking", kind: "length", section: "type", note: "letter-spacing of button labels" },
  { key: "disabled-opacity", label: "Disabled opacity", kind: "number", section: "behavior", min: 0, max: 1, note: "opacity of disabled controls when disabled = opacity" },
  { key: "spacing-base", label: "Spacing base", kind: "length", section: "space", note: "the base unit of the spacing scale (the fixtures' 'Base unit')" },
  { key: "density", label: "Density", kind: "number", section: "space", min: 0.25, max: 4, note: "multiplier on the spacing scale" },
  { key: "font-size-base", label: "Base size", kind: "length", section: "type", note: "body font size; step 0 of the type scale" },
  { key: "type-ratio", label: "Scale ratio", kind: "number", section: "type", min: 1, max: 3, note: "modular type-scale ratio" },
  { key: "font-heading", label: "Heading font", kind: "font", section: "type", note: "font stack for headings (and labels when labelFont = heading)" },
  { key: "font-body", label: "Body font", kind: "font", section: "type", note: "font stack for body text" },
  { key: "font-mono", label: "Mono font", kind: "font", section: "type", note: "font stack for code (and inputs when inputFont = mono)" },
];

export const TOKEN_KEYS: readonly string[] = TOKENS.map((t) => t.key);
export const TOKEN_BY_KEY: ReadonlyMap<string, TokenDef> = new Map(TOKENS.map((t) => [t.key, t]));

// ---------------------------------------------------------------------------------------------------
// Controls: every editable setting with its tier and section (U2 AC 2: "a tier badge matching the schema")
// ---------------------------------------------------------------------------------------------------

export type Tier = "token" | "variant" | "rule";

export interface ControlDef {
  /** Control key, used in test ids (`foundry-control-<key>`, CONTRACT § Controls). */
  key: string;
  tier: Exclude<Tier, "rule">;
  section: Section;
  kind: "color" | TokenKind | "enum" | "boolean";
  label: string;
  /**
   * Where the value lives in the bundle. `roles.<key>` is relative to the mode being edited; every
   * other path is from the bundle root.
   */
  path: string;
  options?: readonly string[];
}

// the owner's labels (one-shot plan § 3 "hover style", the approved chrome golden's "HOVER interaction"; foundry-f0a): the key
// stays `interaction`, the row a person looks for reads Hover.
const VARIANT_LABELS: Record<VariantKey, string> = {
  interaction: "Hover", disabled: "Disabled", focus: "Focus", emphasis: "Emphasis",
  labelCase: "Label case", labelFont: "Label font", inputFont: "Input font",
};

export const CONTROLS: readonly ControlDef[] = [
  ...ROLES.map((r): ControlDef => ({ key: r.key, tier: "token", section: r.section, kind: "color", label: r.label, path: `roles.${r.key}` })),
  ...TOKENS.map((t): ControlDef => ({ key: t.key, tier: "token", section: t.section, kind: t.kind, label: t.label, path: `tokens.${t.key}` })),
  ...VARIANT_KEYS.map((k): ControlDef => ({ key: k, tier: "variant", section: "behavior", kind: "enum", label: VARIANT_LABELS[k], path: `variants.${k}`, options: VARIANT_VALUES[k] })),
  { key: "icons", tier: "variant", section: "icons", kind: "enum", label: "Icon library", path: "icons.library", options: ICON_LIBRARIES },
  { key: "sidebar-width", tier: "token", section: "sidebar", kind: "length", label: "Rail width", path: "sidebar.width" },
  { key: "sidebar-menu", tier: "variant", section: "sidebar", kind: "enum", label: "Menu style", path: "sidebar.menu", options: SIDEBAR_MENUS },
  { key: "sidebar-menu-accent", tier: "variant", section: "sidebar", kind: "enum", label: "Menu accent", path: "sidebar.menuAccent", options: SIDEBAR_MENU_ACCENTS },
  { key: "header-height", tier: "token", section: "header", kind: "length", label: "Header height", path: "header.height" },
  { key: "header-sticky", tier: "variant", section: "header", kind: "boolean", label: "Sticky", path: "header.sticky", options: ["true", "false"] },
];

/** CSS custom properties toCssVars emits for group settings (they are not roles or tokens). */
export const GROUP_VARS = { "sidebar-width": "sidebar.width", "header-height": "header.height" } as const;

/**
 * Names a custom token may not take: they would collide with a role, a token or a group variable
 * in the emitted `--<key>` list.
 */
export const RESERVED_VAR_KEYS: ReadonlySet<string> = new Set([...ROLE_KEYS, ...TOKEN_KEYS, ...Object.keys(GROUP_VARS)]);
