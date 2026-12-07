// Builder's regression tests for E7 (foundry-g3a), beside the code: the locked oracle
// (packages/engine/test/foundry-g3a-registry.test.ts) stays as T0 wrote it. These pin what the oracle does not:
// the embedded catalog sources are current, the compiled table rules reproduce styleFor's cascade for every
// family and state, the studio's overrides are all carried, every exported file is free of Foundry imports and
// attributes, and the export is deterministic. No network.
import { describe, expect, test } from "bun:test";
import { CATALOG } from "./catalog-list.ts";
import { FAMILIES, STATES, cssValue, styleFor, type State } from "./interaction.ts";
import { presets } from "./presets/index.ts";
import { familyRules, overrideRules } from "./registry/css.ts";
import { render } from "./registry/gen-sources.ts";
import { exportRegistry, fileClosure, mainFile } from "./registry/index.ts";
import { CATALOG_SOURCES } from "./registry/sources.gen.ts";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;

/**
 * foundry-t14 (2026-10-10): the tests below that export the whole catalog get a stated
 * timeout instead of bun's 5 s default. Bead AC: "id-named test: packages/engine/src/foundry-g3a-registry-extras.test.ts
 * passes 3 runs in a row with host load at or above 6 (the export check given a timeout that fits the whole-catalog
 * export, or the export made faster)". Measured on this host (6 cores) at HEAD 8622fab: the export check (exportRegistry
 * over ~900 catalog sources, twice per preset) 4.79 s at load 0.8 (and 5.48 s, a timeout, in the run before); 11.8 s and
 * 12.7 s at load 6.1-9.6 (seven busy loops beside it). The icon-library check (one export) 0.58 s quiet, 1.4-1.8 s at
 * load 6.1-9.6. 60 s is about 5x the worst measured, so load cannot time it out while a real hang still fails.
 */
const WHOLE_EXPORT_TIMEOUT_MS = 60_000;

describe("E7 foundry-g3a registry export — builder checks", () => {
  test("sources.gen.ts matches packages/catalog (run `bun run registry:sources` after a catalog change)", () => {
    const current = readFileSync(join(import.meta.dir, "registry", "sources.gen.ts"), "utf8");
    expect(current === render(), "sources.gen.ts is stale").toBe(true);
  });

  test("every catalog component's files resolve from the embedded sources", () => {
    for (const c of CATALOG) expect(fileClosure(mainFile(c)).length, c.name).toBeGreaterThan(0);
  });

  test("the compiled rules reproduce styleFor for every family, state and preset (default rule, then the state's)", () => {
    for (const p of PRESETS) {
      const b = presets[p];
      for (const family of FAMILIES) {
        const rules = familyRules(b.variants, family);
        const at = (state: State) =>
          rules.find(([sel]) => (state === "default" ? !sel.includes(":where(") : sel.includes(":where(") && stateOf(sel) === state))?.[1] ?? {};
        for (const state of STATES) {
          const want = Object.fromEntries(Object.entries(styleFor(b.variants, family, state).style).map(([k, v]) => [k === "mark-color" ? "--mark-color" : k, cssValue(v)]));
          const got = state === "default" ? { ...at("default") } : { ...at("default"), ...at(state) };
          expect({ p, family, state, got }).toEqual({ p, family, state, got: want });
        }
      }
    }
  });

  test("the studio's per-state overrides (lib/interaction-css.ts OVERRIDES) are all exported", () => {
    const src = CATALOG_SOURCES["lib/interaction-css.ts"]!;
    const block = src.slice(src.indexOf("const OVERRIDES"), src.indexOf("];", src.indexOf("const OVERRIDES")));
    expect((block.match(/`\/\*/g) ?? []).length).toBe(overrideRules().length);
  });

  test("exported files carry no Foundry import or attribute; item CSS never selects on data-*; output is deterministic", () => {
    for (const p of PRESETS) {
      const a = exportRegistry(presets[p]);
      expect(exportRegistry(presets[p])).toEqual(a);
      for (const [path, text] of Object.entries(a)) {
        if (path.endsWith("registry.json")) continue;
        const item = JSON.parse(text);
        expect(JSON.stringify(item.css ?? {}), `${p} ${path} css`).not.toContain("[data-");
        for (const f of item.files ?? []) {
          const code = String(f.content).replace(/^\s*\/\/.*$/gm, "");
          expect(code, `${p} ${path} ${f.path}`).not.toMatch(/@foundry\/|data-foundry|data-force-state|\sdata-family=|"data-family"\s*:/);
        }
      }
    }
  }, WHOLE_EXPORT_TIMEOUT_MS);

  test("the studio's dependency scanner (apps/studio/vite.config.ts sourceDeps) finds no bare import in engine text but yaml", () => {
    // Same regexes as the studio's config: it pre-bundles every bare specifier it reads in packages/engine/src, so an
    // import statement inside a generated source string (the proof page, an error message) would become a studio dep.
    const STATIC_IMPORT = /(?:^|[\s;])(?:import|export)\s+(type\s+)?(?:[^;"'()]*?\s+from\s*)?["']([^"'\s]+)["']/gm;
    const DYNAMIC_IMPORT = /\bimport\s*\(\s*["']([^"'\s]+)["']\s*\)/g;
    const found = new Set<string>();
    const dir = import.meta.dir;
    const files = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.(test|d)\.tsx?$/.test(f));
    for (const f of files) {
      const code = readFileSync(join(dir, f), "utf8");
      const specs = [...[...code.matchAll(STATIC_IMPORT)].filter((m) => !m[1]).map((m) => m[2]!), ...[...code.matchAll(DYNAMIC_IMPORT)].map((m) => m[1]!)];
      for (const s of specs) if (!/^[./]/.test(s) && !s.includes(":") && !s.startsWith("@foundry/") && !/\.(css|svg)$/.test(s)) found.add(`${f}: ${s}`);
    }
    expect([...found].filter((x) => !/: yaml$/.test(x))).toEqual([]);
  });

  test("with icon library none, decorative icons are hidden in the exported source", () => {
    const b = { ...presets.neutral, icons: { library: "none" as const } };
    const empty = JSON.parse(exportRegistry(b)["design/registry/breadcrumb.json"]!);
    const src = empty.files.map((f: { content: string }) => f.content).join("\n");
    expect(src).toMatch(/\shidden[\s/>]/);
  }, WHOLE_EXPORT_TIMEOUT_MS);
});

/** The state a compiled selector drives, from its :where() list. */
function stateOf(sel: string): State | undefined {
  if (sel.includes(":hover")) return "hover";
  if (sel.includes(":active")) return "active";
  if (sel.includes(":focus-visible")) return "focus";
  if (sel.includes(":disabled")) return "disabled";
  if (sel.includes("aria-pressed")) return "selected";
  return undefined;
}
