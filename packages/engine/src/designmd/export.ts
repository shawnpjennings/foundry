// exportDesignMd — the bundle as a DESIGN.md (E3, foundry-bfs; PRD R5).
//
// Front matter: the Google spec's `colors` (every light role the pinned linter accepts), `typography`,
// `rounded` and `spacing` (derived from the tokens, so a spec-only tool sees the theme), then Foundry's
// `foundry` block, which carries everything the bundle holds that the spec has no key for: behaviors
// (`variants`), `sidebar`, `header`, `components`, `icons`, every token by key, custom tokens, light
// colours the linter would reject (`light`) and the dark roles (`dark`, only when dark is designed or the
// export asks for `includeUnset` — I-08). An `unset` dark mode left out of the export is the undesigned copy
// the bundle stores (R2: it starts as a copy of light and does not follow later light edits); when light has
// been edited since the copy was taken, `dark-copy` records only the roles where the stored copy differs, so
// the file imports back to the same bundle. It is not a theme: theme.css, tokens.json and `dark` stay without
// it. The front matter is the bundle's truth; importDesignMd reads it back.
//
// Body: `# <name>`, the preamble, then the eight spec sections in spec order (a source alias heading such as
// "Elevation" keeps its own words), the source's unknown sections in source order, `## Agent Prompt Guide`,
// and a source `## Changelog` last. Each section is the source prose verbatim followed by a generated block
// (sections.ts GEN_OPEN/GEN_CLOSE). Overview is generated only when the source has none; Do's and Don'ts is
// generated from bundle.rules unless the source list already says exactly those rules.
import { isLintSafeColor } from "../color.ts";
import { ICON_WORDS, VARIANT_WORDS, groupLines, variantLines } from "../describe.ts";
import { googleFont } from "../google-fonts.ts";
import { ROLE_BY_KEY, ROLE_KEYS, TOKEN_BY_KEY, TOKEN_KEYS, type Bundle } from "../schema.ts";
import { firstFontFamily } from "../values.ts";
import { toYaml, type YamlValue } from "../yaml.ts";
import {
  AGENT_PROMPT_GUIDE, CHANGELOG, GEN_CLOSE, GEN_OPEN, PREAMBLE, SPEC_SECTIONS, headingKey, isAgentPromptGuide,
  isChangelog, listItems, specSection, type SpecSection,
} from "./sections.ts";

export interface DesignMdOptions {
  /** Export a mode marked `unset` too (CLI `--include-unset`). */
  includeUnset?: boolean;
}

type Rec = Record<string, string>;

/** Keys in the schema's order first, then any others in the record's own order. */
export function orderedKeys(rec: Record<string, unknown>, known: readonly string[]): string[] {
  const own = Object.keys(rec);
  const set = new Set(own);
  return [...known.filter((k) => set.has(k)), ...own.filter((k) => !known.includes(k))];
}

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const code = (v: unknown) => `\`${str(v).replace(/`/g, "'")}\``;

/** Whether the dark mode goes into this export. */
export const darkExported = (b: Bundle, opts: DesignMdOptions = {}) => !!b.modes?.dark && (!b.modes.dark.unset || !!opts.includeUnset);

/**
 * The roles where an `unset` dark mode's stored copy differs from light (key order: the schema's). Empty when
 * dark is designed, or when the copy still matches light (every preset, every fresh import). An unset mode is
 * the copy taken when it was created, not a live mirror (W-DoD step 4: a light edit leaves the dark pane as
 * it was), so a light edit made since leaves the two apart; this is what the export keeps of that difference.
 */
export function darkCopyDiff(b: Bundle): Rec {
  if (!b.modes?.dark?.unset) return {};
  const light: Rec = b.modes.light?.roles ?? {};
  const dark: Rec = b.modes.dark.roles ?? {};
  const out: Rec = {};
  for (const k of orderedKeys(dark, ROLE_KEYS)) if (dark[k] !== undefined && str(dark[k]) !== str(light[k])) out[k] = str(dark[k]);
  return out;
}

