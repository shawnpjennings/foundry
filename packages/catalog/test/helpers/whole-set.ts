// Shared by the whole-set tests (decision 15: "the approved install set, checked name by name").
// For one snapshot name: the catalog entry that installs it (@foundry/catalog's `catalog`, CONTRACT § Catalog), the
// file it installed under packages/catalog/src/components, and its item in the registry export (exportRegistry, one
// design/registry/<catalog name>.json per entry, E7) for each preset. Every miss is reported by name.
import { existsSync } from "node:fs";
import { join } from "node:path";

export const root = join(import.meta.dir, "..", "..", "..", "..");
const catalogMod = (await import("../../src/index.ts")) as { catalog: CatalogEntry[] };
const engineMod = (await import("../../../engine/src/index.ts")) as { presets: Record<string, unknown>; exportRegistry: (b: unknown) => Record<string, string> };

export interface CatalogEntry { name: string; family: string; source: string; license: string; path?: string }
export const catalog: CatalogEntry[] = catalogMod.catalog;
export const PRESETS = ["neutral", "rawblock", "voicebox"] as const;

/** The registry export of every preset (computed once). */
export const exports: Record<string, Record<string, string>> = Object.fromEntries(PRESETS.map((p) => [p, engineMod.exportRegistry(engineMod.presets[p])]));

/** The catalog entry of `source` named `name` or `<prefix>-<name>` (the name shadcn core already has). */
export function entryFor(source: string, name: string, prefix?: string): CatalogEntry | undefined {
  return catalog.find((e) => e.source === source && (e.name === name || (prefix !== undefined && e.name === `${prefix}-${name}`)));
}

/** Where an entry's file is (core: components/ui/<name>.tsx; others: components/<path>). */
export const fileOf = (e: CatalogEntry) => join(root, "packages", "catalog", "src", "components", e.path ?? `ui/${e.name}.tsx`);

/** The export's item for an entry in one preset, parsed; undefined when the export has no such file. */
export function exportItem(preset: string, catalogName: string): { name: string; files?: { path: string; content?: string }[] } | undefined {
  const t = exports[preset]?.[`design/registry/${catalogName}.json`];
  return typeof t === "string" ? JSON.parse(t) : undefined;
}

/**
 * Check every name: in the catalog (from `source`), its file on disk, and its item in each preset's export with at
 * least one file. Returns one failure line per miss, naming the name; [] when every name is there.
 */
export function wholeSetFailures(source: string, names: readonly string[], opts: { prefix?: string; catalogNames?: (n: string) => string[] } = {}): string[] {
  const bad: string[] = [];
  for (const n of names) {
    const wanted = opts.catalogNames ? opts.catalogNames(n) : [n];
    if (!wanted.length) { bad.push(`${n}: no catalog name to look for (no row in the map)`); continue; }
    for (const w of wanted) {
      const e = opts.catalogNames ? catalog.find((x) => x.source === source && x.name === w) : entryFor(source, w, opts.prefix);
      if (!e) { bad.push(`${n}: not in the catalog (source ${source}${opts.prefix ? `, as ${w} or ${opts.prefix}-${w}` : `, as ${w}`})`); continue; }
      if (!existsSync(fileOf(e))) bad.push(`${n}: catalog entry ${e.name} has no file at ${fileOf(e).slice(root.length + 1)}`);
      for (const p of PRESETS) {
        const item = exportItem(p, e.name);
        if (!item) bad.push(`${n}: no design/registry/${e.name}.json in the ${p} export`);
        else if (!item.files?.length) bad.push(`${n}: design/registry/${e.name}.json (${p}) ships no files`);
      }
    }
  }
  return bad;
}
