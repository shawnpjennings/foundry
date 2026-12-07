// importDesignMd — a DESIGN.md back into a bundle, with a report (CONTRACT § Engine: { bundle?, report }).
//
// Two paths:
//   1. A Foundry export (the front matter has a `foundry` block): the front matter is the bundle's truth.
//      Light roles come from `colors` (+ `foundry.light`), everything else from the block; rules from the
//      Do's and Don'ts list (the generated one when there is one); prose from each section with the
//      generated blocks removed. import(export(bundle)) deep-equals the bundle (E3 AC 1, 2).
//   2. Any other DESIGN.md (Google front matter and/or freeform markdown): ./freeform.ts (E2, foundry-z7z).
//      Roles the source states, custom tokens for the colours no role takes, undefined references, fonts,
//      prose-vs-token warnings. Roles it does not state stay undefined; `fillRoles` completes them from the
//      schema's fallbacks when a bundle is stored (the studio's confirm, `foundry import`). Dark is an `unset`
//      copy of light. Rules come from the Do's and Don'ts section, numbered or not ("7. Do's and Don'ts").
// An `unset` dark mode is the copy the bundle stores (R2), not a live mirror of light: path 1 gives it back as
// light plus `foundry.dark-copy` (the roles where the stored copy had drifted from light), and fillRoles
// completes it without replacing it.
// Errors (no bundle): front matter that is not valid YAML, two sections with the same spec name (the
// spec's "Duplicate section heading: error"), or a result validateBundle rejects.
import { neutral } from "../presets/neutral.ts";
import { unsetDarkRoles } from "./export.ts";
import { ROLE_BY_KEY, ROLE_KEYS, completeRoles, type Bundle, type Mode } from "../schema.ts";
import { validateBundle } from "../validate.ts";
import { parseYaml } from "../yaml.ts";
import { findSection, fromFreeform } from "./freeform.ts";
import {
  PREAMBLE, headingKey, listItems, specSection, splitDoc, splitGenerated, trimBody, type DocSection,
} from "./sections.ts";

export interface ImportReport {
  mapped: { name: string; role: string; value: string }[];
  /** Kept as bundle.custom[name]. */
  unmapped: { name: string; value: string; note?: string }[];
  undefinedReferences: string[];
  rules: string[];
  warnings: { message: string; [k: string]: unknown }[];
  /** Non-empty ⇒ bundle undefined. */
  errors: string[];
}

