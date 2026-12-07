// Catalog source → exported source (E7, foundry-g3a): the component code a registry item ships, compiled for
// one bundle. The studio's catalog reads the theme through attributes the studio sets (`data-family`, the
// scope's variant attributes, `data-foundry-icon`) and through its CatalogProvider; an exported component
// must need none of that (#1). Per file:
//
//   1. header    the catalog's build notes are replaced by an export header (they describe the studio).
//   2. imports   `@foundry/catalog/…` → the project's shadcn aliases (`@/components/…`, `@/lib/…`, `@/hooks/…`,
//                which the shadcn CLI rewrites to the project's own); the catalog's `lib/utils` → the `cn`
//                package it re-exports.
//   3. settings  `useCatalog()` (CatalogProvider) and `lib/settings` helpers → constants and functions inlined
//                in the file, holding this bundle's component settings (tooltip delay, arrow, …).
//   4. icons     `data-foundry-icon` is removed; with icon library `none`, decorative icons get `hidden`
//                (the studio hides them with `[data-icons="none"]`); the icon placeholder's
//                `data-foundry-icon-placeholder` is removed. `useCatalog()` is compiled with the bundle's icon set
//                (U7: components/icon.tsx draws from it; `none` draws functional icons from Lucide).
//   5. hooks     `data-family` is replaced by `family-<family>` classes; elements whose data-slot the compiled
//                CSS selects on get `slot-<slot>` (and `variant-<v>` where the look depends on the variant), plus
//                any Tailwind classes compiled from Base UI attributes with no ARIA equivalent (./css.ts).
//   6. attrs     Tailwind classes that select on `[data-disabled]` (Base UI's attribute, whose name the studio's
//                disabled variant also uses) select on `[aria-disabled=true]`, which Base UI sets as well.
//   7. css       a package stylesheet the file imports (assistant-ui's markdown `styles/dot.css`) is imported from
//                a file beside it instead, which the item ships (index.ts): an item carries all of its own CSS.
//   8. variants  Tailwind classes keyed on the scope's rail variants (`in-data-[sidebar-menu=inverted]:…`,
//                `in-data-[sidebar-menu-accent=bold]:…`, the shadcn sidebar, foundry-9xh) are baked: a class whose
//                value is the bundle's loses its prefix, the others are dropped.
//
// The transform knows the catalog's code shapes (JSX attributes and useRender prop objects); anything it cannot
// place throws, so a catalog change that breaks it fails the export and its tests instead of shipping a
// component that silently lost its look.
import { familyClass, familyFocusClass, familyRestClass, slotClass, variantClass } from "./css.ts";

export interface TransformContext {
  bundleName: string;
  /** The bundle's `components` settings, inlined where the catalog reads CatalogProvider. */
  components: unknown;
  iconsNone: boolean;
  /** The Iconify set the compiled `useCatalog()` names (the bundle's library; Lucide for `none`). */
  iconSet?: string;
  /** data-slot values the compiled CSS selects on. */
  slots: ReadonlySet<string>;
  /** data-slot values whose data-variant becomes a class. */
  variantSlots: ReadonlySet<string>;
  /** Extra Tailwind classes per data-slot. */
  slotClasses: Readonly<Record<string, readonly string[]>>;
  /** Source of packages/catalog/src/lib/settings.ts (functions inlined from it). */
  settingsSource: string;
  /** The bundle's rail Menu style and Menu accent (`sidebar.menu`, `sidebar.menuAccent`), baked into the classes. */
  sidebarMenu?: string;
  sidebarMenuAccent?: string;
}

export interface TransformResult {
  content: string;
  /** Hook classes placed: slots and families (dynamic families listed by the literals in their expression). */
  slots: Set<string>;
  families: Set<string>;
  /** Package stylesheets the file imported, now imported from a file beside it that the item ships. */
  vendoredCss: { spec: string; file: string }[];
}

