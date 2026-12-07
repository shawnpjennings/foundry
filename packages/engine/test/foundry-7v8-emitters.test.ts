// E4 — CSS, Tailwind, DTCG, HANDOFF and install emitters (foundry-7v8).
// Codifies the acceptance spec § E4 — CSS, Tailwind, DTCG, HANDOFF and install emitters.
// Locked test: a wrong test is a question for the owner, not an edit.
// 2026-09-29: AC 3's `$extensions` half (non-token data under one reverse-domain key) added.
// Files come from exportFiles(bundle) keyed by path (e2e/helpers/CONTRACT.md § The export set).
// The install list (AC 5) is part of design/HANDOFF.md: its `npx shadcn add` lines.
// CODE PASS is this file passing.
import { describe, expect, test } from "bun:test";
import { PRESETS, catalogPkg, clone, engine } from "./helpers/engine.ts";

const preset = (name: string): any => engine.presets[name];

/** One exported file; a missing path fails with its name. */
const file = (bundle: any, path: string): string => {
  const files = engine.exportFiles(bundle);
  if (typeof files[path] !== "string") throw new Error(`exportFiles(${bundle.name}) has no ${path}`);
  return files[path];
};

// ---------- a small CSS walker (comments stripped; nested at-rules kept as a path) ----------
interface Rule { sel: string; path: string[]; decls: Map<string, string> }
const parseCss = (css: string) => {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: Rule[] = [];
  const statements: string[] = [];
  const stack: { sel: string; body: string }[] = [];
  let buf = "";
  let quote = "";
  for (const ch of src) {
    if (quote) { buf += ch; if (ch === quote) quote = ""; continue; }
    if (ch === '"' || ch === "'") { quote = ch; buf += ch; continue; }
    if (ch === "{") { stack.push({ sel: buf.trim(), body: "" }); buf = ""; continue; }
    if (ch === "}") {
      const top = stack.pop();
      if (top) {
        top.body += buf;
        const decls = new Map<string, string>();
        for (const d of top.body.split(";")) {
          const i = d.indexOf(":");
          if (i > 0) decls.set(d.slice(0, i).trim(), d.slice(i + 1).trim());
        }
        rules.push({ sel: top.sel, path: stack.map((s) => s.sel), decls });
      }
      buf = "";
      continue;
    }
    if (ch === ";") {
      if (stack.length) stack[stack.length - 1].body += buf + ";";
      else statements.push(buf.trim());
      buf = "";
      continue;
    }
    buf += ch;
  }
  return { rules, statements };
};
const selectors = (r: Rule) => r.sel.split(",").map((s) => s.trim().replace(/['"]/g, ""));
const declsWhere = (rules: Rule[], pick: (sel: string) => boolean) => {
  const out = new Map<string, string>();
  for (const r of rules) if (selectors(r).some(pick)) for (const [k, v] of r.decls) out.set(k, v);
  return out;
};
const isDarkSel = (s: string) => /\.dark\b/.test(s) || s.includes("[data-mode=dark]");

/** First family of a font stack, unquoted. */
const family = (stack: string) => String(stack).split(",")[0].trim().replace(/^['"]|['"]$/g, "");
const googleImports = (css: string) =>
  parseCss(css).statements.filter((s) => /^@import/i.test(s) && /fonts\.googleapis\.com/.test(s));
/** The family names one Google Fonts @import asks for (`family=Work+Sans:wght@400;700` → "Work Sans"). */
const importFamilies = (stmt: string) =>
  [...stmt.matchAll(/family=([^&:"')\s]+)/g)].map((m) => decodeURIComponent(m[1].replace(/\+/g, " ")).trim());

const bounded = (name: string) => new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
const catalog = (): any[] => catalogPkg.catalog;

/** All DTCG leaves (objects with $value) with their paths; also reports non-object children of groups. */
const walkDtcg = (node: any, path: string[] = [], out: { leaves: { path: string[]; leaf: any }[]; stray: string[] } = { leaves: [], stray: [] }) => {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    if (v === null || typeof v !== "object" || Array.isArray(v)) { out.stray.push([...path, k].join(".")); continue; }
    if ("$value" in (v as any)) out.leaves.push({ path: [...path, k], leaf: v });
    else walkDtcg(v, [...path, k], out);
  }
  return out;
};

/** icons.library is carried: some key naming "icon" (a group, a leaf or inside $extensions) holds the prefix. */
const carriesIcons = (node: any, lib: string): boolean => {
  if (node === null || typeof node !== "object") return false;
  for (const [k, v] of Object.entries(node)) {
    if (/icon/i.test(k)) {
      const flat = JSON.stringify(v);
      if (v === lib || flat === JSON.stringify(lib) || flat.includes(`"${lib}"`)) return true;
    }
    if (carriesIcons(v, lib)) return true;
  }
  return false;
};

describe("E4 acceptance (foundry-7v8)", () => {
  test("1. theme.css: :root with every light role and token; dark block only when dark is set; no data-* required; imports fonts.css", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const css = file(b, "design/theme.css");
      const { rules, statements } = parseCss(css);
      const root = declsWhere(rules.filter((r) => !r.path.some((p) => /dark/.test(p))), (s) => s === ":root");
      for (const key of [...Object.keys(b.modes.light.roles), ...Object.keys(b.tokens)])
        expect({ name, key: `--${key}`, inRoot: root.has(`--${key}`) }).toEqual({ name, key: `--${key}`, inRoot: true });
      for (const key of ["--spacing-base", "--density", "--font-size-base", "--type-ratio", "--shadow-sm", "--shadow-md", "--shadow-lg", "--sidebar", "--sidebar-foreground"])
        expect({ name, key, inRoot: root.has(key) }).toEqual({ name, key, inRoot: true });

      const darkSels = rules.flatMap(selectors).filter(isDarkSel);
      if (b.modes.dark.unset) {
        expect({ name, darkSels }).toEqual({ name, darkSels: [] });
      } else {
        expect(darkSels.some((s) => /\.dark\b/.test(s))).toBe(true);
        expect(darkSels.some((s) => s.includes("[data-mode=dark]"))).toBe(true);
        const dark = declsWhere(rules, isDarkSel);
        for (const key of Object.keys(b.modes.dark.roles))
          expect({ name, key: `--${key}`, inDark: dark.has(`--${key}`) }).toEqual({ name, key: `--${key}`, inDark: true });
      }

      for (const path of ["design/theme.css", "design/tailwind.css", "design/fonts.css"]) {
        const sels = parseCss(file(b, path)).rules.flatMap((r) => [...selectors(r), ...r.path]);
        const needsData = sels.filter((s) => /\[data-/.test(s.replace(/\[data-mode=["']?dark["']?\]/g, "")));
        expect({ name, path, needsData }).toEqual({ name, path, needsData: [] });
      }
      expect({ name, importsFonts: statements.some((s) => /^@import/i.test(s) && /fonts\.css/.test(s)) })
        .toEqual({ name, importsFonts: true });
    }
  });

  test("1a. fonts.css has one Google Fonts @import per family, or a comment naming a family not on Google Fonts", () => {
    for (const name of ["rawblock", "voicebox"]) {
      const imports = googleImports(file(preset(name), "design/fonts.css"));
      for (const stmt of imports) expect({ name, stmt, families: importFamilies(stmt).length }).toEqual({ name, stmt, families: 1 });
      for (const fam of ["Archivo Black", "Work Sans", "Space Mono"]) {
        const hits = imports.filter((s) => importFamilies(s).includes(fam));
        expect({ name, fam, imports: hits.length }).toEqual({ name, fam, imports: 1 });
      }
      expect({ name, total: imports.length }).toEqual({ name, total: 3 });
    }
    const b = clone(preset("rawblock"));
    b.tokens["font-heading"] = "Zorblax Imaginary Grotesk";
    const css = file(b, "design/fonts.css");
    const comments = (css.match(/\/\*[\s\S]*?\*\//g) ?? []).join("\n");
    expect(comments).toContain("Zorblax Imaginary Grotesk");
    expect(googleImports(css).filter((s) => /zorblax/i.test(s))).toEqual([]);
    expect(googleImports(css).filter((s) => importFamilies(s).includes("Work Sans")).length).toBe(1);
  });

  test("1b. LICENSES.md lists every exported component's license and source", () => {
    expect(catalog().length).toBeGreaterThan(0);
    for (const name of PRESETS) {
      const md = file(preset(name), "design/LICENSES.md");
      const low = md.toLowerCase();
      for (const c of catalog()) {
        expect({ name, component: c.name, named: bounded(c.name).test(md) }).toEqual({ name, component: c.name, named: true });
        expect({ component: c.name, license: low.includes(String(c.license).toLowerCase()) }).toEqual({ component: c.name, license: true });
        expect({ component: c.name, source: low.includes(String(c.source).toLowerCase()) }).toEqual({ component: c.name, source: true });
      }
    }
  });

  test("2. tailwind.css: @theme maps each role to --color-<key>", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const { rules } = parseCss(file(b, "design/tailwind.css"));
      const theme = declsWhere(rules, (s) => /^@theme\b/.test(s));
      expect(rules.some((r) => /^@theme\b/.test(r.sel))).toBe(true);
      for (const key of Object.keys(b.modes.light.roles))
        expect({ name, key: `--color-${key}`, mapped: theme.has(`--color-${key}`) }).toEqual({ name, key: `--color-${key}`, mapped: true });
    }
  });

  test("3. tokens.json is DTCG shape: every leaf $value + $type, colours $type color, light and dark top-level groups", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const json = JSON.parse(file(b, "design/tokens.json"));
      const { leaves, stray } = walkDtcg(json);
      expect({ name, stray }).toEqual({ name, stray: [] });
      expect(leaves.length).toBeGreaterThan(0);
      for (const { path, leaf } of leaves)
        expect({ name, leaf: path.join("."), hasType: typeof leaf.$type === "string" && leaf.$type !== "" }).toEqual({ name, leaf: path.join("."), hasType: true });
      expect(typeof json.light).toBe("object");
      const light = walkDtcg(json.light).leaves;
      for (const key of Object.keys(b.modes.light.roles)) {
        const hit = light.find((l) => l.path[l.path.length - 1] === key);
        expect({ name, role: key, type: hit?.leaf.$type }).toEqual({ name, role: key, type: "color" });
      }
      expect({ name, iconsLibrary: carriesIcons(json, b.icons.library) }).toEqual({ name, iconsLibrary: true });
    }
    const n = preset("neutral");
    const json = JSON.parse(file(n, "design/tokens.json"));
    expect(typeof json.light).toBe("object");
    expect(typeof json.dark).toBe("object");
    expect(json.light).not.toBe(json.dark);
    const dark = walkDtcg(json.dark).leaves;
    for (const key of Object.keys(n.modes.dark.roles)) {
      const hit = dark.find((l) => l.path[l.path.length - 1] === key);
      expect({ role: key, type: hit?.leaf.$type }).toEqual({ role: key, type: "color" });
    }
  });

  test("3. ($extensions) tokens.json: Foundry data that is not a token (icon prefix, behaviors, sidebar, header) lives under $extensions with one reverse-domain key, never as a token leaf", () => {
    /** JSON with object keys sorted, so key order does not matter. */
    const canon = (v: unknown): string =>
      v !== null && typeof v === "object" && !Array.isArray(v)
        ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon((v as any)[k])}`).join(",")}}`
        : Array.isArray(v) ? `[${v.map(canon).join(",")}]` : JSON.stringify(v);
    /** Some value anywhere inside `node` deep-equals `target`. */
    const holds = (node: any, target: unknown): boolean => {
      if (canon(node) === canon(target)) return true;
      return node !== null && typeof node === "object" && Object.values(node).some((v) => holds(v, target));
    };
    for (const name of PRESETS) {
      const b = preset(name);
      const json = JSON.parse(file(b, "design/tokens.json"));
      const ext = json.$extensions;
      expect({ name, $extensions: !!ext && typeof ext === "object" && !Array.isArray(ext) }).toEqual({ name, $extensions: true });
      const keys = Object.keys(ext);
      expect({ name, keys: keys.length }).toEqual({ name, keys: 1 });
      expect({ name, key: keys[0], reverseDomain: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(keys[0]!) }).toEqual({ name, key: keys[0], reverseDomain: true });
      const data = ext[keys[0]!];
      expect({ name, iconPrefix: carriesIcons(data, b.icons.library) }).toEqual({ name, iconPrefix: true });
      for (const k of ["variants", "sidebar", "header"] as const)
        expect({ name, [k]: holds(data, b[k]) }).toEqual({ name, [k]: true });
      // Never as a token leaf: no leaf outside $extensions is an icon, a behavior, or a sidebar/header setting.
      const { leaves } = walkDtcg(json);
      // Only values no DTCG token can hold (a shadow may be "none", a stroke "solid", a weight "bold").
      const settings = new Set<unknown>([b.variants.interaction, b.variants.focus]);
      if (b.icons.library !== "none") settings.add(b.icons.library);
      const asLeaves = leaves
        .filter(({ path, leaf }) =>
          path.some((p) => /^(icons?|variants|behaviou?rs?)$/i.test(p)) || settings.has(leaf.$value) || typeof leaf.$value === "boolean")
        .map(({ path, leaf }) => `${path.join(".")}=${JSON.stringify(leaf.$value)}`);
      expect({ name, asLeaves }).toEqual({ name, asLeaves: [] });
    }
  });

  test("4. HANDOFF.md names the files, import order, dark toggle, icons, offline path, audit scope, components, rules and the install-and-verify instruction", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const md = file(b, "design/HANDOFF.md");
      for (const p of ["design/DESIGN.md", "design/fonts.css", "design/theme.css", "design/tailwind.css", "design/tokens.json", "design/registry/", "design/LICENSES.md"])
        expect({ name, names: p, found: md.includes(p) }).toEqual({ name, names: p, found: true });

      // import order: fonts, theme, tailwind, stated together (within six lines that talk about importing)
      const lines = md.split("\n");
      const ordered = lines.some((_, i) => {
        const win = lines.slice(i, i + 6).join("\n");
        const f = win.indexOf("fonts.css"), t = win.indexOf("theme.css"), w = win.indexOf("tailwind.css");
        return /import/i.test(win) && f >= 0 && f < t && t < w;
      });
      expect({ name, importOrder: ordered }).toEqual({ name, importOrder: true });

      expect(md).toContain("@iconify/react");
      expect(md).toContain(b.icons.library);
      expect({ name, offline: md.includes("@iconify/json") || md.includes("@iconify/api") }).toEqual({ name, offline: true });
      expect(md).toContain("foundry check --url");
      expect(md).toContain("--scope");

      for (const c of catalog()) expect({ name, component: c.name, listed: bounded(c.name).test(md) }).toEqual({ name, component: c.name, listed: true });
      for (const s of ["hover", "focus", "disabled"]) expect(md.toLowerCase()).toContain(s);

      const at = md.toLowerCase().indexOf("rules the code cannot enforce");
      expect({ name, rulesHeading: at >= 0 }).toEqual({ name, rulesHeading: true });
      const after = md.slice(at);
      for (const rule of b.rules) expect({ name, rule, listed: after.includes(String(rule).trim()) }).toEqual({ name, rule, listed: true });

      expect(md).toMatch(/install/i);
      expect(md).toMatch(/browser/i);
    }
    const n = file(preset("neutral"), "design/HANDOFF.md");
    expect(n.includes(".dark") || /data-mode=["']dark["']/.test(n)).toBe(true);
  });

  test("5. install list: one npx shadcn add per catalog component from design/registry/, @iconify/react + prefix, studio /r/<bundle>/ alternative", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const md = file(b, "design/HANDOFF.md");
      const adds = md.split("\n").filter((l) => /npx shadcn(@[\w.-]+)? add\b/.test(l));
      expect(adds.length).toBeGreaterThan(0);
      for (const c of catalog()) {
        const re = new RegExp(`design/registry/${c.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\.json)?(?![\\w-])`);
        const hits = adds.filter((l) => re.test(l));
        expect({ name, component: c.name, lines: hits.length }).toEqual({ name, component: c.name, lines: 1 });
      }
      for (const l of adds) {
        const args = l.replace(/^.*?npx shadcn(@[\w.-]+)? add\b/, "").replace(/[`"']/g, " ").trim().split(/\s+/).filter((a) => a && !a.startsWith("-"));
        const bare = args.filter((a) => !a.includes("/") && !a.endsWith(".json"));
        expect({ name, line: l, bare }).toEqual({ name, line: l, bare: [] });
      }
      expect({ name, iconifyInstall: md.split("\n").some((l) => /\b(npm|bun|pnpm|yarn)\s+(i|install|add)\b.*@iconify\/react/.test(l)) })
        .toEqual({ name, iconifyInstall: true });
      expect(md).toContain(b.icons.library);
      expect({ name, studioAlternative: /\/r\/[^\s/]+\//.test(md) }).toEqual({ name, studioAlternative: true });
    }
  });
});
