#!/usr/bin/env bun
// Regenerates ./sources.gen.ts: the catalog's source files as strings, so exportRegistry (E7, foundry-g3a) can
// ship each component's code from anywhere the engine runs: bun (CLI, tests), the studio's Vite server and the
// browser (U4's Registry tab), none of which may read packages/catalog from disk at export time.
//
//   bun run registry:sources            (root script; same as `bun packages/engine/src/registry/gen-sources.ts`)
//   bun packages/engine/src/registry/gen-sources.ts --check   (exit 1 when sources.gen.ts is stale)
//
// foundry-g3a-registry-sources.test.ts runs the check, so a catalog edit without a regeneration fails `bun run test`.
// `foundry add` (E9) calls render() for the checkout it adds into (`--root`), so an added item exports too.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const here = import.meta.dir;
const outFile = join(here, "sources.gen.ts");

export interface SourceOptions {
  /** The packages/catalog directory to read; this checkout's by default. */
  catalogRoot?: string;
  /**
   * Vendored stylesheets (`vendor/<specifier>` → text) to reuse when their package is not installed in that
   * checkout (a fresh copy with no node_modules): the text sources.gen.ts already carries.
   */
  fallback?: Readonly<Record<string, string>>;
}

const catalogRootOf = (opts: SourceOptions) => opts.catalogRoot ?? join(here, "..", "..", "..", "catalog");

/**
 * Directories (under packages/catalog/src) whose .ts/.tsx files an item may ship, plus the resting-look CSS. A
 * component's own stylesheet beside it (`import "./geo-map.css"`, foundry-d16) ships too: .css under components/.
 */
const DIRS = ["components", "lib", "hooks"];
const EXTRA = ["styles/families.css"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Stylesheets a catalog file imports from a package (`import "pkg/styles/x.css"`), keyed `vendor/<specifier>`. */
const PACKAGE_CSS = /^\s*import\s*["']((?:@[^/"']+\/)?[^./"'][^"']*\.css)["']/gm;

export function collectSources(opts: SourceOptions = {}): Record<string, string> {
  const catalogRoot = catalogRootOf(opts);
  const catalogSrc = join(catalogRoot, "src");
  const files = DIRS.flatMap((d) => walk(join(catalogSrc, d)))
    .filter((f) => (/\.(ts|tsx)$/.test(f) && !/\.(test|d)\.tsx?$/.test(f)) || (/\.css$/.test(f) && f.startsWith(join(catalogSrc, "components"))))
    .map((f) => relative(catalogSrc, f).split(sep).join("/"));
  const all = [...files, ...EXTRA].sort();
  const out: Record<string, string> = Object.fromEntries(all.map((p) => [p, readFileSync(join(catalogSrc, p), "utf8")]));
  // A registry item carries its own CSS (E7): a package stylesheet one of its files imports is embedded here and
  // shipped inside the item (registry/transform.ts), with the package's version for provenance.
  for (const text of Object.values(out))
    for (const m of text.matchAll(PACKAGE_CSS)) {
      const spec = m[1]!;
      const key = `vendor/${spec}`;
      const pkgName = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
      // The catalog's own node_modules, then the workspace root's.
      const modules = [join(catalogRoot, "node_modules"), join(catalogRoot, "..", "..", "node_modules")].find((d) => existsSync(join(d, spec)));
      if (!modules) {
        const kept = opts.fallback?.[key];
        if (kept === undefined) throw new Error(`${spec} (imported by the catalog) is not installed under ${catalogRoot}; run bun install`);
        out[key] = kept;
        continue;
      }
      const version = (JSON.parse(readFileSync(join(modules, pkgName, "package.json"), "utf8")) as { version?: string }).version ?? "";
      const css = readFileSync(join(modules, spec), "utf8");
      out[key] = `/* ${spec} from ${pkgName}@${version} */\n${css}`;
    }
  return out;
}

export function collectDependencies(opts: SourceOptions = {}): Record<string, string> {
  const catalogRoot = catalogRootOf(opts);
  const pkg = JSON.parse(readFileSync(join(catalogRoot, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
  };
  // The repo root's own dependencies, if any, back the catalog's (U7 once declared @iconify/react there; K2 moved it
  // into the catalog's manifest); the catalog's manifest wins where both name a package.
  const root = JSON.parse(readFileSync(join(catalogRoot, "..", "..", "package.json"), "utf8")) as { dependencies?: Record<string, string> };
  const deps: Record<string, string> = { ...root.dependencies, ...pkg.devDependencies, ...pkg.dependencies };
  return Object.fromEntries(Object.entries(deps).filter(([k, v]) => !k.startsWith("@foundry/") && !v.startsWith("workspace:")).sort(([a], [b]) => a.localeCompare(b)));
}

export function render(opts: SourceOptions = {}): string {
  const sources = collectSources(opts);
  const deps = collectDependencies(opts);
  const L = [
    "// GENERATED by ./gen-sources.ts from packages/catalog/src and packages/catalog/package.json. Do not edit:",
    "// run `bun run registry:sources` after changing the catalog. foundry-g3a-registry-sources.test.ts fails when stale.",
    "",
    "/** packages/catalog/src files (path relative to src) → their text, for the registry export (E7). */",
    "export const CATALOG_SOURCES: Readonly<Record<string, string>> = {",
    ...Object.entries(sources).map(([p, text]) => `  ${JSON.stringify(p)}: ${JSON.stringify(text)},`),
    "};",
    "",
    "/** The catalog's npm dependency ranges (dependencies and devDependencies), for registry items' `dependencies`. */",
    "export const CATALOG_DEPENDENCIES: Readonly<Record<string, string>> = {",
    ...Object.entries(deps).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`),
    "};",
    "",
  ];
  return L.join("\n");
}

/** The vendored stylesheets the current sources.gen.ts carries, as a fallback for a checkout without node_modules. */
export async function currentVendored(file = outFile): Promise<Record<string, string>> {
  if (!existsSync(file)) return {};
  try {
    const mod = (await import(file)) as { CATALOG_SOURCES?: Record<string, string> };
    return Object.fromEntries(Object.entries(mod.CATALOG_SOURCES ?? {}).filter(([k]) => k.startsWith("vendor/")));
  } catch {
    return {};
  }
}

if (import.meta.main) {
  const fallback = await currentVendored();
  const next = render({ fallback });
  let current = "";
  try {
    current = readFileSync(outFile, "utf8");
  } catch {
    /* first run */
  }
  if (process.argv.includes("--check")) {
    if (current !== next) {
      console.error(`${relative(process.cwd(), outFile)} is stale: run \`bun run registry:sources\`.`);
      process.exit(1);
    }
    console.log(`${relative(process.cwd(), outFile)} is current.`);
  } else if (current === next) {
    console.log(`${relative(process.cwd(), outFile)} unchanged.`);
  } else {
    writeFileSync(outFile, next);
    console.log(`wrote ${relative(process.cwd(), outFile)} (${Object.keys(collectSources({ fallback })).length} files).`);
  }
}