/** The unset dark copy the import of an export gives back: light's roles with the recorded differences. */
export function unsetDarkRoles(light: Rec, diff: Rec): Rec {
  return { ...light, ...diff };
}

// ---------------------------------------------------------------------------------------------------
// dimensions (the spec's typography, rounded and spacing want px | rem | em)
// ---------------------------------------------------------------------------------------------------

export function parseDim(v: unknown): { value: number; unit: string } | null {
  const s = str(v).trim();
  if (s === "0") return { value: 0, unit: "px" };
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(px|rem|em)$/i.exec(s);
  return m ? { value: Number(m[1]), unit: m[2]!.toLowerCase() } : null;
}
const fmtNum = (n: number, places = 4) => String(Math.round(n * 10 ** places) / 10 ** places);
const dim = (d: { value: number; unit: string }, factor = 1) => `${fmtNum(d.value * factor, d.unit === "px" ? 2 : 4)}${d.unit}`;

/** Type scale step n: font-size-base × type-ratio^n, in the base's unit (null when either is unusable). */
export function typeStep(b: Bundle, n: number): string | null {
  const base = parseDim(b.tokens?.["font-size-base"]);
  const ratio = Number(b.tokens?.["type-ratio"]);
  if (!base || !Number.isFinite(ratio) || ratio <= 0) return null;
  return dim(base, ratio ** n);
}

/** The Tailwind-style radius ladder read from `radius` (sm 0.6×, md 0.8×, lg 1×, xl 1.4×). */
export const RADIUS_LADDER: readonly [string, number][] = [["sm", 0.6], ["md", 0.8], ["lg", 1], ["xl", 1.4]];

/** The served weight nearest the wanted one for a Google family; the wanted weight otherwise. */
function weightFor(stack: unknown, want: number): number {
  const g = googleFont(firstFontFamily(str(stack)));
  if (!g || !g.weights.length) return want;
  return [...g.weights].sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0]!;
}

// ---------------------------------------------------------------------------------------------------
// front matter
// ---------------------------------------------------------------------------------------------------

function typography(b: Bundle): Record<string, YamlValue> {
  const t = b.tokens ?? {};
  const out: Record<string, YamlValue> = {};
  const labelStack = b.variants?.labelFont === "heading" ? t["font-heading"] : t["font-body"];
  const level = (name: string, stack: unknown, step: number, weight: number, tracking?: unknown) => {
    const family = firstFontFamily(str(stack));
    if (!family) return;
    const l: Record<string, YamlValue> = { fontFamily: family };
    const size = typeStep(b, step);
    if (size) l.fontSize = size;
    l.fontWeight = weightFor(stack, weight);
    if (tracking !== undefined && parseDim(tracking)) l.letterSpacing = str(tracking).trim() === "0" ? "0px" : str(tracking).trim();
    out[name] = l;
  };
  level("h1", t["font-heading"], 4, 700);
  level("h2", t["font-heading"], 3, 700);
  level("h3", t["font-heading"], 2, 700);
  level("h4", t["font-heading"], 1, 700);
  level("body-lg", t["font-body"], 1, 400);
  level("body-md", t["font-body"], 0, 400);
  level("body-sm", t["font-body"], -1, 400);
  level("label-md", labelStack, -1, 500, t["tracking-label"]);
  level("button", labelStack, -1, 500, t["tracking-button"]);
  level("code", t["font-mono"], -1, 400);
  return out;
}

function rounded(b: Bundle): Record<string, YamlValue> {
  const r = parseDim(b.tokens?.radius);
  const out: Record<string, YamlValue> = { none: "0px" };
  if (r) for (const [name, f] of RADIUS_LADDER) out[name] = dim(r, f);
  out.full = "9999px";
  return out;
}