/** `import "pkg/styles/x.css"` → `import "./pkg-x.css"`: the item carries the stylesheet itself (index.ts). */
function vendorCss(src: string, out: TransformResult): string {
  return src.replace(/^(\s*import\s*)["']((?:@[^/"']+\/)?[^./"'][^"']*\.css)["']/gm, (_whole, lead: string, spec: string) => {
    const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
    const file = `${pkg.split("/").pop()}-${spec.split("/").pop()}`;
    out.vendoredCss.push({ spec, file });
    return `${lead}"./${file}"`;
  });
}

const FORBIDDEN_IN_SOURCE = /data-foundry|data-force-state/;

// ---------------------------------------------------------------------------------------------------------------
// small scanners
// ---------------------------------------------------------------------------------------------------------------

/** Index just past the string literal starting at `i` (", ' or `, with ${} nesting for templates). */
function skipString(src: string, i: number): number {
  const q = src[i]!;
  let j = i + 1;
  while (j < src.length) {
    const c = src[j]!;
    if (c === "\\") {
      j += 2;
      continue;
    }
    if (q === "`" && c === "$" && src[j + 1] === "{") {
      j = skipBraces(src, j + 1);
      continue;
    }
    if (c === q) return j + 1;
    j++;
  }
  throw new Error("unterminated string");
}

/** Index just past the balanced {…} / (…) / […] group starting at `i`. Strings inside are skipped. */
function skipBraces(src: string, i: number): number {
  const open = src[i]!;
  const close = open === "{" ? "}" : open === "(" ? ")" : "]";
  let depth = 0;
  let j = i;
  while (j < src.length) {
    const c = src[j]!;
    if (c === '"' || c === "'" || c === "`") {
      j = skipString(src, j);
      continue;
    }
    if (c === "/" && src[j + 1] === "/") {
      j = src.indexOf("\n", j);
      if (j < 0) return src.length;
      continue;
    }
    if (c === "/" && src[j + 1] === "*") {
      j = src.indexOf("*/", j) + 2;
      continue;
    }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return j + 1;
    }
    j++;
  }
  throw new Error(`unbalanced ${open}`);
}

/** The opening JSX tag around index `at` (inside its attribute list): [start, end). */
function enclosingTag(src: string, at: number): [number, number] {
  // Backward: to the `<` that opens the tag, skipping attribute strings and {…} expressions.
  let i = at - 1;
  let depth = 0;
  while (i >= 0) {
    const c = src[i]!;
    if (depth === 0 && (c === '"' || c === "'")) {
      const open = src.lastIndexOf(c, i - 1);
      if (open < 0) throw new Error("unbalanced quote");
      i = open - 1;
      continue;
    }
    if (c === "}") depth++;
    else if (c === "{") depth--;
    else if (depth === 0 && c === "<" && /[A-Za-z]/.test(src[i + 1] ?? "")) break;
    i--;
  }
  if (i < 0) throw new Error("no opening tag");
  const start = i;
  // Forward: the tag ends at the first > (or />) at depth 0.
  let j = start + 1;
  while (j < src.length) {
    const c = src[j]!;
    // a comment between attributes: its text is not code (an apostrophe in it is not a string)
    if (c === "/" && src[j + 1] === "/") {
      const nl = src.indexOf("\n", j);
      j = nl === -1 ? src.length : nl + 1;
      continue;
    }
    if (c === "/" && src[j + 1] === "*") {
      const close = src.indexOf("*/", j + 2);
      j = close === -1 ? src.length : close + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      j = skipString(src, j);
      continue;
    }
    if (c === "{") {
      j = skipBraces(src, j);
      continue;
    }
    if (c === ">") return [start, j + 1];
    j++;
  }
  throw new Error("unterminated tag");
}

interface JsxAttr {
  name: string;
  /** Raw value text: `"…"` or `{…}`; null for a boolean attribute or a spread. */
  value: string | null;
  start: number;
  end: number;
  spread?: boolean;
}

