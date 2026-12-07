// exportRegistry (E7, foundry-g3a; PRD R7, D-A; CONTRACT § Engine): the bundle as a shadcn registry, keyed by
// path under design/registry/:
//
//   registry.json        the index (shadcn's registry.json shape): every item below, files listed without content.
//   <name>.json          one `registry:ui` item per catalog component (packages/catalog/src/catalog.ts), core and
//                        Origin UI / Kibo UI / Tremor / assistant-ui alike: its Base UI source compiled for this
//                        bundle (./transform.ts), its CSS compiled for the bundle's variant values with no data-*
//                        selector (./css.ts), cssVars for the exported modes, npm dependencies (always
//                        @iconify/react, plus Base UI, Recharts, the assistant-ui runtime… as its code imports
//                        them), registryDependencies and meta.license.
//   theme.json           one `registry:theme` item: the tokens as cssVars, no files.
//   foundry-proof.json   the `registry:block` E10's scratch project mounts (./proof.ts).
//
// Items are self-contained: a component that uses another catalog component (field → label, a Kibo item →
// badge) ships that file too, so every item installs on its own from a file path or from the studio's
// /r/<bundle>/<name>.json alike (a registryDependency path could only resolve one of the two), and
// registryDependencies stays empty. Every file carries a `target` with the registry's alias placeholders
// (@ui/, @components/, @lib/, @hooks/), so it lands in the project's own folders.
import { CATALOG, componentVars, type CatalogEntry } from "../catalog-list.ts";
import { toCssVars } from "../css.ts";
import { darkExported } from "../designmd/export.ts";
import { bundleSlug, STUDIO_URL } from "../export/handoff.ts";
import { ROLE_KEYS, type Bundle } from "../schema.ts";
import { FAMILIES } from "../interaction.ts";
import { itemCss, restingLook } from "./css.ts";
import { proofItem } from "./proof.ts";
import { CATALOG_DEPENDENCIES, CATALOG_SOURCES } from "./sources.gen.ts";
import { transformSource, type TransformContext } from "./transform.ts";
import { stripBeadIds } from "./notes.ts";
import {
  ICONIFY, REGISTRY_DIR, REGISTRY_ITEM_SCHEMA, REGISTRY_SCHEMA, THEME_ITEM, type RegistryFile, type RegistryItem,
} from "./types.ts";

export * from "./types.ts";

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const title = (name: string) => name.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/** The catalog file a component lives in (packages/catalog/src-relative). */
export function mainFile(c: CatalogEntry): string {
  return c.source === "core" ? `components/ui/${c.name}.tsx` : `components/${c.path}`;
}

/** Catalog modules an exported file never ships: they are compiled in (settings), replaced (cn) or studio-only. */
const COMPILED_IN = new Set(["components/catalog-provider.tsx", "lib/settings.ts", "lib/utils.ts", "lib/interaction-css.ts"]);

/** Catalog sources by path (sources.gen.ts; `foundry add` passes a checkout's own to check an added item compiles). */
type Sources = Readonly<Record<string, string>>;

