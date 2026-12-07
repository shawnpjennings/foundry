// @foundry/engine — pure TypeScript: the token graph schema, presets as data, the CSS emitter and the
// interaction tables as data (E1, foundry-2oo); the DESIGN.md exporter and importer (E3) and the design/
// export set (E4); the importer's freeform path (E2). The registry export and contrast land with E7 and E5.
// Public names and shapes: e2e/helpers/CONTRACT.md § Engine.

export {
  MODES, VARIANT_VALUES, VARIANT_KEYS, SIDEBAR_MENUS, SIDEBAR_MENU_ACCENTS, ICON_LIBRARIES, TOOLTIP_FONTS,
  BLOCKQUOTE_SIZES, SECTIONS, ROLES, ROLE_KEYS, ROLE_BY_KEY, REQUIRED_ROLES, SIDEBAR_ROLES, HEADER_ROLES,
  CODE_ROLES, TOKENS, TOKEN_KEYS, TOKEN_BY_KEY, CONTROLS, GROUP_VARS, RESERVED_VAR_KEYS, completeRoles,
} from "./schema.ts";
export type {
  ModeName, Mode, Bundle, Variants, VariantKey, Interaction, DisabledStyle, FocusStyle, Emphasis, LabelCase,
  LabelFont, InputFont, SidebarMenu, SidebarMenuAccent, IconLibrary, TooltipSettings, BlockquoteSettings,
  Components, SidebarSettings, HeaderSettings, Section, RoleGroup, RoleDef, ContrastKind, TokenDef, TokenKind,
  Tier, ControlDef,
} from "./schema.ts";

export { presets, PRESET_NAMES } from "./presets/index.ts";
export type { PresetName } from "./presets/index.ts";

export { validateBundle } from "./validate.ts";
export type { ValidationResult } from "./validate.ts";

export { toCssVars, cssDeclarations, VARIANT_ATTRS, SETTING_ATTRS } from "./css.ts";
export type { CssVars } from "./css.ts";

export {
  INTERACTION_TABLES, STATES, FAMILIES, styleFor, cssValue, styleCss, resolveValue, resolveStyle,
} from "./interaction.ts";
export type { State, Family, Source, Value, Style, Cell, Row, CellRef, InteractionTables } from "./interaction.ts";

export {
  CSS_NAMED_COLORS, isCssColor, isCssLength, isNumeric, isCssTime, isCssShadow, isFontStack, fontFamilies,
  firstFontFamily, isCustomPropertyName,
} from "./values.ts";

// E3 (foundry-bfs): DESIGN.md export and the import it round-trips through (E2 deepens the import).
export { exportDesignMd } from "./designmd/export.ts";
export type { DesignMdOptions } from "./designmd/export.ts";
export { importDesignMd, fillRoles } from "./designmd/import.ts";
// E2 (foundry-z7z): the importer's freeform path, for callers that show or reuse its mapping (U3's report).
export { roleForName, normName, looseSection, sameColor } from "./designmd/freeform.ts";
export type { ImportReport, ImportResult } from "./designmd/import.ts";
export {
  SPEC_SECTIONS, AGENT_PROMPT_GUIDE, CHANGELOG, GEN_OPEN, GEN_CLOSE, specSection,
} from "./designmd/sections.ts";

// E4 (foundry-7v8): the design/ export set.
export { exportFiles, canonicalBundle, EXPORT_PATHS } from "./export/files.ts";
export type { ExportOptions } from "./export/files.ts";
export { bundleSlug, SHADCN_CLI, STUDIO_URL, registryUrl, installCommands, installList, handoffMd } from "./export/handoff.ts";
// The single-file emitters behind exportFiles, for the studio's Get Code tabs (U4), which render one file at a time.
export { themeCss, tailwindCss, fontsCss } from "./export/css.ts";
export { tokensJson } from "./export/tokens-json.ts";
export { licensesMd } from "./export/licenses.ts";
export { DTCG_EXTENSION_KEY } from "./export/tokens-json.ts";

// E7 (foundry-g3a): the shadcn registry export (design/registry/**).
export {
  exportRegistry, catalogItem, themeItem, themeCssVars, mainFile, fileClosure, REGISTRY_DIR, REGISTRY_ITEM_SCHEMA,
  REGISTRY_SCHEMA, THEME_ITEM, PROOF_ITEM, ICONIFY,
} from "./registry/index.ts";
export type { RegistryItem, RegistryFile, RegistryFileType } from "./registry/index.ts";
export { EXPORT_STATE_SELECTORS, familyRules, restingLook, slotClass, familyClass, familyFocusClass, variantClass } from "./registry/css.ts";
export { proofSource, fontUrls } from "./registry/proof.ts";

export { parseColor, toHex, toSrgb, dtcgColor, isLintSafeColor, NAMED_COLOR_HEX } from "./color.ts";
export type { ParsedColor, ColorSpace } from "./color.ts";
export { googleFont, googleFontsUrl, SYSTEM_FACES, SYSTEM_FAMILIES } from "./google-fonts.ts";
export type { GoogleFont } from "./google-fonts.ts";

// E5 (foundry-mwo): the contrast engine (WCAG 2.2; the PRD contrast oracle as data).
export {
  checkContrast, contrastRatio, ratioOf, relativeLuminance, over, rgbaHex, failingColors, textKind, CONTRAST_THRESHOLDS,
  LARGE_TEXT, CONTRAST_ORACLE,
} from "./contrast.ts";
export type { ContrastPair, ContrastReport, FailingColors, OracleEntry } from "./contrast.ts";
export { toRgba, srgbToLinear, linearToSrgb, linearSrgbToOklab, oklabToLinearSrgb, srgbToOklch, oklchToSrgb } from "./color.ts";
export type { Rgba } from "./color.ts";