/** The attributes of an opening tag (offsets relative to the tag text). */
function tagAttrs(tag: string): { name: string; attrs: JsxAttr[]; closeAt: number } {
  const m = /^<([A-Za-z][\w.]*)/.exec(tag);
  if (!m) throw new Error(`not a tag: ${tag.slice(0, 40)}`);
  const attrs: JsxAttr[] = [];
  let i = m[0].length;
  for (;;) {
    while (/\s/.test(tag[i] ?? "")) i++;
    // a comment between attributes (`// …` to the line's end, `/* … */`), as JSX allows (foundry-d16's items have them)
    if (tag[i] === "/" && tag[i + 1] === "/") {
      const nl = tag.indexOf("\n", i);
      i = nl === -1 ? tag.length : nl + 1;
      continue;
    }
    if (tag[i] === "/" && tag[i + 1] === "*") {
      const close = tag.indexOf("*/", i + 2);
      if (close === -1) throw new Error("unterminated comment in a tag");
      i = close + 2;
      continue;
    }
    const c = tag[i];
    if (c === undefined) throw new Error("unterminated tag");
    if (c === ">" || (c === "/" && tag[i + 1] === ">")) return { name: m[1]!, attrs, closeAt: i };
    if (c === "{") {
      const end = skipBraces(tag, i);
      attrs.push({ name: "", value: tag.slice(i, end), start: i, end, spread: true });
      i = end;
      continue;
    }
    const nm = /^[\w:.-]+/.exec(tag.slice(i));
    if (!nm) throw new Error(`cannot read attribute at "${tag.slice(i, i + 30)}"`);
    const start = i;
    i += nm[0].length;
    let value: string | null = null;
    if (tag[i] === "=") {
      i++;
      const vs = i;
      i = tag[i] === "{" ? skipBraces(tag, i) : skipString(tag, i);
      value = tag.slice(vs, i);
    }
    attrs.push({ name: nm[0], value, start, end: i });
  }
}

// ---------------------------------------------------------------------------------------------------------------
// hooks
// ---------------------------------------------------------------------------------------------------------------

/** A hook class as a JS expression: a string literal, or a template for a dynamic part. */
type Hook = { static: string } | { expr: string };

const lit = (s: string) => JSON.stringify(s);
const hookExpr = (h: Hook) => ("static" in h ? lit(h.static) : h.expr);
const allStatic = (hs: Hook[]): hs is { static: string }[] => hs.every((h) => "static" in h);

/** Families named by a data-family value: a string literal's tokens, or every family literal in an expression. */
function familyHooks(value: string, families: Set<string>): Hook[] {
  const s = /^"([^"]*)"$/.exec(value.trim()) ?? /^\{\s*"([^"]*)"\s*\}$/.exec(value.trim());
  if (s) {
    return s[1]!.split(/\s+/).filter(Boolean).map((tok) => {
      const focusOnly = tok.endsWith("@focus");
      const restOnly = tok.endsWith("@rest");
      const fam = focusOnly ? tok.slice(0, -"@focus".length) : restOnly ? tok.slice(0, -"@rest".length) : tok;
      families.add(fam);
      return { static: focusOnly ? familyFocusClass(fam) : restOnly ? familyRestClass(fam) : familyClass(fam) };
    });
  }
  const expr = value.trim().replace(/^\{([\s\S]*)\}$/, "$1").trim();
  return [{ expr: `\`${familyClass("")}\${${expr}}\`` }];
}

function variantHook(value: string): Hook {
  const s = /^"([^"]*)"$/.exec(value.trim());
  if (s) return { static: variantClass(s[1]!) };
  const expr = value.trim().replace(/^\{([\s\S]*)\}$/, "$1").trim();
  return { expr: `\`${variantClass("")}\${${expr}}\`` };
}

/** className value (JSX `"…"` / `{…}` or an object's expression) with hooks prepended. */
function withHooks(value: string | null, hooks: Hook[], hasCn: boolean, jsx: boolean): string {
  const wrap = (e: string) => (jsx ? `{${e}}` : e);
  const joined = (parts: string[]) => (hasCn ? `cn(${parts.join(", ")})` : `[${parts.join(", ")}].filter(Boolean).join(" ")`);
  if (value === null) {
    if (allStatic(hooks)) return jsx ? lit(hooks.map((h) => h.static).join(" ")) : lit(hooks.map((h) => h.static).join(" "));
    return wrap(joined(hooks.map(hookExpr)));
  }
  const v = value.trim();
  const str = /^"([^"]*)"$/.exec(v);
  if (str && allStatic(hooks)) return lit([...hooks.map((h) => h.static), str[1]].filter(Boolean).join(" "));
  const inner = jsx ? v.replace(/^\{([\s\S]*)\}$/, "$1").trim() : v;
  if (/^cn\(/.test(inner) && hasCn) return wrap(`cn(${hooks.map(hookExpr).join(", ")}, ${inner.slice(3)}`);
  return wrap(joined([...hooks.map(hookExpr), str ? lit(str[1]!) : inner]));
}