function spacing(b: Bundle): Record<string, YamlValue> {
  const out: Record<string, YamlValue> = {};
  const base = parseDim(b.tokens?.["spacing-base"]);
  if (base) out.base = dim(base);
  const density = Number(b.tokens?.density);
  if (str(b.tokens?.density).trim() !== "" && Number.isFinite(density)) out.density = density;
  const sw = parseDim(b.sidebar?.width);
  if (sw) out["sidebar-width"] = dim(sw);
  const hh = parseDim(b.header?.height);
  if (hh) out["header-height"] = dim(hh);
  return out;
}

const plainData = (v: unknown): YamlValue => JSON.parse(JSON.stringify(v ?? null)) as YamlValue;

/** The `foundry` block (see the header for what each key carries). */
export function foundryBlock(b: Bundle, opts: DesignMdOptions = {}): Record<string, YamlValue> {
  const light: Rec = b.modes?.light?.roles ?? {};
  const block: Record<string, YamlValue> = {
    variants: plainData(b.variants),
    sidebar: plainData(b.sidebar),
    header: plainData(b.header),
    components: plainData(b.components),
    icons: plainData(b.icons),
  };
  const tokens = b.tokens ?? {};
  block.tokens = Object.fromEntries(orderedKeys(tokens, TOKEN_KEYS).map((k) => [k, str(tokens[k])]));
  if (b.custom && Object.keys(b.custom).length) block.custom = Object.fromEntries(Object.entries(b.custom).map(([k, v]) => [k, str(v)]));
  const overflow = orderedKeys(light, ROLE_KEYS).filter((k) => !isLintSafeColor(light[k]));
  if (b.modes?.light?.unset || overflow.length) {
    const l: Record<string, YamlValue> = b.modes?.light?.unset ? { unset: true } : {};
    for (const k of overflow) l[k] = str(light[k]);
    block.light = l;
  }
  if (darkExported(b, opts)) {
    const dark: Rec = b.modes.dark.roles ?? {};
    const d: Record<string, YamlValue> = b.modes.dark.unset ? { unset: true } : {};
    for (const k of orderedKeys(dark, ROLE_KEYS)) d[k] = str(dark[k]);
    block.dark = d;
  } else {
    const diff = darkCopyDiff(b);
    if (Object.keys(diff).length) block["dark-copy"] = diff;
  }
  return block;
}

export function frontMatter(b: Bundle, opts: DesignMdOptions = {}): Record<string, YamlValue> {
  const light: Rec = b.modes?.light?.roles ?? {};
  const colors: Record<string, YamlValue> = {};
  for (const k of orderedKeys(light, ROLE_KEYS)) if (isLintSafeColor(light[k])) colors[k] = str(light[k]);
  const fm: Record<string, YamlValue> = { version: "alpha", name: str(b.name) };
  if (Object.keys(colors).length) fm.colors = colors;
  const typo = typography(b);
  if (Object.keys(typo).length) fm.typography = typo;
  fm.rounded = rounded(b);
  const sp = spacing(b);
  if (Object.keys(sp).length) fm.spacing = sp;
  fm.foundry = foundryBlock(b, opts);
  return fm;
}

// ---------------------------------------------------------------------------------------------------
// generated prose
// ---------------------------------------------------------------------------------------------------

const noShadows = (b: Bundle) => ["shadow", "shadow-sm", "shadow-md", "shadow-lg"].every((k) => str(b.tokens?.[k]).trim() === "none");
const isZero = (v: unknown) => /^0(?:\.0*)?(?:px|rem|em)?$/.test(str(v).trim());

function modesSentence(b: Bundle, opts: DesignMdOptions): string {
  if (!b.modes?.dark?.unset) return "It has a light and a dark mode, both designed.";
  if (opts.includeUnset) return "It has a designed light mode; the dark values in this file are an undesigned copy (the mode is marked `unset`).";
  return "It has a light mode; dark mode is `unset` (not designed yet) and is not part of this export.";
}

