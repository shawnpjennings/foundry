// validateBundle — runtime validation of the token graph (E1 AC 1, AC 8).
// Structure and enum checks are strict; value checks are syntactic (see values.ts). Roles are a closed
// set (unknown data belongs in `custom`); only background, foreground and primary are required per mode,
// because an import may leave roles undefined and report them. Tokens, variants and group settings are
// required: an importer fills what its source does not say.
import {
  BLOCKQUOTE_SIZES, GROUP_VARS, ICON_LIBRARIES, MODES, REQUIRED_ROLES, RESERVED_VAR_KEYS, ROLE_BY_KEY,
  SIDEBAR_MENU_ACCENTS, SIDEBAR_MENUS, TOKENS, TOKEN_BY_KEY, TOOLTIP_FONTS, VARIANT_KEYS, VARIANT_VALUES,
  type TokenDef,
} from "./schema.ts";
import { isCssColor, isCssLength, isCssShadow, isCssTime, isCustomPropertyName, isFontStack, isNumeric } from "./values.ts";

export interface ValidationResult {
  ok: boolean;
  /** Required roles that are absent, as `"<mode>.<role>"` (e.g. `"dark.primary"`). */
  missing: string[];
  /** Every problem, one sentence each, prefixed with its path. */
  errors: string[];
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const q = (v: unknown) => JSON.stringify(v);
const oneOf = (list: readonly string[]) => list.join(" | ");

export function validateBundle(x: unknown): ValidationResult {
  const missing: string[] = [];
  const errors: string[] = [];
  const err = (path: string, msg: string) => errors.push(`${path}: ${msg}`);
  const done = (): ValidationResult => ({ ok: errors.length === 0, missing, errors });

  if (!isObj(x)) {
    err("bundle", "must be an object");
    return done();
  }

  // name
  if (typeof x.name !== "string" || x.name.trim() === "") err("name", "must be a non-empty string");

  // modes
  if (!isObj(x.modes)) {
    err("modes", "must be an object with light and dark");
    for (const m of MODES) for (const r of REQUIRED_ROLES) missing.push(`${m}.${r}`);
  } else {
    for (const k of Object.keys(x.modes)) if (!(MODES as readonly string[]).includes(k)) err(`modes.${k}`, `unknown mode (expected ${oneOf(MODES)})`);
    for (const m of MODES) {
      const mode = x.modes[m];
      if (!isObj(mode)) {
        err(`modes.${m}`, "missing mode");
        for (const r of REQUIRED_ROLES) missing.push(`${m}.${r}`);
        continue;
      }
      if (mode.unset !== undefined && typeof mode.unset !== "boolean") err(`modes.${m}.unset`, "must be a boolean");
      for (const k of Object.keys(mode)) if (k !== "roles" && k !== "unset") err(`modes.${m}.${k}`, "unknown field (a mode holds roles and unset)");
      const roles = isObj(mode.roles) ? mode.roles : undefined;
      if (!roles) err(`modes.${m}.roles`, "must be an object");
      for (const r of REQUIRED_ROLES) {
        const v = roles?.[r];
        if (typeof v !== "string" || v.trim() === "") {
          missing.push(`${m}.${r}`);
          err(`modes.${m}.roles.${r}`, "required role is missing");
        }
      }
      if (roles)
        for (const [k, v] of Object.entries(roles)) {
          if (!ROLE_BY_KEY.has(k)) {
            err(`modes.${m}.roles.${k}`, "not a role (keep it in custom)");
            continue;
          }
          if (v === undefined) continue;
          if (!isCssColor(v)) err(`modes.${m}.roles.${k}`, `${q(v)} is not a CSS colour`);
        }
    }
  }

  // tokens
  if (!isObj(x.tokens)) err("tokens", "must be an object");
  else {
    for (const def of TOKENS) {
      const v = x.tokens[def.key];
      if (v === undefined) err(`tokens.${def.key}`, "missing token");
      else checkToken(def, v, err);
    }
    for (const k of Object.keys(x.tokens)) if (!TOKEN_BY_KEY.has(k)) err(`tokens.${k}`, "not a token (keep it in custom)");
  }

  // variants
  if (!isObj(x.variants)) err("variants", "must be an object");
  else {
    for (const k of VARIANT_KEYS) {
      const v = x.variants[k];
      const allowed = VARIANT_VALUES[k] as readonly string[];
      if (v === undefined) err(`variants.${k}`, `missing (one of ${oneOf(allowed)})`);
      else if (typeof v !== "string" || !allowed.includes(v)) err(`variants.${k}`, `${q(v)} is not one of ${oneOf(allowed)}`);
    }
    for (const k of Object.keys(x.variants)) if (!(VARIANT_KEYS as string[]).includes(k)) err(`variants.${k}`, "unknown variant");
  }

  // components
  if (!isObj(x.components)) err("components", "must be an object");
  else checkComponents(x.components, err);

  // sidebar
  if (!isObj(x.sidebar)) err("sidebar", "must be an object with width, menu, menuAccent");
  else {
    if (!isCssLength(x.sidebar.width)) err("sidebar.width", `${q(x.sidebar.width)} is not a CSS length`);
    if (!(SIDEBAR_MENUS as readonly unknown[]).includes(x.sidebar.menu)) err("sidebar.menu", `${q(x.sidebar.menu)} is not one of ${oneOf(SIDEBAR_MENUS)}`);
    if (!(SIDEBAR_MENU_ACCENTS as readonly unknown[]).includes(x.sidebar.menuAccent))
      err("sidebar.menuAccent", `${q(x.sidebar.menuAccent)} is not one of ${oneOf(SIDEBAR_MENU_ACCENTS)}`);
  }

  // header
  if (!isObj(x.header)) err("header", "must be an object with height, sticky");
  else {
    if (!isCssLength(x.header.height)) err("header.height", `${q(x.header.height)} is not a CSS length`);
    if (typeof x.header.sticky !== "boolean") err("header.sticky", "must be a boolean");
  }

  // icons
  if (!isObj(x.icons)) err("icons", "must be an object with library");
  else if (!(ICON_LIBRARIES as readonly unknown[]).includes(x.icons.library)) err("icons.library", `${q(x.icons.library)} is not one of ${oneOf(ICON_LIBRARIES)}`);

  // custom tokens
  if (!isObj(x.custom)) err("custom", "must be an object (use {} for none)");
  else
    for (const [k, v] of Object.entries(x.custom)) {
      if (!isCustomPropertyName(k)) err(`custom.${k}`, "is not usable as a CSS custom property name");
      else if (RESERVED_VAR_KEYS.has(k)) err(`custom.${k}`, `collides with ${k in GROUP_VARS ? "a group setting" : ROLE_BY_KEY.has(k) ? "a role" : "a token"} of the same name`);
      if (typeof v !== "string" || v.trim() === "") err(`custom.${k}`, "value must be a non-empty string");
      else if (/[;{}]/.test(v)) err(`custom.${k}`, `${q(v)} would break out of its declaration`);
    }

  // rules and prose
  if (!Array.isArray(x.rules)) err("rules", "must be an array of strings (use [] for none)");
  else x.rules.forEach((r, i) => { if (typeof r !== "string") err(`rules[${i}]`, "must be a string"); });
  if (!isObj(x.prose)) err("prose", "must be an object keyed by heading (use {} for none)");
  else for (const [k, v] of Object.entries(x.prose)) if (typeof v !== "string") err(`prose.${q(k)}`, "must be a string");

  for (const k of Object.keys(x))
    if (!["name", "modes", "tokens", "variants", "components", "sidebar", "header", "icons", "custom", "rules", "prose"].includes(k))
      err(k, "unknown field");

  return done();
}

function checkToken(def: TokenDef, v: unknown, err: (p: string, m: string) => void) {
  const p = `tokens.${def.key}`;
  if (typeof v !== "string" || v.trim() === "") return err(p, "must be a non-empty string");
  switch (def.kind) {
    case "length":
      if (!isCssLength(v)) err(p, `${q(v)} is not a CSS length`);
      break;
    case "shadow":
      if (!isCssShadow(v)) err(p, `${q(v)} is not a box-shadow value`);
      break;
    case "font":
      if (!isFontStack(v)) err(p, `${q(v)} is not a font-family list`);
      break;
    case "number": {
      if (!isNumeric(v)) return err(p, `${q(v)} is not a number`);
      const n = Number(v);
      if ((def.min !== undefined && n < def.min) || (def.max !== undefined && n > def.max)) err(p, `${v} is outside ${def.min}–${def.max}`);
      break;
    }
  }
}

function checkComponents(c: Obj, err: (p: string, m: string) => void) {
  const t = c.tooltip;
  if (!isObj(t)) err("components.tooltip", "must be an object with arrow and delay");
  else {
    if (!(t.arrow === "none" || isCssLength(t.arrow))) err("components.tooltip.arrow", `${q(t.arrow)} is not a CSS length or "none"`);
    if (!isCssTime(t.delay)) err("components.tooltip.delay", `${q(t.delay)} is not a CSS time`);
    if (t.closeDelay !== undefined && !isCssTime(t.closeDelay)) err("components.tooltip.closeDelay", `${q(t.closeDelay)} is not a CSS time`);
    if (t.font !== undefined && !(TOOLTIP_FONTS as readonly unknown[]).includes(t.font)) err("components.tooltip.font", `${q(t.font)} is not one of ${oneOf(TOOLTIP_FONTS)}`);
    if (t.maxWidth !== undefined && !(t.maxWidth === "none" || isCssLength(t.maxWidth))) err("components.tooltip.maxWidth", `${q(t.maxWidth)} is not a CSS length or "none"`);
  }
  for (const k of ["radio", "avatar"] as const) {
    const s = c[k];
    if (s === undefined) continue;
    if (!isObj(s) || !isCssLength(s.radius)) err(`components.${k}.radius`, `${q(isObj(s) ? s.radius : s)} is not a CSS length`);
  }
  const b = c.blockquote;
  if (b !== undefined) {
    if (!isObj(b)) err("components.blockquote", "must be an object");
    else {
      if (!(isCssLength(b.ruleWidth) || (typeof b.ruleWidth === "string" && /^bw-(thin|default|heavy)$/.test(b.ruleWidth))))
        err("components.blockquote.ruleWidth", `${q(b.ruleWidth)} is not a border-width token or a CSS length`);
      if (typeof b.ruleColor !== "string" || !ROLE_BY_KEY.has(b.ruleColor)) err("components.blockquote.ruleColor", `${q(b.ruleColor)} is not a role`);
      if (typeof b.italic !== "boolean") err("components.blockquote.italic", "must be a boolean");
      if (!(BLOCKQUOTE_SIZES as readonly unknown[]).includes(b.size)) err("components.blockquote.size", `${q(b.size)} is not one of ${oneOf(BLOCKQUOTE_SIZES)}`);
    }
  }
}