interface HookSpec {
  slot?: string;
  familyValue?: string;
  variantValue?: string;
}

function hooksFor(spec: HookSpec, ctx: TransformContext, out: TransformResult): Hook[] {
  const hooks: Hook[] = [];
  if (spec.slot && ctx.slots.has(spec.slot)) {
    hooks.push({ static: slotClass(spec.slot) });
    out.slots.add(spec.slot);
    if (spec.variantValue && ctx.variantSlots.has(spec.slot)) hooks.push(variantHook(spec.variantValue));
    for (const c of ctx.slotClasses[spec.slot] ?? []) hooks.push({ static: c });
  }
  if (spec.familyValue) hooks.push(...familyHooks(spec.familyValue, out.families));
  return hooks;
}

/**
 * The className a tag's props spreads hand it, as an expression (`(props as { className?: string }).className`; with
 * several spreads the last one's wins, as in JSX). Null when a spread is not a plain name or member chain (`{...props}`,
 * `{...rest.link}`): only those can be read a second time without running anything twice.
 */
function spreadClassName(spreads: JsxAttr[]): string | null {
  const exprs: string[] = [];
  for (const s of spreads) {
    const m = /^\{\s*\.\.\.\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\}$/.exec(s.value ?? "");
    if (!m) return null;
    exprs.push(m[1]!);
  }
  if (!exprs.length) return null;
  const from = exprs.length === 1 ? exprs[0]! : `{ ${exprs.map((e) => `...${e}`).join(", ")} }`;
  return `(${from} as { className?: string }).className`;
}

/** JSX elements: every opening tag with a data-slot or data-family attribute. */
function hookJsx(src: string, ctx: TransformContext, out: TransformResult, hasCn: boolean): string {
  const tags = new Map<number, number>();
  for (const m of src.matchAll(/\s(data-slot|data-family)=/g)) {
    const [s, e] = enclosingTag(src, m.index! + 1);
    tags.set(s, e);
  }
  const ranges = [...tags.entries()].sort((a, b) => b[0] - a[0]); // back to front: offsets stay valid
  for (const [s, e] of ranges) {
    const tag = src.slice(s, e);
    const { attrs, name } = tagAttrs(tag);
    const get = (n: string) => attrs.find((a) => a.name === n);
    const slotAttr = get("data-slot");
    const slot = slotAttr?.value ? /^"([^"]*)"$/.exec(slotAttr.value)?.[1] : undefined;
    const fam = get("data-family");
    const variant = get("data-variant");
    const hooks = hooksFor({ slot, familyValue: fam?.value ?? undefined, variantValue: variant?.value ?? undefined }, ctx, out);
    const cls = get("className");
    let next = tag;
    const edits: { start: number; end: number; text: string }[] = [];
    if (fam) edits.push({ start: fam.start - (/\s/.test(tag[fam.start - 1] ?? "") ? 1 : 0), end: fam.end, text: "" });
    if (hooks.length) {
      if (cls) edits.push({ start: cls.start, end: cls.end, text: `className=${withHooks(cls.value, hooks, hasCn, true)}` });
      else {
        const spreads = attrs.filter((a) => a.spread);
        const spreadAfter = spreads.some((a) => a.start > (slotAttr?.start ?? 0));
        if (spreadAfter) {
          // No className and a props spread after the slot (shadcn's pagination link, `<a data-slot="pagination-link"
          // data-active={isActive} {...props} />`, foundry-o3f): a className before the spread would lose to the spread's
          // own, so the hook classes go after the last spread, merged with the className the spreads carry. The element
          // keeps the spread's className and gains the hooks; nothing after them overrides either.
          const carried = spreadClassName(spreads);
          if (!carried) throw new Error(`<${name} data-slot="${slot}"> has no className and spreads an expression the export cannot read twice (${spreads.map((s) => s.value).join(" ")}): cannot place its hook classes`);
          const last = spreads[spreads.length - 1]!;
          edits.push({ start: last.end, end: last.end, text: ` className=${withHooks(`{${carried}}`, hooks, hasCn, true)}` });
        } else {
          const anchor = (slotAttr ?? fam)!;
          edits.push({ start: anchor.end, end: anchor.end, text: ` className=${withHooks(null, hooks, hasCn, true)}` });
        }
      }
    }
    for (const ed of edits.sort((a, b) => b.start - a.start)) next = next.slice(0, ed.start) + ed.text + next.slice(ed.end);
    src = src.slice(0, s) + next + src.slice(e);
  }
  return src;
}