function genOverview(b: Bundle, opts: DesignMdOptions): string[] {
  const t = b.tokens ?? {};
  const fam = (k: string) => firstFontFamily(str(t[k])) || "the system font";
  const corners = isZero(t.radius) ? `Corners are square (\`radius\` ${str(t.radius)})` : `Corners are rounded to \`radius\` ${str(t.radius)}`;
  const depth = noShadows(b) ? "there are no shadows" : "surfaces lift with the shadow ladder (`shadow-sm`, `shadow-md`, `shadow-lg`)";
  const v = b.variants ?? ({} as Bundle["variants"]);
  const vw = (k: keyof typeof VARIANT_WORDS) => VARIANT_WORDS[k][str(v[k])] ?? `\`${k}\` is \`${str(v[k])}\``;
  return [
    `${str(b.name)} is a theme for Foundry's component catalog (shadcn components on Base UI, styled only through CSS variables). ${modesSentence(b, opts)}`,
    "",
    `Headings are set in ${fam("font-heading")}, body text in ${fam("font-body")} and code in ${fam("font-mono")}. ${corners}, component borders are \`bw-default\` ${str(t["bw-default"])}, and ${depth}.`,
    "",
    `Behaviors: ${vw("interaction")}; ${vw("focus")}; ${vw("disabled")}.`,
  ];
}

function genColors(b: Bundle, opts: DesignMdOptions): string[] {
  const light: Rec = b.modes?.light?.roles ?? {};
  const withDark = darkExported(b, opts);
  const dark: Rec = withDark ? b.modes.dark.roles ?? {} : {};
  const keys = orderedKeys({ ...light, ...dark }, ROLE_KEYS);
  const out = [
    `Every colour role, by key. The light values are the front matter's \`colors\`${withDark ? "; the dark values are `foundry.dark`" : ""}. In CSS each role is a variable of the same name: \`var(--primary)\`.`,
    "",
    withDark ? "| Role | Key | Light | Dark |" : "| Role | Key | Light |",
    withDark ? "|---|---|---|---|" : "|---|---|---|",
  ];
  for (const k of keys) {
    const label = ROLE_BY_KEY.get(k)?.label ?? k;
    const cells = [label, code(k), light[k] !== undefined ? code(light[k]) : "—"];
    if (withDark) cells.push(dark[k] !== undefined ? code(dark[k]) : "—");
    out.push(`| ${cells.join(" | ")} |`);
  }
  if (!withDark && b.modes?.dark?.unset) out.push("", "Dark mode is `unset` and not exported (export with `--include-unset` to include the undesigned copy).");
  const custom = Object.entries(b.custom ?? {});
  if (custom.length) out.push("", `Custom tokens (not roles), each a CSS variable of the same name: ${custom.map(([k, v]) => `${code(k)} ${code(v)}`).join(", ")}.`);
  return out;
}

