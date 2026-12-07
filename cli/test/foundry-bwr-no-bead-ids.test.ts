// foundry-bwr — exported registry items carry no Foundry bead id (CODE PASS).
// Codifies the acceptance criteria of foundry-bwr:
//   CODE PASS — id-named test: a clean export installed with the shadcn CLI has no 'foundry-<id>' bead reference in any
//               installed file outside design/
//   1. Provenance comments that help the user ("exported by Foundry for the theme RawBlock") may stay; the test targets
//      bead ids only.
// 2026-10-11. A bead id is `foundry-` and three lowercase letters or digits as a
// whole word (`foundry-77j`, `foundry-d16`); `foundry-code` (a Shiki theme name) and `foundry-proof` are not. Two reads:
//   1. every file content of every exported item, per preset (engine exportRegistry; fast, no network), outside design/;
//   2. [network] a clean scratch project (e2e/helpers/scratch.ts, as E10 builds it: `foundry export`, every item installed
//      with the shadcn CLI) for RawBlock, every installed file outside design/ and node_modules.
import { afterAll, describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { buildScratch, reaper } from "../../e2e/helpers/scratch.ts";
import { root } from "./helpers/cli.ts";

const BEAD_ID = /\bfoundry-[a-z0-9]{3}\b/g;
const watch = reaper("bwr");
const dirs: string[] = [];

afterAll(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
  watch.done();
}, 2 * 60_000);

function hits(text: string, where: string): string[] {
  const out: string[] = [];
  text.split("\n").forEach((l, i) => { for (const m of l.matchAll(BEAD_ID)) out.push(`${where}:${i + 1} ${m[0]}`); });
  return out;
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "design") return [];
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : statSync(p).isFile() ? [p] : [];
  });
}

describe("foundry-bwr: no bead ids in what the export ships", () => {
  test("1. every exported item's files, per preset, outside design/: no foundry-<id>", async () => {
    const { presets, PRESET_NAMES } = await import(join(root, "packages/engine/src/index.ts"));
    const { exportRegistry } = await import(join(root, "packages/engine/src/registry/index.ts"));
    const found: string[] = [];
    for (const name of PRESET_NAMES as string[]) {
      const out: Record<string, string> = exportRegistry(presets[name]);
      for (const [path, text] of Object.entries(out)) {
        if (path.endsWith("registry.json")) continue;
        for (const f of JSON.parse(text).files ?? []) {
          const target: string = f.target ?? f.path;
          if (/(^|\/)design\//.test(target)) continue;
          found.push(...hits(f.content ?? "", `${name} ${target}`));
        }
      }
    }
    console.log(`foundry-bwr: export scan: ${found.length} bead ids`);
    expect([...new Set(found)], "bead ids in exported item files").toEqual([]);
  }, 120_000);

  test("2. [network] a clean RawBlock export installed with the shadcn CLI: no foundry-<id> in any installed file outside design/", async () => {
    const s = await buildScratch("rawblock", { track: watch.track });
    dirs.push(s.dir);
    s.stop();
    // every file of the project but the preset bundle the export was made from (an input, not an installed file)
    const files = walk(s.dir).filter((f) => /\.(tsx?|jsx?|css|json|md|html)$/.test(f) && !f.endsWith(".foundry.json"));
    const found = files.flatMap((f) => hits(readFileSync(f, "utf8"), relative(s.dir, f)));
    console.log(`foundry-bwr: installed project: ${files.length} files read, ${found.length} bead ids`);
    expect(files.length, "installed files read").toBeGreaterThan(0);
    expect(found, "bead ids in installed files outside design/").toEqual([]);
  }, 30 * 60_000);
});