/** Top-level entries of an object literal body (between its braces): [key, valueStart, valueEnd, entryStart, entryEnd]. */
function objectEntries(body: string): { key: string; vs: number; ve: number; s: number; e: number }[] {
  const out: { key: string; vs: number; ve: number; s: number; e: number }[] = [];
  let i = 0;
  while (i < body.length) {
    while (/[\s,]/.test(body[i] ?? "")) i++;
    if (i >= body.length) break;
    const s = i;
    let key = "";
    if (body[i] === '"' || body[i] === "'") {
      const end = skipString(body, i);
      key = body.slice(i + 1, end - 1);
      i = end;
    } else if (body.startsWith("...", i)) {
      key = "...";
    } else {
      const m = /^[\w$]+/.exec(body.slice(i));
      if (!m) throw new Error(`cannot read object key at "${body.slice(i, i + 30)}"`);
      key = m[0];
      i += m[0].length;
    }
    while (/\s/.test(body[i] ?? "")) i++;
    if (key !== "..." && body[i] === ":") i++;
    while (/\s/.test(body[i] ?? "")) i++;
    const vs = i;
    while (i < body.length && body[i] !== ",") {
      const c = body[i]!;
      if (c === '"' || c === "'" || c === "`") i = skipString(body, i);
      else if (c === "{" || c === "(" || c === "[") i = skipBraces(body, i);
      else i++;
    }
    out.push({ key, vs, ve: i, s, e: i });
    i++;
  }
  return out;
}

/** useRender prop objects: `{ className: cn(…), "data-slot": "badge", "data-family": "chip-status", … }`. */
function hookObjects(src: string, ctx: TransformContext, out: TransformResult, hasCn: boolean): string {
  const objs = new Map<number, number>();
  for (const m of src.matchAll(/"(data-slot|data-family)"\s*:/g)) {
    // the enclosing object literal: the nearest unmatched { before the key
    let depth = 0;
    let i = m.index! - 1;
    for (; i >= 0; i--) {
      const c = src[i]!;
      if (c === "}" || c === ")" || c === "]") depth++;
      else if (c === "{" || c === "(" || c === "[") {
        if (depth === 0) break;
        depth--;
      }
    }
    if (i < 0 || src[i] !== "{") throw new Error("data-slot key outside an object literal");
    objs.set(i, skipBraces(src, i));
  }
  for (const [s, e] of [...objs.entries()].sort((a, b) => b[0] - a[0])) {
    const body = src.slice(s + 1, e - 1);
    const entries = objectEntries(body);
    const get = (k: string) => entries.find((x) => x.key === k);
    const val = (k: string) => {
      const x = get(k);
      return x ? body.slice(x.vs, x.ve).trim() : undefined;
    };
    const slot = /^"([^"]*)"$/.exec(val("data-slot") ?? "")?.[1];
    const famVal = val("data-family");
    const hooks = hooksFor({ slot, familyValue: famVal, variantValue: val("data-variant") }, ctx, out);
    let next = body;
    const edits: { start: number; end: number; text: string }[] = [];
    const fam = get("data-family");
    if (fam) {
      // remove the entry and its trailing comma / the line it sits on
      let end = fam.e;
      if (next[end] === ",") end++;
      let start = fam.s;
      while (start > 0 && /[ \t]/.test(next[start - 1]!)) start--;
      if (next[start - 1] === "\n" && next[end] === "\n") end++;
      edits.push({ start, end, text: "" });
    }
    if (hooks.length) {
      const cls = get("className");
      if (!cls) throw new Error(`prop object with data-slot "${slot}" has no className to carry its hook classes`);
      edits.push({ start: cls.vs, end: cls.ve, text: withHooks(body.slice(cls.vs, cls.ve).trim(), hooks, hasCn, false) });
    }
    for (const ed of edits.sort((a, b) => b.start - a.start)) next = next.slice(0, ed.start) + ed.text + next.slice(ed.end);
    src = src.slice(0, s + 1) + next + src.slice(e - 1);
  }
  return src;
}