export interface ImportResult {
  bundle?: Bundle;
  report: ImportReport;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const stringMap = (v: unknown): Record<string, string> =>
  isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, str(x)])) : {};
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * A bundle with every role of every mode defined: the schema's fallback chain (ROLES[].fallback) first, then
 * Neutral for the roles with no fallback (chart-1…5). An import leaves the roles its source does not state
 * undefined (E2 AC 1, 4 compare only the roles it defines); this is what the studio and `foundry import` store.
 * An `unset` dark keeps its own copy: a role it lacks comes from light, then the same fallbacks (a fresh
 * import's copy is light's, so it fills to light's values; a stored copy that has drifted keeps its values).
 */
export function fillRoles(bundle: Bundle): Bundle {
  const fill = (roles: Record<string, string> | undefined): Record<string, string> => {
    const out = completeRoles({ ...(roles ?? {}) });
    for (const k of ROLE_KEYS) if (out[k] === undefined && neutral.modes.light.roles[k] !== undefined) out[k] = neutral.modes.light.roles[k]!;
    return out;
  };
  const light: Mode = { ...bundle.modes.light, roles: fill(bundle.modes.light.roles) };
  const dark: Mode = bundle.modes.dark.unset
    ? { ...bundle.modes.dark, roles: fill({ ...bundle.modes.light.roles, ...bundle.modes.dark.roles }) }
    : { ...bundle.modes.dark, roles: fill(bundle.modes.dark.roles) };
  return { ...bundle, modes: { light, dark } };
}

/** Sections as read: source prose (generated blocks removed) and the lines of each. */
interface ReadSection extends DocSection {
  source: string;
  generated: string[];
  hasGenerated: boolean;
}

export function importDesignMd(text: string): ImportResult {
  const report: ImportReport = { mapped: [], unmapped: [], undefinedReferences: [], rules: [], warnings: [], errors: [] };
  const fail = (msg: string): ImportResult => {
    report.errors.push(msg);
    return { report };
  };
  const doc = splitDoc(String(text ?? ""));

  let fm: Obj = {};
  if (doc.frontMatter !== null) {
    try {
      const parsed = parseYaml(doc.frontMatter);
      if (parsed !== null && parsed !== undefined && !isObj(parsed)) return fail("front matter: not a YAML mapping");
      fm = (parsed as Obj) ?? {};
    } catch (e) {
      return fail(`front matter: not valid YAML (${e instanceof Error ? e.message.split("\n")[0] : String(e)})`);
    }
  }

  // Duplicate sections (by spec name for spec sections, by heading otherwise) are an error, per the spec.
  const seen = new Map<string, string>();
  for (const s of doc.sections) {
    const id = specSection(s.heading) ?? headingKey(s.heading);
    const prev = seen.get(id);
    if (prev !== undefined) report.errors.push(`duplicate section: "## ${prev}" and "## ${s.heading}"`);
    else seen.set(id, s.heading);
  }
  if (report.errors.length) return { report };

  const sections: ReadSection[] = doc.sections.map((s) => ({ ...s, ...splitGenerated(s.lines) }));
  const prose: Record<string, string> = {};
  const preamble = trimBody(doc.preamble);
  if (preamble !== "") prose[PREAMBLE] = preamble;
  for (const s of sections) if (s.source !== "") prose[s.heading] = s.source;

  const foundryExport = isObj(fm.foundry);
  const dnd = foundryExport ? sections.find((s) => specSection(s.heading) === "Do's and Don'ts") : findSection(sections, "Do's and Don'ts");
  const rules = dnd ? (dnd.hasGenerated ? listItems(dnd.generated) : listItems(dnd.source.split("\n"))) : [];
  report.rules = [...rules];

  const bundle = foundryExport
    ? fromFoundryBlock(fm, fm.foundry as Obj, doc.title, report)
    : fromFreeform({ frontMatter: fm, title: doc.title, sections: sections.map((s) => ({ heading: s.heading, source: s.source })), preamble }, report);
  bundle.rules = rules;
  bundle.prose = prose;

  const v = validateBundle(bundle);
  if (!v.ok) {
    report.errors.push(...v.errors);
    return { report };
  }
  return { bundle, report };
}

// ---------------------------------------------------------------------------------------------------
// path 1: a Foundry export
// ---------------------------------------------------------------------------------------------------

function fromFoundryBlock(fm: Obj, block: Obj, title: string | null, report: ImportReport): Bundle {
  const light: Record<string, string> = {};
  const custom: Record<string, string> = stringMap(block.custom);
  for (const [k, v] of Object.entries(isObj(fm.colors) ? fm.colors : {})) {
    if (ROLE_BY_KEY.has(k)) light[k] = str(v);
    else if (!(k in custom)) custom[k] = str(v);
  }
  const lightExtra = isObj(block.light) ? block.light : {};
  for (const [k, v] of Object.entries(lightExtra)) if (k !== "unset") light[k] = str(v);
  for (const [k, value] of Object.entries(light)) report.mapped.push({ name: k, role: k, value });
  for (const [name, value] of Object.entries(custom)) report.unmapped.push({ name, value });

  const lightMode: Mode = { roles: light, unset: lightExtra.unset === true };
  let dark: Mode;
  if (isObj(block.dark)) {
    const { unset, ...roles } = block.dark;
    dark = { roles: stringMap(roles), unset: unset === true };
  } else {
    dark = { roles: unsetDarkRoles(light, stringMap(block["dark-copy"])), unset: true };
  }
  const name = str(fm.name).trim() || str(title).trim() || "Imported";
  return {
    name,
    modes: { light: lightMode, dark },
    tokens: stringMap(block.tokens),
    variants: stringMap(block.variants) as unknown as Bundle["variants"],
    components: (isObj(block.components) ? clone(block.components) : {}) as Bundle["components"],
    sidebar: (isObj(block.sidebar) ? clone(block.sidebar) : {}) as unknown as Bundle["sidebar"],
    header: (isObj(block.header) ? clone(block.header) : {}) as unknown as Bundle["header"],
    icons: (isObj(block.icons) ? clone(block.icons) : { library: "lucide" }) as Bundle["icons"],
    custom,
    rules: [],
    prose: {},
  };
}

