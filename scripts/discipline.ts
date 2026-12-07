#!/usr/bin/env bun
// Token discipline (K1, foundry-7dg): component source may not hard-code a colour.
//
//   bun run discipline [paths…]      (no paths: packages/catalog/src)
//
// Prints one line per finding, `<file>:<line> <value>`, and exits 1 when there is any (2 on a bad
// path). Contract: e2e/helpers/CONTRACT.md § Catalog; the locked reading of "colour" is
// packages/catalog/test/foundry-7dg-discipline.test.ts:
//   - flagged: hex (#fff), colour functions (rgb/rgba, hsl/hsla — and hwb, lab, lch, oklab, oklch,
//     color(), which are literal colours too), CSS named colours, wherever they are a value: a CSS
//     declaration, a style-object value, an SVG paint attribute, a Tailwind arbitrary value
//     (bg-[red]); also Tailwind palette utilities (bg-red-500, text-white), which are hues in disguise;
//   - not colours: transparent, currentColor, inherit (and the other CSS-wide keywords);
//   - black / white as the mixing operand of color-mix() are allowed: that is how
//     the interaction tables defines darken(x), a derivation of a token, not a hard-coded value.
//     Relative colour syntax built from a variable (oklch(from var(--x) …)) is likewise a derivation.
// TS/TSX is read with the TypeScript parser, so comments, identifiers and JSX text never count.
//
//   bun run discipline --shape [paths…]   (foundry-2w6; no paths: packages/catalog/src)
//
// The same files, read for a hard-coded shape or type instead of a colour: what a theme decides (radius, label case,
// label font) that a component pins. Same output (`<file>:<line> <value>`) and exit codes.
//   - corner: `rounded-full` on any side or corner, `rounded-[<literal>]`, a bare `rounded` (or a side or corner with no
//     size: Tailwind's fixed 0.25rem, foundry-edl), and border-radius (or a corner longhand) set
//     to a literal length or percentage, in CSS or a style object. Zero (`rounded-none`) is not a corner; a value that
//     reads a variable (`rounded-(--x)`, `rounded-[calc(var(--radius)*2)]`, `var(--cmp-…, 9999px)`) is a reading;
//   - case: `uppercase`, `lowercase`, `capitalize`, `normal-case`, and text-transform literals (the bundle's labelCase
//     sets a label's case);
//   - font: `font-serif` (Tailwind's stock serif stack, not a bundle font) and a family named by `font-[…]` or
//     font-family. `font-sans`, `font-mono` and `font-heading` read the bundle's fonts (catalog.css); weights are not
//     fonts.
// Findings the sweep keeps on purpose (SHAPE_KEPT below, each with its reason; docs/registries.md § Shape sweep) are
// not printed. The default run stays colour only: `foundry add` gates an item on it, and a registry item with a pill
// is still installable (the sweep is a review, not an install gate).
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { extname, isAbsolute, join, relative, resolve } from "node:path";
import ts from "typescript";
import { CSS_NAMED_COLORS } from "../packages/engine/src/values.ts";

interface Finding { file: string; line: number; value: string }

const ROOT = resolve(import.meta.dir, "..");
const DEFAULT_TARGET = join(ROOT, "packages", "catalog", "src");
const SCRIPT_EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".mjs", ".cjs"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build"]);

/** Keywords that carry no colour of their own (the locked test's reading). */
const NOT_COLOURS = new Set(["transparent", "currentcolor", "inherit", "initial", "unset", "revert", "revert-layer"]);
const NAMED = [...CSS_NAMED_COLORS].filter((n) => !NOT_COLOURS.has(n.toLowerCase())).sort((a, b) => b.length - a.length);
const NAMED_RE = new RegExp(`(?<![\\w\\-.#$@])(${NAMED.join("|")})(?![\\w-])`, "gi");
const HEX_RE = /(?<![\w&#$-])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const FN_RE = /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi;
/** Tailwind's default palette names (v4). A utility naming one is a hard-coded hue. */
const PALETTE = "black|white|slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PALETTE_RE = new RegExp(
  `^(?:[^\\s:]*:)*!?-?(?:bg|text|border(?:-[xytrblse])?|ring(?:-offset)?|outline|fill|stroke|from|via|to|decoration|divide|accent|caret|shadow|inset-shadow|inset-ring|drop-shadow|text-shadow|placeholder)-(?:${PALETTE})(?:-\\d{2,3})?(?:\\/[\\w.%()\\[\\]-]+)?!?$`,
);
/** Properties that can carry a colour: named colours are only a finding there (or in a custom property). */
const COLOR_PROP = /^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|box-shadow|text-shadow|text-decoration(-color)?|text-emphasis(-color)?|column-rule(-color)?|caret-color|accent-color|fill|stroke|stop-color|flood-color|lighting-color|scrollbar-color|mask|mask-image|-webkit-text-(fill|stroke)-color|-webkit-tap-highlight-color|filter|drop-shadow)$/i;
const SVG_PAINT_ATTRS = new Set(["fill", "stroke", "color", "stopColor", "stop-color", "floodColor", "flood-color", "lightingColor", "lighting-color"]);