// ---------------------------------------------------------------------------------------------------------------
// the other steps
// ---------------------------------------------------------------------------------------------------------------

/** Replace the catalog's leading `//` build notes (after an optional "use client") with the export header. */
function header(src: string, path: string, ctx: TransformContext): string {
  const lines = src.split("\n");
  let i = 0;
  const pre: string[] = [];
  if (/^["']use client["'];?\s*$/.test(lines[0] ?? "")) {
    pre.push(lines[0]!);
    i = 1;
    while ((lines[i] ?? "").trim() === "") i++;
  }
  let j = i;
  while (j < lines.length && /^\s*\/\//.test(lines[j]!)) j++;
  const rest = lines.slice(j);
  const head = [
    `// ${path} — exported by Foundry for the theme "${ctx.bundleName.replace(/\n/g, " ")}". Base UI (shadcn base-vega)`,
    "// source; its look is compiled into this registry item's CSS for the theme's chosen behaviors, selected by the",
    "// slot-* / family-* / variant-* classes below. It reads only the theme's CSS variables (design/theme.css).",
  ];
  return [...pre, ...(pre.length ? [""] : []), ...head, ...(rest[0]?.trim() === "" ? [] : [""]), ...rest].join("\n");
}

function rewriteImports(src: string): string {
  return src.replace(/(from\s+|import\s+)"(@foundry\/catalog\/[^"]+)"/g, (whole, lead: string, spec: string) => {
    const rest = spec.slice("@foundry/catalog/".length);
    if (rest === "lib/utils") return `${lead}"cn"`;
    if (/^(components|lib|hooks)\//.test(rest)) return `${lead}"@/${rest}"`;
    throw new Error(`no project alias for the catalog path ${JSON.stringify(spec)}`);
  });
}

/** Function declarations `export function name(…) {…}` from a module's text, as plain (non-exported) functions. */
function extractFunctions(src: string, names: string[]): string {
  return names
    .map((n) => {
      const fn = src.indexOf(`export function ${n}(`);
      const end = fn < 0 ? -1 : src.indexOf("\n}", fn);
      if (fn < 0 || end < 0) throw new Error(`lib/settings.ts has no top-level function ${n}`);
      // its JSDoc, when one sits directly above it
      const before = src.slice(0, fn);
      const docAt = before.lastIndexOf("/**");
      const docEnd = before.lastIndexOf("*/");
      const start = docAt >= 0 && docEnd > docAt && before.slice(docEnd + 2).trim() === "" ? docAt : fn;
      return src.slice(start, end + 2).replace(`export function ${n}(`, `function ${n}(`);
    })
    .join("\n\n");
}

const COMPONENTS_TYPE =
  "{ tooltip?: { arrow?: string; delay?: string; closeDelay?: string; font?: string; maxWidth?: string }; [setting: string]: unknown }";