function genTypography(b: Bundle): string[] {
  const t = b.tokens ?? {};
  const steps: [string, number][] = [["h1", 4], ["h2", 3], ["h3", 2], ["h4", 1], ["body", 0], ["small", -1]];
  const scale = steps.map(([n, s]) => [n, typeStep(b, s)] as const).filter(([, v]) => v);
  const typeSwitches = variantLines(b).filter((l) => /^`(labelCase|labelFont|inputFont)`/.test(l));
  return [
    `- Heading font \`font-heading\`: ${code(t["font-heading"])}.`,
    `- Body font \`font-body\`: ${code(t["font-body"])}.`,
    `- Mono font \`font-mono\`: ${code(t["font-mono"])}.`,
    `- Base size \`font-size-base\` ${str(t["font-size-base"])}, scale ratio \`type-ratio\` ${str(t["type-ratio"])}${scale.length ? `: ${scale.map(([n, s]) => `${n} ${s}`).join(", ")} (the front matter's \`typography\` levels)` : ""}.`,
    ...typeSwitches.map((l) => `- ${l}`),
    `- Tracking: \`tracking-label\` ${str(t["tracking-label"])}, \`tracking-button\` ${str(t["tracking-button"])}.`,
  ];
}

function genLayout(b: Bundle): string[] {
  const t = b.tokens ?? {};
  const base = parseDim(t["spacing-base"]);
  const density = Number(t.density);
  const p4 = base && Number.isFinite(density) ? `, so \`p-4\` is ${dim(base, 2 * density)}` : "";
  const g = groupLines(b);
  return [
    `- Spacing base unit \`spacing-base\` ${str(t["spacing-base"])}; \`density\` ${str(t.density)} multiplies the whole spacing scale. In Tailwind, \`--spacing\` is spacing-base × density ÷ 2${p4}.`,
    `- Sidebar (rail): ${g.sidebar.join(" ")}`,
    `- Page header: ${g.header.join(" ")}`,
  ];
}

function genElevation(b: Bundle): string[] {
  const t = b.tokens ?? {};
  const v = b.variants ?? ({} as Bundle["variants"]);
  return [
    `- Shadows: ${["shadow", "shadow-sm", "shadow-md", "shadow-lg"].map((k) => `\`${k}\` ${code(t[k])}`).join("; ")}.${noShadows(b) ? " Hierarchy comes from borders and contrast, not shadows." : ""}`,
    `- Emphasis \`${str(v.emphasis)}\`: ${VARIANT_WORDS.emphasis[str(v.emphasis)] ?? "see the tables"}.`,
  ];
}

function genShapes(b: Bundle): string[] {
  const t = b.tokens ?? {};
  const c = (b.components ?? {}) as Record<string, any>;
  const own = [c.radio?.radius !== undefined ? `radio ${code(c.radio.radius)}` : "", c.avatar?.radius !== undefined ? `avatar ${code(c.avatar.radius)}` : ""].filter(Boolean);
  return [
    `- Corner radius \`radius\` ${str(t.radius)} on every component${own.length ? `; ${own.join(", ")} (their own settings)` : ""}. The front matter's \`rounded\` ladder is sm 0.6×, md 0.8×, lg 1×, xl 1.4× of it.`,
    `- Border widths: \`bw-thin\` ${str(t["bw-thin"])} (dividers, hairlines), \`bw-default\` ${str(t["bw-default"])} (component borders), \`bw-heavy\` ${str(t["bw-heavy"])} (active, focus and emphasis borders).`,
  ];
}

function settingText(v: unknown): string {
  if (v && typeof v === "object" && !Array.isArray(v))
    return Object.entries(v as Record<string, unknown>).map(([k, x]) => `${k} ${typeof x === "object" ? JSON.stringify(x) : str(x)}`).join(", ");
  return JSON.stringify(v);
}

function genComponents(b: Bundle): string[] {
  const out = [
    "Behaviors (`foundry.variants`), compiled into each component's CSS in `design/registry/`:",
    "",
    ...variantLines(b).map((l) => `- ${l}`),
  ];
  const comps = Object.entries((b.components ?? {}) as Record<string, unknown>);
  if (comps.length) out.push("", "Component settings (`foundry.components`):", "", ...comps.map(([k, v]) => `- \`${k}\`: ${settingText(v)}.`));
  const lib = str(b.icons?.library);
  const icons =
    lib === "none"
      ? `Icons: \`none\`: ${ICON_WORDS.none}, drawn from Lucide (\`lucide\`).`
      : `Icons: the Iconify prefix \`${lib}\` (${ICON_WORDS[lib] ?? lib}).`;
  out.push("", `${icons} Every component's states, value by value, are listed in HANDOFF.md.`);
  return out;
}

function genRules(rules: readonly string[], leadIn: boolean): string[] {
  if (!rules.length) return ["No Do's and Don'ts are recorded for this theme."];
  const list = rules.map((r, i) => `${i + 1}. ${str(r).replace(/\s*\n\s*/g, " ").trim()}`);
  return leadIn ? ["The bundle's rules as of this export (they supersede the list above):", "", ...list] : list;
}

