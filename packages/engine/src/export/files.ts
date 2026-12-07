// exportFiles — the whole `design/` set for a bundle, keyed by path (CONTRACT § Engine, § The export set):
// DESIGN.md, fonts.css, theme.css, tailwind.css, tokens.json, HANDOFF.md, LICENSES.md and
// bundle.foundry.json. `design/registry/**` is exportRegistry's (E7). The studio's Get Code drawer (U4) and
// the CLI (`foundry export`, E6) both call this; every file is a pure function of the bundle.
import { darkCopyDiff, exportDesignMd, orderedKeys, proseOrder, unsetDarkRoles, type DesignMdOptions } from "../designmd/export.ts";
import { ROLE_KEYS, TOKEN_KEYS, VARIANT_KEYS, type Bundle } from "../schema.ts";
import { fontsCss, tailwindCss, themeCss } from "./css.ts";
import { handoffMd } from "./handoff.ts";
import { licensesMd } from "./licenses.ts";
import { tokensJson } from "./tokens-json.ts";

export type ExportOptions = DesignMdOptions;

/** The paths exportFiles writes, in the order the export set lists them. */
export const EXPORT_PATHS = [
  "design/DESIGN.md", "design/fonts.css", "design/theme.css", "design/tailwind.css", "design/tokens.json",
  "design/HANDOFF.md", "design/LICENSES.md", "design/bundle.foundry.json",
] as const;

const pick = <T>(rec: Record<string, T> | undefined, keys: readonly string[]): Record<string, T> => {
  const r = rec ?? {};
  return Object.fromEntries(orderedKeys(r, keys).map((k) => [k, r[k]!]));
};

/**
 * The bundle as bundle.foundry.json writes it: keys in the schema's order (roles, tokens, variants), prose in
 * the order DESIGN.md writes it, `unset` always a boolean, and an `unset` dark mode that is not exported
 * written as the stored copy DESIGN.md gives back: light's roles plus `foundry.dark-copy`, the roles where the
 * copy differs (R2: the copy does not follow later light edits). So a bundle and the import of its own
 * DESIGN.md write the same bytes (W-DoD step 11: export → import → export, `diff -r` empty).
 */
export function canonicalBundle(b: Bundle, opts: ExportOptions = {}): Bundle {
  const lightRoles = pick(b.modes?.light?.roles, ROLE_KEYS);
  const darkDropped = !!b.modes?.dark?.unset && !opts.includeUnset;
  const prose = b.prose ?? {};
  return {
    name: b.name,
    modes: {
      light: { roles: lightRoles, unset: !!b.modes?.light?.unset },
      dark: {
        roles: darkDropped ? pick(unsetDarkRoles(lightRoles, darkCopyDiff(b)), ROLE_KEYS) : pick(b.modes?.dark?.roles, ROLE_KEYS),
        unset: !!b.modes?.dark?.unset,
      },
    },
    tokens: pick(b.tokens, TOKEN_KEYS),
    variants: pick(b.variants as unknown as Record<string, string>, VARIANT_KEYS) as unknown as Bundle["variants"],
    components: b.components,
    sidebar: b.sidebar,
    header: b.header,
    icons: b.icons,
    custom: b.custom ?? {},
    rules: b.rules ?? [],
    prose: Object.fromEntries(proseOrder(prose).map((k) => [k, prose[k]!])),
  };
}

export function exportFiles(bundle: Bundle, opts: ExportOptions = {}): Record<string, string> {
  return {
    "design/DESIGN.md": exportDesignMd(bundle, opts),
    "design/fonts.css": fontsCss(bundle),
    "design/theme.css": themeCss(bundle, opts),
    "design/tailwind.css": tailwindCss(bundle, opts),
    "design/tokens.json": tokensJson(bundle, opts),
    "design/HANDOFF.md": handoffMd(bundle, opts),
    "design/LICENSES.md": licensesMd(bundle),
    "design/bundle.foundry.json": `${JSON.stringify(canonicalBundle(bundle, opts), null, 2)}\n`,
  };
}