function resolveCatalogImport(from: string, spec: string, sources: Sources = CATALOG_SOURCES): string | null {
  let base: string;
  if (spec.startsWith("@foundry/catalog/")) base = spec.slice("@foundry/catalog/".length);
  else if (spec.startsWith(".")) {
    const parts = from.split("/").slice(0, -1);
    for (const seg of spec.split("/")) {
      if (seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    base = parts.join("/");
  } else return null;
  for (const cand of [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`]) if (cand in sources) return cand;
  if (/\.css$/.test(base)) return null;
  throw new Error(`${from}: cannot resolve the catalog module ${JSON.stringify(spec)}`);
}

const IMPORT_SPECS = /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[^;"'`]*?\sfrom\s*)?["']([^"']+)["']/g;

/** A file and every catalog file it imports, transitively (minus the compiled-in ones), in a stable order. */
export function fileClosure(entry: string, sources: Sources = CATALOG_SOURCES): string[] {
  const seen: string[] = [];
  const visit = (p: string) => {
    if (seen.includes(p) || COMPILED_IN.has(p)) return;
    const text = sources[p];
    if (text === undefined) throw new Error(`catalog source ${p} is missing from sources.gen.ts (run bun run registry:sources)`);
    seen.push(p);
    for (const m of text.matchAll(IMPORT_SPECS)) {
      const r = resolveCatalogImport(p, m[1]!, sources);
      if (r) visit(r);
    }
  };
  visit(entry);
  return seen;
}

/** npm packages a set of (exported) files import: bare specifiers → package names, React left to the project. */
function npmDependencies(contents: string[]): string[] {
  const pkgs = new Set<string>();
  for (const text of contents)
    for (const m of text.matchAll(IMPORT_SPECS)) {
      const spec = m[1]!;
      if (/^[./@]\//.test(spec) || spec.startsWith("./") || spec.startsWith("../") || spec.startsWith("@/")) continue;
      const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
      if (name === "react" || name === "react-dom") continue;
      pkgs.add(name);
    }
  if (contents.some((t) => /\b(?:animate-(?:in|out)|fade-(?:in|out)|zoom-(?:in|out)|slide-(?:in|out)-from)/.test(t))) pkgs.add("tw-animate-css");
  const withRange = (n: string) => (CATALOG_DEPENDENCIES[n] ? `${n}@${CATALOG_DEPENDENCIES[n]}` : n);
  // Every item lists @iconify/react (the catalog's icons, U7); once, with its range when the code imports it.
  if (!pkgs.has(ICONIFY)) return [...[...pkgs].sort().map(withRange), ICONIFY];
  return [...pkgs].sort().map(withRange);
}

function fileEntry(p: string, raw: string): RegistryFile {
  const content = stripBeadIds(raw);
  if (p.startsWith("components/ui/")) return { path: `registry/ui/${p.slice("components/ui/".length)}`, type: "registry:ui", target: `@ui/${p.slice("components/ui/".length)}`, content };
  if (p.startsWith("components/")) return { path: `registry/${p}`, type: "registry:component", target: `@components/${p.slice("components/".length)}`, content };
  if (p.startsWith("lib/")) return { path: `registry/${p}`, type: "registry:lib", target: `@lib/${p.slice("lib/".length)}`, content };
  if (p.startsWith("hooks/")) return { path: `registry/${p}`, type: "registry:hook", target: `@hooks/${p.slice("hooks/".length)}`, content };
  throw new Error(`no registry placement for ${p}`);
}

/** Light vars (every role, token, group size and custom token) and, when dark is exported, the dark roles. */
export function themeCssVars(b: Bundle): { light: Record<string, string>; dark?: Record<string, string> } {
  const light = Object.fromEntries(toCssVars(b, "light").vars.map(([k, v]) => [k.replace(/^--/, ""), v]));
  if (!darkExported(b, {})) return { light };
  const roles = b.modes.dark.roles ?? {};
  const keys = [...ROLE_KEYS.filter((k) => k in roles), ...Object.keys(roles).filter((k) => !(ROLE_KEYS as readonly string[]).includes(k))];
  const dark = Object.fromEntries(keys.filter((k) => str(roles[k]).trim() !== "").map((k) => [k, str(roles[k]).trim()]));
  return { light, dark };
}

const FAMILY_SET = new Set<string>(FAMILIES);

function variantSummary(b: Bundle): string {
  const v = b.variants ?? ({} as Bundle["variants"]);
  return `interaction ${v.interaction}, disabled ${v.disabled}, focus ${v.focus}, emphasis ${v.emphasis}, labels ${v.labelCase} in the ${v.labelFont} font, inputs in the ${v.inputFont} font`;
}

/**
 * What one export computes once and every item reuses (foundry-d16: with assistant-ui's set the catalog has ~300 items
 * sharing a few files — surfaces, icons, the core button — and transforming each shared file once per item made an
 * export slow): the resting look, the transform context, and each file's transform for this bundle.
 */
export interface ExportCache {
  look?: ReturnType<typeof restingLook>;
  ctx?: TransformContext;
  transforms: Map<string, ReturnType<typeof transformSource>>;
  vars?: ReturnType<typeof themeCssVars>;
  cmp?: Record<string, string>;
}

/** One catalog component as a registry:ui item compiled for the bundle. */
export function catalogItem(b: Bundle, c: CatalogEntry, sources: Sources = CATALOG_SOURCES, cache?: ExportCache): RegistryItem {
  const look = cache?.look ?? restingLook(sources["styles/families.css"] ?? "");
  if (cache) cache.look = look;
  const ctx: TransformContext = cache?.ctx ?? {
    bundleName: str(b.name),
    components: b.components ?? {},
    iconsNone: b.icons?.library === "none",
    iconSet: b.icons?.library && b.icons.library !== "none" ? b.icons.library : "lucide",
    slots: new Set(look.slots),
    variantSlots: new Set(look.variantSlots),
    slotClasses: look.slotClasses,
    settingsSource: sources["lib/settings.ts"] ?? "",
    sidebarMenu: str(b.sidebar?.menu) || "solid",
    sidebarMenuAccent: str(b.sidebar?.menuAccent) || "subtle",
  };
  if (cache) cache.ctx = ctx;
  const slots = new Set<string>();
  const families = new Set<string>();
  const files = fileClosure(mainFile(c), sources).flatMap((p) => {
    // a component's own stylesheet beside it (`import "./geo-map.css"`): shipped as it is, a file of the item
    if (p.endsWith(".css")) return [{ ...fileEntry(p, sources[p]!), type: "registry:file" as const }];
    let t = cache?.transforms.get(p);
    if (!t) {
      t = transformSource(p, sources[p]!, ctx);
      cache?.transforms.set(p, t);
    }
    t.slots.forEach((s) => slots.add(s));
    t.families.forEach((f) => families.add(f));
    // dynamic data-family values (button, card) name their families as string literals in the file
    if (/`family-\$\{/.test(t.content)) for (const m of t.content.matchAll(/"([a-z-]+)"/g)) if (FAMILY_SET.has(m[1]!)) families.add(m[1]!);
    // a package stylesheet the file imported ships beside it, so the item carries all of its own CSS
    const vendored = t.vendoredCss.map(({ spec, file }) => {
      const css = sources[`vendor/${spec}`];
      if (css === undefined) throw new Error(`${p} imports ${spec}, which sources.gen.ts does not carry (run bun run registry:sources)`);
      const at = `${p.split("/").slice(0, -1).join("/")}/${file}`;
      const entry = fileEntry(at, `/* ${file} — ${c.name}'s own stylesheet, carried in its registry item by Foundry's export (MIT, as the package). */\n${css}`);
      return { ...entry, type: "registry:file" as const };
    });
    return [fileEntry(p, t.content), ...vendored];
  });
  const css = itemCss(b.variants, look, { slots, families });
  const vars = cache?.vars ?? themeCssVars(b);
  if (cache) cache.vars = vars;
  const usesCmp = files.some((f) => f.content.includes("--cmp-")) || JSON.stringify(css).includes("--cmp-");
  const cmp = usesCmp ? (cache?.cmp ?? Object.fromEntries(componentVars(b.components).map(([k, v]) => [k.replace(/^--/, ""), v]))) : {};
  if (cache && usesCmp) cache.cmp = cmp;
  const cssVars: RegistryItem["cssVars"] = { light: { ...vars.light, ...cmp } };
  if (vars.dark) cssVars.dark = vars.dark;
  const dependencies = npmDependencies(files.map((f) => f.content));
  if (dependencies.some((d) => d.startsWith("tw-animate-css"))) css['@import "tw-animate-css"'] = {};
  return {
    $schema: REGISTRY_ITEM_SCHEMA,
    name: c.name,
    type: "registry:ui",
    title: title(c.name),
    description: `${title(c.name)} (${c.source === "core" ? "shadcn/ui" : c.source}, Base UI), compiled for the theme "${str(b.name)}": ${variantSummary(b)}.`,
    dependencies,
    registryDependencies: [],
    files,
    cssVars,
    css,
    meta: {
      license: c.license,
      source: c.source,
      family: c.family,
      theme: str(b.name),
      variants: { ...b.variants },
      compiledBy: "Foundry",
    },
  };
}

export function themeItem(b: Bundle): RegistryItem {
  const vars = themeCssVars(b);
  return {
    $schema: REGISTRY_ITEM_SCHEMA,
    name: THEME_ITEM,
    type: "registry:theme",
    title: `${str(b.name)} theme`,
    description: `The tokens of the theme "${str(b.name)}" as CSS variables: every colour role${vars.dark ? " (light and dark)" : " (light; dark is unset and not exported)"}, token, group size and custom token. No files.`,
    files: [],
    cssVars: vars.dark ? { light: vars.light, dark: vars.dark } : { light: vars.light },
    meta: { theme: str(b.name), compiledBy: "Foundry" },
  };
}

const json = (x: unknown) => `${JSON.stringify(x, null, 2)}\n`;

export function exportRegistry(bundle: Bundle): Record<string, string> {
  const cache: ExportCache = { transforms: new Map() };
  const items: RegistryItem[] = [...CATALOG.map((c) => catalogItem(bundle, c, CATALOG_SOURCES, cache)), themeItem(bundle), proofItem(bundle)];
  const slug = bundleSlug(str(bundle.name));
  const index = {
    $schema: REGISTRY_SCHEMA,
    name: slug,
    homepage: `${STUDIO_URL}/r/${slug}/`,
    items: items.map(({ $schema: _s, cssVars: _v, css: _c, files, ...rest }) => ({
      ...rest,
      files: files.map(({ content: _content, ...f }) => f),
    })),
  };
  const out: Record<string, string> = { [`${REGISTRY_DIR}registry.json`]: json(index) };
  for (const item of items) out[`${REGISTRY_DIR}${item.name}.json`] = json(item);
  return out;
}