/** The generated Agent Prompt Guide: how to use the file, the markers, and the `foundry` block key by key. */
function genGuide(b: Bundle, opts: DesignMdOptions, block: Record<string, YamlValue>): string[] {
  const keys = Object.keys(block);
  const has = (k: string) => keys.includes(k);
  const what: Record<string, string> = {
    variants: "the behaviors, one value per switch (`interaction` for hover and press, `disabled`, `focus`, `emphasis`, `labelCase`, `labelFont`, `inputFont`). What each value does per component and state is in Components above and, state by state, in HANDOFF.md.",
    sidebar: "the sidebar (rail) settings: `width`, `menu` style and `menuAccent`. The rail's colours are the `sidebar-*` roles.",
    header: "the page header settings: `height` and `sticky`. Its colours are the `header-*` roles.",
    components: "component settings: the tooltip's arrow, delays, font and width, the radio and avatar radius, the blockquote's rule.",
    icons: "the Iconify prefix (`library`) the components' icons come from.",
    tokens: "every token by key: border widths (`bw-thin`, `bw-default`, `bw-heavy`), shadows (`shadow`, `shadow-sm`, `shadow-md`, `shadow-lg`), `radius`, tracking, disabled opacity, spacing base and density, the type scale and the three font stacks. Each is a CSS variable of the same name.",
    custom: "custom tokens kept from an import or added by hand; each is a CSS variable `--<key>`.",
    light: "light-mode values the spec's `colors` cannot hold (not a plain CSS colour), and `unset: true` if the light mode is undesigned.",
    dark: b.modes?.dark?.unset
      ? "the dark values of every role, by key. Dark is `unset` (undesigned): these are exported only because the export asked for `--include-unset`, and `unset: true` comes first."
      : "the dark values of every role, by key: dark mode as designed. Toggle it with the `dark` class or `data-mode=\"dark\"` on an ancestor.",
    "dark-copy":
      "not a dark theme. Dark is `unset` (undesigned); Foundry stores it as a copy of light taken when the mode was created, and light has changed since. These are the roles where that stored copy differs from light, kept only so that importing this file gives back the same bundle. Nothing should render them: theme.css and tokens.json have no dark.",
  };
  const out = [
    "Build with the components in `design/registry/` (HANDOFF.md, next to this file, has the install lines and every state), style only through the role and token variables (`var(--primary)`, `var(--radius)`), and keep the Do's and Don'ts: they are rules no setting can enforce.",
    "",
    `Text between \`${GEN_OPEN}\` and \`${GEN_CLOSE}\` is written by Foundry from the theme on every export; everything else is the source's own prose, kept verbatim.`,
    "",
    "The front matter has a `foundry` block. It is Foundry's extension to the format and is not part of Google's DESIGN.md spec: a tool that follows only the spec can skip it, and Foundry reads it back on import. Its keys:",
    "",
    ...keys.map((k) => `- \`${k}\` — ${what[k] ?? "Foundry data."}`),
  ];
  if (!has("dark"))
    out.push(
      "",
      has("dark-copy")
        ? "There is no `dark` key: dark mode is `unset` (not designed), so it is not exported as a theme; `dark-copy` only keeps the undesigned copy's differences for the round trip. Export with `--include-unset` to include the undesigned copy."
        : "There is no `dark` key: dark mode is `unset` (not designed), so its values are left out. Export with `--include-unset` to include the undesigned copy.",
    );
  return out;
}

// ---------------------------------------------------------------------------------------------------
// the document
// ---------------------------------------------------------------------------------------------------

const gen = (lines: string[]) => [GEN_OPEN, ...lines, GEN_CLOSE].join("\n");
const section = (heading: string, parts: (string | null | undefined)[]) =>
  `## ${heading}\n\n${parts.filter((p): p is string => !!p && p.trim() !== "").join("\n\n")}`;