const kebab = (s: string) => (s.startsWith("--") ? s : s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/^(webkit|moz|ms)-/, "-$1-"));
const isColorProp = (prop: string) => prop.startsWith("--") || COLOR_PROP.test(kebab(prop));

/** Index just past the ")" closing the "(" at `open`, or the end of the string. */
function closeParen(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) return i + 1;
  }
  return s.length;
}

/** Spans of the top-level arguments of every color-mix(…) in `s` (where black/white are operands). */
function colorMixArgs(s: string): [number, number][] {
  const spans: [number, number][] = [];
  for (const m of s.matchAll(/color-mix\(/gi)) {
    const open = m.index! + m[0].length - 1;
    spans.push([open + 1, closeParen(s, open) - 1]);
  }
  return spans;
}

/**
 * Blank out quoted strings and url(…) so their contents are not read as values (same length). A data URI is the
 * exception: its body is markup or CSS that paints (an SVG `fill='#0000ff'`), so only its `url(`, `)` and quote marks
 * are blanked and the body is read like any value (foundry-wg8, E9 AC 6). A url(#id) or a file URL stays blank.
 */
function blankQuotesAndUrls(v: string): string {
  return v
    .replace(/url\((?:[^()]|\([^()]*\))*\)/gi, (m) =>
      /^url\(\s*\\?["']?\s*data:/i.test(m) ? m.replace(/^url\(|\)$/gi, (w) => " ".repeat(w.length)).replace(/\\?["']/g, (w) => " ".repeat(w.length)) : " ".repeat(m.length),
    )
    .replace(/"[^"]*"|'[^']*'/g, (m) => " ".repeat(m.length));
}

/**
 * Colour findings inside one value (a declaration value, a style-object string, an arbitrary value).
 * Returns [offset, value] pairs relative to `v`. `named` enables named-colour matching.
 */
function scanValue(v: string, named: boolean): [number, string][] {
  const out: [number, string][] = [];
  const text = blankQuotesAndUrls(v);
  for (const m of text.matchAll(HEX_RE)) out.push([m.index!, v.slice(m.index!, m.index! + m[0].length)]);
  for (const m of text.matchAll(FN_RE)) {
    const open = m.index! + m[0].length - 1;
    const end = closeParen(text, open);
    const call = v.slice(m.index!, end);
    // Relative colour from a variable: a derivation. In a Tailwind arbitrary value read straight from its class string
    // (shadcn's bubble: `bg-[oklch(from_var(--primary)_0.93_calc(c*0.4)_h)]`) the spaces are underscores (foundry-o3f).
    if (/^\w+\([\s_]*from[\s_]+var\(/i.test(call)) continue;
    out.push([m.index!, call]);
  }
  if (named) {
    const mixes = colorMixArgs(text);
    for (const m of text.matchAll(NAMED_RE)) {
      const at = m.index!;
      const word = m[1]!.toLowerCase();
      if ((word === "black" || word === "white") && mixes.some(([a, b]) => at >= a && at < b)) continue;
      out.push([at, v.slice(at, at + m[0].length)]);
    }
  }
  return out;
}

/** Declarations `prop: value` in CSS text (comments already blanked). `at` is the value's offset. */
function* declarations(css: string): Generator<{ prop: string; value: string; at: number }> {
  // A selector (`a:hover {`) never matches: its "value" runs into `{`, not `;`, `}` or the end.
  // A quoted string is read whole, so a `;` inside one (`url("data:image/svg+xml;utf8,…")`) does not end the value.
  const re = /(^|[{;\s])(--[\w-]+|-?[a-zA-Z][\w-]*)(\s*:\s*)((?:"[^"]*"|'[^']*'|[^;{}"'])*?)\s*(?=;|}|$)/g;
  for (const m of css.matchAll(re)) {
    const value = m[4]!;
    if (!value) continue;
    yield { prop: m[2]!, value, at: m.index! + m[1]!.length + m[2]!.length + m[3]!.length };
  }
}

/** Colour findings in a Tailwind class string (arbitrary values and palette utilities). */
function scanClasses(s: string): [number, string][] {
  const out: [number, string][] = [];
  for (const m of s.matchAll(/\S+/g)) {
    const token = m[0];
    if (PALETTE_RE.test(token)) {
      out.push([m.index!, token]);
      continue;
    }
    // Arbitrary values and properties: bg-[…], text-[color:…], [--x:…]; `_` stands for a space.
    for (const b of token.matchAll(/\[([^\[\]]*(?:\[[^\[\]]*\][^\[\]]*)*)\]/g)) {
      const inner = b[1]!.replace(/_/g, " ");
      const hits = scanValue(inner, true);
      if (hits.length) out.push([m.index!, token]);
      if (hits.length) break;
    }
  }
  return out;
}

const lineAt = (text: string, offset: number) => {
  let line = 1;
  for (let i = 0; i < offset && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
};

function scanCss(file: string, text: string): Finding[] {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const out: Finding[] = [];
  for (const d of declarations(clean)) {
    if (d.prop.startsWith("@")) continue;
    for (const [off, value] of scanValue(d.value, isColorProp(d.prop))) out.push({ file, line: lineAt(clean, d.at + off), value });
  }
  for (const m of clean.matchAll(/@apply\s+([^;}]*)/g)) {
    const at = m.index! + m[0].length - m[1]!.length;
    for (const [off, value] of scanClasses(m[1]!)) out.push({ file, line: lineAt(clean, at + off), value });
  }
  return out;
}

function scanScript(file: string, text: string): Finding[] {
  const kind = file.endsWith("x") ? ts.ScriptKind.TSX : file.endsWith(".js") || file.endsWith(".mjs") || file.endsWith(".cjs") ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const out: Finding[] = [];
  const add = (start: number, hits: [number, string][]) => {
    for (const [off, value] of hits) out.push({ file, line: sf.getLineAndCharacterOfPosition(start + off).line + 1, value });
  };

  /** Literal text with its source offset (inside the quotes / template delimiters). */
  const literal = (node: ts.Node): { text: string; start: number } | null => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const start = node.getStart(sf) + 1;
      return { text: text.slice(start, node.getEnd() - 1), start };
    }
    if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const start = node.getStart(sf) + 1;
      const endTrim = ts.isTemplateTail(node) ? 1 : 2;
      return { text: text.slice(start, node.getEnd() - endTrim), start };
    }
    return null;
  };

  /** The CSS property a style-object value belongs to, if the literal is one. */
  const styleKey = (node: ts.Node): string | null => {
    const p = node.parent;
    if (p && ts.isPropertyAssignment(p) && p.initializer === node) {
      const n = p.name;
      if (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
    }
    return null;
  };

  const svgAttr = (node: ts.Node): boolean => {
    const p = node.parent;
    return !!p && ts.isJsxAttribute(p) && SVG_PAINT_ATTRS.has(p.name.getText(sf));
  };

  const visit = (node: ts.Node) => {
    const lit = literal(node);
    if (lit) {
      const key = styleKey(node);
      if (key !== null && /^(--[\w-]+|-?[a-zA-Z][\w-]*)$/.test(key)) {
        // A style-object value: the whole string is a CSS value.
        add(lit.start, scanValue(lit.text, isColorProp(key)));
      } else if (svgAttr(node)) {
        add(lit.start, scanValue(lit.text, true));
      } else {
        const hits: [number, string][] = [];
        const t = lit.text.trim();
        // A string that is exactly one colour value (hex or colour function).
        if (/^#[0-9a-f]{3,8}$/i.test(t) || /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i.test(t)) hits.push(...scanValue(lit.text, false));
        else {
          // Colour functions are unambiguous anywhere; hex and names only in CSS-shaped text.
          for (const [off, v] of scanValue(lit.text, false)) if (!v.startsWith("#")) hits.push([off, v]);
          for (const d of declarations(lit.text)) for (const [off, v] of scanValue(d.value, isColorProp(d.prop))) hits.push([d.at + off, v]);
          hits.push(...scanClasses(lit.text));
        }
        const seen = new Set<string>();
        add(lit.start, hits.filter(([off, v]) => (seen.has(`${off}:${v}`) ? false : (seen.add(`${off}:${v}`), true))));
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

function files(target: string): string[] {
  const st = statSync(target);
  if (st.isFile()) return [target];
  return readdirSync(target, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (SKIP_DIRS.has(e.name) ? [] : files(join(target, e.name))) : [join(target, e.name)],
  );
}

function scanFile(file: string): Finding[] {
  const ext = extname(file).toLowerCase();
  if (file.endsWith(".d.ts")) return [];
  if (ext === ".css") return scanCss(file, readFileSync(file, "utf8"));
  if (SCRIPT_EXTS.has(ext)) return scanScript(file, readFileSync(file, "utf8"));
  return [];
}

// ---------- --shape (foundry-2w6): hard-coded corner, case and font ----------

/**
 * Findings the sweep keeps on purpose (path under packages/catalog/src, value, reason). Recorded in
 * docs/registries.md § Shape sweep; a fix removes its row.
 */
const SHAPE_KEPT: readonly { path: string; value: string; why: string }[] = [
  { path: "components/kibo-ui/status/index.tsx", value: "rounded-full", why: "the status dot and its ping: a dot is round in every theme (an indicator, not a surface)" },
  { path: "components/tremor/donut-chart.tsx", value: "rounded-full", why: "the tooltip's legend dot beside each slice" },
  { path: "components/kibo-ui/avatar-stack/index.tsx", value: "rounded-full", why: "the stack's overlap cut is a circle (a radial mask); a square theme's stack needs a square cut too (follow-up)" },
  { path: "components/assistant-ui/elements/surfaces.tsx", value: "rounded-full", why: "ghostButton: no installed item uses it; changing it would change three exported items for nothing on screen" },
  { path: "components/assistant-ui/elements/markdown-text.tsx", value: "lowercase", why: "the code block's language name (ts, css): content, not a label" },
  { path: "components/ui/chart.tsx", value: "rounded-[2px]", why: "core shadcn chart's legend and tooltip swatches (2px); outside the registry sweep (follow-up)" },
  { path: "styles/families.css", value: "text-transform: none", why: "a Field description inside a label-wrapped choice card: a sentence, not a label; stops the label case reaching it (foundry-o9z)" },
];

const CASE_UTILS = new Set(["uppercase", "lowercase", "capitalize", "normal-case"]);
const RADIUS_PROP = /^border(-(top|bottom)-(left|right)|-(start|end)-(start|end))?-radius$/i;

/** The utility of a Tailwind class token: its variants (`hover:`, `[&_svg]:`, `group-[.x]:`) and `!` stripped. */
function utilityOf(token: string): string {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) cut = i;
  }
  return token.slice(cut + 1).replace(/^!|!$/g, "");
}

/** A CSS value that pins a size: a literal length or percentage, not zero, not read from a variable. */
const literalSize = (v: string) => !/var\(/i.test(v) && /(?:^|[\s(,])-?(?:\d*\.)?\d+(?:px|rem|em|%|vw|vh|ch|ex|pt)(?![a-z])/i.test(v) && !/^\s*0+(?:\.0+)?(?:px|rem|em|%)?\s*$/.test(v);

function shapeOfClass(token: string): boolean {
  const u = utilityOf(token);
  // A bare `rounded` (and a side or corner without a size, `rounded-t`, `rounded-tl`, …) is Tailwind's fixed 0.25rem
  // (foundry-edl): a corner the theme's radius never reaches.
  if (/^rounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?$/.test(u)) return true;
  const corner = u.match(/^rounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?-(full|\[(.+)\])$/);
  if (corner) return corner[1] === "full" || literalSize(corner[2]!.replace(/_/g, " "));
  if (CASE_UTILS.has(u)) return true;
  if (u === "font-serif") return true;
  const font = u.match(/^font-\[(.+)\]$/);
  if (font) {
    const v = font[1]!.replace(/_/g, " ");
    return !/var\(/i.test(v) && !/^\d+$/.test(v) && !/^(?:family-name:)?(?:inherit|initial|unset)$/.test(v);
  }
  return false;
}

function shapeOfDecl(prop: string, value: string): string | null {
  const p = kebab(prop).toLowerCase();
  const v = value.trim();
  if (RADIUS_PROP.test(p)) return literalSize(v) ? v : null;
  if (p === "text-transform") return /^(uppercase|lowercase|capitalize|none|full-width)$/i.test(v) ? v : null;
  if (p === "font-family") return /var\(/i.test(v) || /^(inherit|initial|unset|revert)$/i.test(v) ? null : v;
  return null;
}

function shapeClasses(text: string): [number, string][] {
  const out: [number, string][] = [];
  for (const m of text.matchAll(/\S+/g)) if (shapeOfClass(m[0])) out.push([m.index!, m[0]]);
  return out;
}

function shapeCss(file: string, text: string): Finding[] {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const out: Finding[] = [];
  for (const d of declarations(clean)) {
    const hit = shapeOfDecl(d.prop, d.value);
    if (hit) out.push({ file, line: lineAt(clean, d.at), value: `${d.prop}: ${hit}` });
  }
  for (const m of clean.matchAll(/@apply\s+([^;}]*)/g)) {
    const at = m.index! + m[0].length - m[1]!.length;
    for (const [off, value] of shapeClasses(m[1]!)) out.push({ file, line: lineAt(clean, at + off), value });
  }
  return out;
}

function shapeScript(file: string, text: string): Finding[] {
  const kind = file.endsWith("x") ? ts.ScriptKind.TSX : file.endsWith(".js") || file.endsWith(".mjs") || file.endsWith(".cjs") ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const out: Finding[] = [];
  const at = (pos: number) => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const visit = (node: ts.Node) => {
    const p = node.parent;
    const key =
      p && ts.isPropertyAssignment(p) && p.initializer === node && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : null;
    if (key && ts.isNumericLiteral(node) && RADIUS_PROP.test(kebab(key)) && Number(node.text) !== 0) {
      out.push({ file, line: at(node.getStart(sf)), value: `${key}: ${node.text}` });
    } else if (p && ts.isLiteralTypeNode(p)) {
      // a string in a type (`variant?: "dots" | "rounded"`) is a name, not a class list (foundry-edl)
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const start = node.getStart(sf) + 1;
      const body = text.slice(start, node.getEnd() - (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) ? 2 : 1));
      const hit = key ? shapeOfDecl(key, body) : null;
      if (hit) out.push({ file, line: at(start), value: `${key}: ${hit}` });
      else if (!key || !/^(borderRadius|textTransform|fontFamily)$/.test(key)) {
        for (const [off, value] of shapeClasses(body)) out.push({ file, line: at(start + off), value });
        for (const d of declarations(body)) {
          const h = shapeOfDecl(d.prop, d.value);
          if (h) out.push({ file, line: at(start + d.at), value: `${d.prop}: ${h}` });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

function shapeFile(file: string): Finding[] {
  const ext = extname(file).toLowerCase();
  if (file.endsWith(".d.ts")) return [];
  const found = ext === ".css" ? shapeCss(file, readFileSync(file, "utf8")) : SCRIPT_EXTS.has(ext) ? shapeScript(file, readFileSync(file, "utf8")) : [];
  const rel = relative(DEFAULT_TARGET, file).split("\\").join("/");
  if (rel.startsWith("..") || isAbsolute(rel)) return found;
  return found.filter((f) => !SHAPE_KEPT.some((k) => k.path === rel && k.value === f.value));
}

function main(argv: string[]): number {
  const shape = argv.includes("--shape");
  const paths = argv.filter((a) => a !== "--shape");
  const targets = paths.length ? paths.map((a) => (isAbsolute(a) ? a : resolve(process.cwd(), a))) : [DEFAULT_TARGET];
  const missing = targets.filter((t) => !existsSync(t));
  if (missing.length) {
    for (const m of missing) console.error(`discipline: no such path: ${m}`);
    return 2;
  }
  const all = [...new Set(targets.flatMap(files))].sort();
  const findings = all.flatMap(shape ? shapeFile : scanFile).sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  const show = (f: string) => {
    const rel = relative(process.cwd(), f);
    return rel && !rel.startsWith("..") && !isAbsolute(rel) ? rel : f;
  };
  for (const f of findings) console.log(`${show(f.file)}:${f.line} ${f.value}`);
  const scanned = all.filter((f) => !f.endsWith(".d.ts") && (extname(f) === ".css" || SCRIPT_EXTS.has(extname(f)))).length;
  console.error(`discipline${shape ? " --shape" : ""}: ${findings.length} finding${findings.length === 1 ? "" : "s"} in ${scanned} file${scanned === 1 ? "" : "s"} scanned`);
  return findings.length ? 1 : 0;
}

process.exit(main(process.argv.slice(2)));