function bakeSettings(src: string, ctx: TransformContext): string {
  const provider = /^import\s*\{([^}]*)\}\s*from\s*"@foundry\/catalog\/components\/catalog-provider"\s*;?\s*\n/m;
  const settings = /^import\s*\{([^}]*)\}\s*from\s*"@foundry\/catalog\/lib\/settings"\s*;?\s*\n/m;
  const blocks: string[] = [];
  const pm = provider.exec(src);
  if (pm) {
    const names = pm[1]!.split(",").map((s) => s.trim()).filter(Boolean);
    if (names.some((n) => n !== "useCatalog")) throw new Error(`catalog-provider import of ${names.join(", ")}: only useCatalog is compiled`);
    src = src.replace(provider, "");
    blocks.push(
      `// The theme's component settings, compiled in (Foundry's studio passes them through its CatalogProvider).`,
      `const THEME_COMPONENTS: ${COMPONENTS_TYPE} = ${JSON.stringify(ctx.components ?? {})}`,
      "",
      `// The icon set the component's icons draw from (Iconify prefix).`,
      `const THEME_ICONS = ${JSON.stringify(ctx.iconSet ?? "lucide")}`,
      "",
      "function useCatalog(): { components?: typeof THEME_COMPONENTS; portalContainer?: HTMLElement | null; icons?: string } {",
      "  return { components: THEME_COMPONENTS, icons: THEME_ICONS }",
      "}",
    );
  }
  const sm = settings.exec(src);
  if (sm) {
    const names = sm[1]!.split(",").map((s) => s.trim()).filter(Boolean);
    src = src.replace(settings, "");
    if (blocks.length) blocks.push("");
    blocks.push(extractFunctions(ctx.settingsSource, names));
  }
  if (!blocks.length) return src;
  // after the last import statement
  const importRe = /^import[\s\S]*?from\s*"[^"]+"\s*;?\s*$|^import\s*"[^"]+"\s*;?\s*$/gm;
  let last = 0;
  for (const m of src.matchAll(importRe)) last = m.index! + m[0].length;
  return `${src.slice(0, last)}\n\n${blocks.join("\n")}\n${src.slice(last)}`;
}

/** Step 8: the scope's rail variants baked into the classes that read them. */
function bakeScopeVariants(src: string, ctx: TransformContext): string {
  const values: Record<string, string> = { "sidebar-menu": ctx.sidebarMenu ?? "solid", "sidebar-menu-accent": ctx.sidebarMenuAccent ?? "subtle" };
  return src.replace(/(^|[\s"'`])in-data-\[(sidebar-menu(?:-accent)?)=([a-z-]+)\]:([^\s"'`]+)/g, (_whole, lead: string, key: string, value: string, rest: string) =>
    values[key] === value ? `${lead}${rest}` : lead,
  );
}

function icons(src: string, ctx: TransformContext): string {
  src = src.replace(/\s+data-foundry-icon-placeholder(?:="")?/g, "");
  src = src.replace(/\s+data-foundry-icon="functional"/g, "");
  src = src.replace(/\s+data-foundry-icon="decorative"/g, ctx.iconsNone ? " hidden" : "");
  return src;
}

/** Transform one catalog file for export (see the file comment). `path` is relative to packages/catalog/src. */
export function transformSource(path: string, text: string, ctx: TransformContext): TransformResult {
  const out: TransformResult = { content: text, slots: new Set(), families: new Set(), vendoredCss: [] };
  let src = header(text, path, ctx);
  src = bakeSettings(src, ctx);
  src = rewriteImports(src);
  src = vendorCss(src, out);
  src = icons(src, ctx);
  src = bakeScopeVariants(src, ctx);
  const hasCn = /import\s*\{[^}]*\bcn\b[^}]*\}\s*from\s*"cn"/.test(src);
  if (/\.tsx$/.test(path)) src = hookJsx(src, ctx, out, hasCn);
  src = hookObjects(src, ctx, out, hasCn);
  src = src.replace(/\[data-disabled\]/g, "[aria-disabled=true]");
  if (/@foundry\//.test(src.replace(/^\/\/.*$/gm, ""))) throw new Error(`${path}: a @foundry/ import is left after the transform`);
  const code = src.replace(/^\s*\/\/.*$/gm, "");
  if (FORBIDDEN_IN_SOURCE.test(code)) throw new Error(`${path}: a Foundry attribute is left after the transform`);
  if (/\sdata-family=|"data-family"\s*:/.test(code)) throw new Error(`${path}: a data-family attribute is left after the transform`);
  out.content = src;
  return out;
}
