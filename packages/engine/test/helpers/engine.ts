// Shared loader for the locked engine tests (T0, foundry-c7u). See e2e/helpers/CONTRACT.md.
// A missing export fails the test with a readable reason instead of "x is not a function".
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const root = join(import.meta.dir, "..", "..", "..", "..");

const mod = (await import("../../src/index.ts")) as Record<string, unknown>;
const catalogMod = (await import("../../../catalog/src/index.ts")) as Record<string, unknown>;

const strict = (m: Record<string, unknown>, pkg: string) =>
  new Proxy({} as Record<string, any>, {
    get(_t, key) {
      const v = m[key as string];
      if (v === undefined) throw new Error(`not built: ${pkg} export "${String(key)}"`);
      return v;
    },
  });

/** @foundry/engine, strict: reading an export that does not exist throws "not built". */
export const engine: any = strict(mod, "@foundry/engine");
/** @foundry/catalog, strict. */
export const catalogPkg: any = strict(catalogMod, "@foundry/catalog");

export const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
export type PresetName = (typeof PRESETS)[number];

/** Read a repo file as text. */
export const readRepo = (p: string) => readFileSync(join(root, p), "utf8");
/** Read a fixture under fixtures/design-md/. */
export const fixture = (name: string) => readRepo(`fixtures/design-md/${name}`);

/** Normalise a colour for comparison: lower-case, trimmed, #rgb expanded. Non-hex values pass through lower-cased. */
export const hex = (v: unknown) => {
  const s = String(v).trim().toLowerCase();
  const m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(s);
  return m ? `#${m[1]}${m[1]}${m[2]}${m[2]}${m[3]}${m[3]}` : s;
};

/** Deep clone through JSON (bundles are plain data). */
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
