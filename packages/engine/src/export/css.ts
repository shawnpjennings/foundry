// theme.css, tailwind.css and fonts.css (E4 AC 1, 1a, 2; PRD R6).
//
// theme.css: every light role, token, group size and custom token as a custom property on `:root`; the dark
// roles under `.dark, [data-mode="dark"]` only when dark is exported (not `unset`, or `includeUnset`); a small
// `@layer base` so a plain page picks the theme up (body colours and fonts, heading and code fonts, border
// colour). It imports fonts.css. Nothing in it needs a `data-*` attribute except the optional dark toggle:
// variants are compiled into the registry items' CSS, never read from attributes (#1).
// tailwind.css: Tailwind v4 `@theme inline` mapping every role to `--color-<key>` (plus custom colours,
// fonts, the radius ladder xs…4xl, spacing and the text sizes xs…2xl, as the studio's catalog bridge maps them,
// plus the heading sizes h1…h4 on the type scale), a `dark` variant that follows the same toggle, and the `data-*`
// variants shadcn's components are written against (shadcn/tailwind.css, which the studio imports).
// fonts.css: one Google Fonts `@import` per family the font tokens name first, asking for the weights the
// catalog uses; a comment for a family Google Fonts does not serve or a system family.
import { oklabToLinearSrgb, parseColor, srgbToOklch, toSrgb, type ParsedColor } from "../color.ts";
import { toCssVars } from "../css.ts";
import { darkExported, orderedKeys, type DesignMdOptions } from "../designmd/export.ts";
import { SYSTEM_FAMILIES, USED_WEIGHTS, googleFont, googleFontsUrl } from "../google-fonts.ts";
import { ROLE_KEYS, type Bundle } from "../schema.ts";
import { firstFontFamily } from "../values.ts";

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
/** A name safe inside a CSS comment. */
const inComment = (s: string) => s.replace(/\*\//g, "* /").replace(/\s*\n\s*/g, " ");
const decl = (k: string, v: string) => `  ${k}: ${v};`;

/**
 * One colour format per theme.css (foundry-gt2): a colour typed into the studio is stored as hex, while Neutral's roles
 * are oklch, so the file mixed `#123456` with `oklch(…)`. The file's format is the one most of its literal colours are
 * written in (a hex preset stays hex, an oklch preset stays oklch); every other literal colour (hex, oklch, rgb(), hsl(),
 * a named colour) is converted to it. A colour hex cannot hold (outside sRGB) makes the whole file oklch, which holds
 * every colour. Anything that is not a literal colour (var(), color-mix(), transparent, a length) is left as written.
 */
type ColourFormat = "hex" | "oklch";
const literalColour = (v: string): ParsedColor | null =>
  /^(#|[a-z]+\()/i.test(v) || /^[a-z]+$/i.test(v) ? (v.trim().toLowerCase() === "transparent" ? null : parseColor(v)) : null;
const formatOf = (v: string): ColourFormat | "other" | null => {
  if (!literalColour(v)) return null;
  return /^#/.test(v) ? "hex" : /^oklch\(/i.test(v) ? "oklch" : "other";
};
const trimNum = (n: number, places: number) => String(Number(n.toFixed(places)));
/** The colour's sRGB channels before clipping (linear for oklch, which keeps the sign), or null when not known. */
const unclippedSrgb = (c: ParsedColor): number[] | null => {
  if (c.components.includes("none")) return null;
  if (c.space === "srgb") return c.components as number[];
  if (c.space !== "oklch") return null; // other spaces: toSrgb's clip is the answer (they are rare in a bundle)
  const [L, C, H] = c.components as [number, number, number];
  const h = (H * Math.PI) / 180;
  return oklabToLinearSrgb(L, C * Math.cos(h), C * Math.sin(h));
};
/** Whether hex can hold the colour (inside sRGB, half an 8-bit step of slack). */
const fitsHex = (c: ParsedColor) => {
  const lin = unclippedSrgb(c);
  return !lin || lin.every((x) => x >= -0.002 && x <= 1.002);
};
function inFormat(v: string, to: ColourFormat): string {
  const f = formatOf(v);
  if (!f || f === to) return v;
  const c = literalColour(v)!;
  const [r, g, bl] = toSrgb(c);
  if (to === "hex") {
    const hex = [r, g, bl].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
    return `#${hex}${c.alpha < 1 ? Math.round(c.alpha * 255).toString(16).padStart(2, "0") : ""}`;
  }
  const [L, C, H] = c.space === "oklch" ? (c.components as [number, number, number]) : srgbToOklch(r, g, bl);
  const chroma = C < 1e-4 ? 0 : C;
  return `oklch(${trimNum(L, 4)} ${trimNum(chroma, 4)} ${trimNum(chroma === 0 ? 0 : H, 2)}${c.alpha < 1 ? ` / ${trimNum(c.alpha, 3)}` : ""})`;
}
/** The format a theme.css is written in: what most of its literal colours use; oklch when hex cannot hold one. */
function themeFormat(values: string[]): ColourFormat | null {
  let hex = 0, oklch = 0;
  for (const v of values) {
    const f = formatOf(v);
    if (f === "hex") hex++;
    else if (f === "oklch") oklch++;
  }
  if (!hex && !oklch) return null;
  if (oklch >= hex) return "oklch";
  return values.every((v) => formatOf(v) === null || fitsHex(literalColour(v)!)) ? "hex" : "oklch";
}

export function themeCss(b: Bundle, opts: DesignMdOptions = {}): string {
  const lightVars = toCssVars(b, "light").vars;
  const darkRoles = b.modes.dark.roles ?? {};
  const darkKeys = darkExported(b, opts) ? orderedKeys(darkRoles, ROLE_KEYS).filter((k) => str(darkRoles[k]).trim() !== "") : [];
  const format = themeFormat([...lightVars.map(([, v]) => v), ...darkKeys.map((k) => str(darkRoles[k]).trim())]);
  const one = (v: string) => (format ? inFormat(v, format) : v);
  const light = lightVars.map(([k, v]) => [k, one(v)] as const);
  const out = [
    `/* ${inComment(str(b.name))} — theme variables, exported by Foundry. Stylesheet order: fonts.css, theme.css,`,
    "   tailwind.css (HANDOFF.md). Every colour role, token, group size and custom token is a custom property on",
    "   :root; components read them as var(--<key>). The fonts.css import below only loads fonts when this file",
    "   is the first stylesheet; in a Tailwind app import fonts.css first yourself. */",
    '@import "./fonts.css";',
    "",
    ":root {",
    decl("color-scheme", "light"),
    ...light.map(([k, v]) => decl(k, v)),
    "}",
  ];
  if (darkExported(b, opts)) {
    out.push(
      "",
      `/* Dark mode${b.modes.dark.unset ? " (unset: an undesigned copy, exported on request)" : ""}: add the class "dark" or data-mode="dark" to <html> or any ancestor.`,
      "   :root[data-mode=\"dark\"] outranks a plain :root block a tool writes after this file (the shadcn CLI writes its items'",
      "   light cssVars to :root in src/index.css), so data-mode on <html> still switches every role. */",
      ".dark,",
      ':root[data-mode="dark"],',
      '[data-mode="dark"] {',
      decl("color-scheme", "dark"),
      ...darkKeys.map((k) => decl(`--${k}`, one(str(darkRoles[k]).trim()))),
      "}",
    );
  }
  out.push(
    "",
    "/* Base styles: a page that sets nothing still reads the theme. Layered, so utilities win. */",
    "@layer base {",
    "  *, ::before, ::after {",
    "    border-color: var(--border);",
    "  }",
    "  body {",
    "    background-color: var(--background);",
    "    color: var(--foreground);",
    "    font-family: var(--font-body);",
    "    font-size: var(--font-size-base);",
    "  }",
    "  h1, h2, h3, h4, h5, h6 {",
    "    font-family: var(--font-heading);",
    "  }",
    "  code, kbd, pre, samp {",
    "    font-family: var(--font-mono);",
    "  }",
    "}",
  );
  return `${out.join("\n")}\n`;
}

/**
 * The studio's bridge (packages/catalog/src/styles/catalog.css `@theme inline`): every radius utility the catalog
 * uses is a multiple of the one radius token, and every text size a proportion of the base size. Without the
 * full ladder an exported `rounded-xs` (Origin's kbd, Tremor's tracker) or `text-xs` falls back to Tailwind's
 * stock rem values and no longer follows the theme (caught by `foundry check --url` in the E10 scratch project:
 * 2px corners under RawBlock's 0 radius). DESIGN.md's `rounded` scale (RADIUS_LADDER) is a separate, smaller set.
 */
const TAILWIND_RADIUS_LADDER: readonly [string, number][] = [
  ["xs", 0.4], ["sm", 0.6], ["md", 0.8], ["lg", 1], ["xl", 1.4], ["2xl", 1.8], ["3xl", 2.2], ["4xl", 2.6],
];
const TAILWIND_TEXT_LADDER: readonly [string, number][] = [
  ["xs", 0.75], ["sm", 0.875], ["base", 1], ["lg", 1.125], ["xl", 1.25], ["2xl", 1.5],
];

/**
 * Heading sizes on the theme's type scale (foundry-sf4: two of the three V2 agent runs built their own from the
 * ratio because the export had none): `text-h1` … `text-h4` are font-size-base × type-ratio⁴ … ¹, the sizes of
 * DESIGN.md's typography levels h1 … h4 (typeStep), with the kitchen sink's line heights (preview.css
 * `.fks-type--h*`). Read at the element from theme.css's variables, so they follow the theme like the rest.
 */
export const TAILWIND_HEADING_LADDER: readonly [name: string, step: number, lineHeight: string][] = [
  ["h1", 4, "1.05"], ["h2", 3, "1.1"], ["h3", 2, "1.2"], ["h4", 1, "1.3"],
];

/**
 * The `data-*` variants shadcn's components are written against, with shadcn's own definitions
 * (shadcn/tailwind.css, shadcn@4.21.0): the studio's catalog imports that file and `shadcn init` adds it to a
 * project, but a plain Tailwind v4 project has none of them. Tailwind's built-in `data-*` variant only tests that
 * the attribute is there, and Base UI marks orientation as `data-orientation="horizontal"`, never
 * `data-horizontal`, so without these the installed separator, slider track and tab indicator render at 0px
 * (foundry-sf4, found by the V2 agent runs). Written as one-line statements (a `:where()` list where shadcn
 * gives two selectors: the same match, the same zero added specificity), so a project that also imports
 * shadcn/tailwind.css behaves the same whichever file comes last. The other `data-*` variants the catalog uses
 * (data-inset, data-popup-open, data-highlighted, data-placeholder) are presence tests, which Tailwind's own
 * variant covers, in the studio as in the export.
 */
export const SHADCN_DATA_VARIANTS: readonly [name: string, selector: string][] = [
  ["data-open", '&:where([data-state="open"], [data-open]:not([data-open="false"]))'],
  ["data-closed", '&:where([data-state="closed"], [data-closed]:not([data-closed="false"]))'],
  ["data-checked", '&:where([data-state="checked"], [data-checked]:not([data-checked="false"]))'],
  ["data-unchecked", '&:where([data-state="unchecked"], [data-unchecked]:not([data-unchecked="false"]))'],
  ["data-selected", '&:where([data-selected="true"])'],
  ["data-disabled", '&:where([data-disabled="true"], [data-disabled]:not([data-disabled="false"]))'],
  ["data-active", '&:where([data-state="active"], [data-active]:not([data-active="false"]))'],
  ["data-horizontal", '&:where([data-orientation="horizontal"])'],
  ["data-vertical", '&:where([data-orientation="vertical"])'],
];

export function tailwindCss(b: Bundle, opts: DesignMdOptions = {}): string {
  const light = b.modes?.light?.roles ?? {};
  const dark = darkExported(b, opts) ? b.modes.dark.roles ?? {} : {};
  const roles = orderedKeys({ ...light, ...dark }, ROLE_KEYS);
  const customColors = Object.entries(b.custom ?? {}).filter(([, v]) => parseColor(v)).map(([k]) => k);
  const out = [
    `/* ${inComment(str(b.name))} — Tailwind CSS v4 theme, exported by Foundry. Import after theme.css (HANDOFF.md):`,
    "   every value reads theme.css's variables, so bg-primary, text-muted-foreground, border-border, rounded-lg,",
    "   font-heading, the spacing scale and the heading sizes text-h1 … text-h4 follow the theme, and dark: follows",
    "   the theme's own dark toggle. */",
    '@custom-variant dark (&:where(.dark, .dark *, [data-mode="dark"], [data-mode="dark"] *));',
    "",
    "/* The data-* variants shadcn's components use (data-horizontal:, data-open:, …), defined as in shadcn's own",
    "   tailwind.css: without them the separator, the slider track and the tab indicator have no size. */",
    ...SHADCN_DATA_VARIANTS.map(([name, sel]) => `@custom-variant ${name} (${sel});`),
    "",
    "@theme inline {",
    ...roles.map((k) => decl(`--color-${k}`, `var(--${k})`)),
    ...customColors.map((k) => decl(`--color-${k}`, `var(--${k})`)),
    decl("--font-sans", "var(--font-body)"),
    decl("--font-heading", "var(--font-heading)"),
    decl("--font-mono", "var(--font-mono)"),
    ...TAILWIND_RADIUS_LADDER.map(([n, f]) => decl(`--radius-${n}`, f === 1 ? "var(--radius)" : `calc(var(--radius) * ${f})`)),
    decl("--shadow-sm", "var(--shadow-sm)"),
    decl("--shadow-md", "var(--shadow-md)"),
    decl("--shadow-lg", "var(--shadow-lg)"),
    decl("--spacing", "calc(var(--spacing-base) * var(--density) / 2)"),
    ...TAILWIND_TEXT_LADDER.map(([n, f]) => decl(`--text-${n}`, f === 1 ? "var(--font-size-base)" : `calc(var(--font-size-base) * ${f})`)),
    ...TAILWIND_HEADING_LADDER.flatMap(([n, step, lh]) => [
      decl(`--text-${n}`, `calc(var(--font-size-base)${" * var(--type-ratio)".repeat(step)})`),
      decl(`--text-${n}--line-height`, lh),
    ]),
    "}",
  ];
  return `${out.join("\n")}\n`;
}

const FONT_TOKENS = ["font-heading", "font-body", "font-mono"] as const;

export function fontsCss(b: Bundle): string {
  const families = new Map<string, { roles: string[]; family: string }>();
  for (const t of FONT_TOKENS) {
    const family = firstFontFamily(str(b.tokens?.[t]));
    if (!family) continue;
    const key = family.toLowerCase();
    const hit = families.get(key);
    if (hit) hit.roles.push(t);
    else families.set(key, { roles: [t], family });
  }
  const out = [
    `/* ${inComment(str(b.name))} — web fonts, exported by Foundry: one Google Fonts @import per family the font`,
    `   tokens name first, asking for the weights the components use (${USED_WEIGHTS.join(", ")}, where served; italic 400`,
    "   for the body font). A remote @import only loads when it comes before every other rule of the final",
    "   stylesheet: import this file first, before @import \"tailwindcss\", or load the same URLs with",
    "   <link rel=\"stylesheet\"> (HANDOFF.md). */",
  ];
  for (const { roles, family } of families.values()) {
    const who = roles.join(", ");
    if (SYSTEM_FAMILIES.has(family.toLowerCase())) {
      out.push(`/* ${who}: ${inComment(family)} is a system font; nothing to load. */`);
      continue;
    }
    const g = googleFont(family);
    if (!g) {
      out.push(`/* ${who}: ${inComment(family)} is not on Google Fonts; self-host it, or the stack's fallbacks are used. */`);
      continue;
    }
    out.push(`/* ${who}: ${g.family} */`, `@import url("${googleFontsUrl(g, { italic: roles.includes("font-body") })}");`);
  }
  return `${out.join("\n")}\n`;
}