/** The prose key that fills a spec section: the canonical heading if present, else the first alias present. */
function specKey(prose: Rec, canonical: string, aliases: readonly string[]): string | null {
  for (const h of [canonical, ...aliases]) {
    const k = Object.keys(prose).find((p) => headingKey(p) === headingKey(h));
    if (k !== undefined) return k;
  }
  return null;
}

/**
 * The order the exporter writes prose sections in: preamble, spec sections (by slot), unknown sections in
 * the record's order, Agent Prompt Guide, Changelog. Used to write bundle.foundry.json canonically.
 */
export function proseOrder(prose: Rec): string[] {
  const keys = Object.keys(prose);
  const used = new Set<string>();
  const out: string[] = [];
  const take = (k: string | null) => {
    if (k !== null && !used.has(k)) {
      used.add(k);
      out.push(k);
    }
  };
  if (PREAMBLE in prose) take(PREAMBLE);
  for (const s of SPEC_SECTIONS) take(specKey(prose, s.canonical, s.aliases));
  for (const k of keys) if (!used.has(k) && !isAgentPromptGuide(k) && !isChangelog(k)) take(k);
  for (const k of keys) if (isAgentPromptGuide(k)) take(k);
  for (const k of keys) if (isChangelog(k)) take(k);
  return out;
}

export function exportDesignMd(bundle: Bundle, opts: DesignMdOptions = {}): string {
  const b = bundle;
  const prose: Rec = { ...(b.prose ?? {}) };
  const fm = frontMatter(b, opts);
  const rules = (b.rules ?? []).map(str);
  const order = proseOrder(prose);
  const spec = new Map<SpecSection, string>();
  for (const k of order) {
    const s = k === PREAMBLE ? null : specSection(k);
    if (s && !spec.has(s)) spec.set(s, k);
  }

  const generated: Record<SpecSection, () => string[] | null> = {
    Overview: () => (spec.has("Overview") ? null : genOverview(b, opts)),
    Colors: () => genColors(b, opts),
    Typography: () => genTypography(b),
    Layout: () => genLayout(b),
    "Elevation & Depth": () => genElevation(b),
    Shapes: () => genShapes(b),
    Components: () => genComponents(b),
    "Do's and Don'ts": () => {
      const k = spec.get("Do's and Don'ts");
      const src = k !== undefined ? listItems(prose[k]!.split("\n")) : null;
      const inSync = !!src && src.length === rules.length && src.every((r, i) => r === rules[i]!.trim());
      return inSync ? null : genRules(rules, k !== undefined);
    },
  };

  const parts: string[] = [];
  for (const s of SPEC_SECTIONS) {
    const name = s.canonical as SpecSection;
    const key = spec.get(name);
    const g = generated[name]();
    parts.push(section(key ?? name, [key !== undefined ? prose[key] : null, g ? gen(g) : null]));
  }
  const specKeys = new Set(spec.values());
  for (const k of order) {
    if (k === PREAMBLE || specKeys.has(k) || isAgentPromptGuide(k) || isChangelog(k)) continue;
    parts.push(section(k, [prose[k]]));
  }
  const apgKey = order.find(isAgentPromptGuide);
  parts.push(section(apgKey ?? AGENT_PROMPT_GUIDE, [apgKey !== undefined ? prose[apgKey] : null, gen(genGuide(b, opts, fm.foundry as Record<string, YamlValue>))]));
  const clKey = order.find(isChangelog);
  if (clKey !== undefined && prose[clKey]!.trim() !== "") parts.push(section(clKey ?? CHANGELOG, [prose[clKey]]));

  const head = [`# ${str(b.name).replace(/\s*\n\s*/g, " ")}`];
  if (prose[PREAMBLE] !== undefined && prose[PREAMBLE]!.trim() !== "") head.push(prose[PREAMBLE]!);
  return `---\n${toYaml(fm)}\n---\n\n${head.join("\n\n")}\n\n${parts.join("\n\n")}\n`;
}
