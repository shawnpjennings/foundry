// foundry-4q4 — `foundry add` installs each of Kibo UI's 12 other Radix items in the Base UI flavor, from Foundry's
// named port (CODE PASS).
// Codifies the acceptance criteria of foundry-4q4:
//   CODE PASS — id-named test: foundry add of each of the 12 (banner, choicebox, code-block, combobox, deck,
//               dialog-stack, image-crop, mini-calendar, rating, reel, relative-time, theme-switcher) in a throwaway copy
//               reports a flavor line starting 'Base UI' with no 'Radix', exits 0, and its installed files pass discipline
//   1. Each has a named port at packages/catalog/registries/kibo/ports/<name>.json built by build-ports.ts from the
//      catalog's ported files; build-ports.ts --check passes.
// Numbered item 1 is not a human act: it is tested here too (the port file per name, its files the catalog folder's,
// and `bun packages/catalog/registries/build-ports.ts --check` exits 0).
//
// 2026-10-10. decision 31 (2026-10-10): "port all 12. Each of
// the 12 Kibo items that import radix-ui upstream gets a named port from the catalog's already-ported source
// (build-ports.ts), so `foundry add` installs every Kibo item in the Base UI flavor. Whole set, by name." The 12 are
// named here, in the bead's order; color-picker (the 13th, decision 28) is foundry-o3f's test.
//
// One throwaway copy of the checkout (cli/test/helpers/throwaway.ts, as foundry-o3f's test does for color-picker), with
// the catalog's own folder of each of the 12 removed first (packages/catalog/src/components/kibo-ui/<name>/, committed in
// the copy): with a folder in place an add meets the item's files and installs nothing. Per item, in the bead's order:
// `foundry add @kibo-ui/<name> --root <copy>` as a person runs it, plain (no --patch). Then: exit 0; the report block
// (E9 AC 5); its `flavor:` starts "Base UI", names Foundry's named port and has no "Radix"; the installed files are
// exactly the catalog folder's files (same paths), each byte-identical to the checkout's own; the discipline script (the
// one foundry add runs) finds nothing in them. The real repo is never touched.
//
// Network: `foundry add` reads the upstream item at www.kibo-ui.com (to report what it replaces) and runs the shadcn CLI.
// Run on HEAD 8622fab at this batch: 12/12 plain exit 0, flavor "Base UI (Foundry's named port of @kibo-ui/<name>, …)",
// 0 findings, files identical; build-ports.ts --check exit 0.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { reaper } from "../../e2e/helpers/scratch.ts";
import { root, sh } from "./helpers/cli.ts";
import { ADD_TIMEOUT, addInto, disciplineOf, installedPaths, removeAll, reportBlock, throwawayCopy } from "./helpers/throwaway.ts";

/** The 12, by name (the bead's list; decision 31). */
const NAMES = [
  "banner", "choicebox", "code-block", "combobox", "deck", "dialog-stack",
  "image-crop", "mini-calendar", "rating", "reel", "relative-time", "theme-switcher",
] as const;

const folder = (name: string) => `packages/catalog/src/components/kibo-ui/${name}`;
const portFile = (name: string) => join(root, "packages", "catalog", "registries", "kibo", "ports", `${name}.json`);

/** Every file under a folder of the checkout, repo-relative, "/"-separated. */
function filesUnder(rel: string): string[] {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  const abs = join(root, rel);
  return existsSync(abs) ? walk(abs).map((f) => relative(root, f).split(sep).join("/")).sort() : [];
}

const watch = reaper("4q4");
const copies: string[] = [];
let copy = "";

describe("foundry-4q4 1. the 12 named ports exist and build-ports.ts --check passes", () => {
  test("each of the 12 has packages/catalog/registries/kibo/ports/<name>.json, shipping exactly its catalog folder's files", () => {
    const bad: string[] = [];
    for (const name of NAMES) {
      const file = portFile(name);
      if (!existsSync(file)) { bad.push(`${name}: no ${relative(root, file)}`); continue; }
      const item = JSON.parse(readFileSync(file, "utf8")) as { name: string; files: { target?: string; path: string }[] };
      if (item.name !== name) bad.push(`${name}: the port item is named "${item.name}"`);
      // Each port file keeps its catalog path as its target (`~/src/…` under packages/catalog).
      const targets = item.files.map((f) => `packages/catalog/${String(f.target ?? "").replace(/^~\//, "")}`).sort();
      const catalog = filesUnder(folder(name));
      if (!catalog.length) bad.push(`${name}: the catalog has no ${folder(name)}/`);
      if (JSON.stringify(targets) !== JSON.stringify(catalog)) bad.push(`${name}: the port ships ${targets.join(", ")}; the catalog folder holds ${catalog.join(", ")}`);
    }
    expect(bad).toEqual([]);
  });

  test("bun packages/catalog/registries/build-ports.ts --check exits 0 (every port is current with the catalog's files)", () => {
    const r = sh(["bun", join(root, "packages", "catalog", "registries", "build-ports.ts"), "--check"], { cwd: root, timeoutMs: 120_000 });
    expect(r.code, r.out.slice(-3000)).toBe(0);
  }, 150_000);
});

describe("[network] foundry-4q4 CODE PASS: foundry add of each of Kibo UI's 12 other Radix items installs Foundry's Base UI port", () => {
  beforeAll(() => {
    copy = throwawayCopy("4q4", { remove: NAMES.map(folder), track: watch.track });
    copies.push(copy);
  }, 10 * 60_000);

  afterAll(() => {
    removeAll(copies);
    watch.done();
  }, 2 * 60_000); // removing the copy (node_modules included) can take longer than bun's 5 s hook default

  for (const name of NAMES) {
    test(`CODE PASS: @kibo-ui/${name}: exit 0, flavor Base UI (named port, no Radix), installed files are the catalog's and pass discipline`, () => {
      const address = `@kibo-ui/${name}`;
      expect(existsSync(join(copy, folder(name))), `${folder(name)} was removed from the copy first`).toBe(false);
      const r = addInto(copy, [address]);
      const run = `foundry add ${address}: exit ${r.code}\n${r.out.slice(-3000)}`;
      expect(r.code, run).toBe(0);
      const block = reportBlock(r.stdout);
      expect(block, `${name}: the report block\n${run}`).not.toBeNull();
      console.log(`foundry-4q4: ${name}: exit ${r.code}; flavor: ${block!.flavor}`);
      expect(block!.flavor, `${name}: flavor`).toMatch(/^Base UI/);
      expect(block!.flavor, `${name}: flavor`).toMatch(/named port/i);
      expect(block!.flavor, `${name}: flavor`).not.toMatch(/Radix/i);

      const files = installedPaths(copy, block!.installed);
      const rel = files.map((f) => relative(copy, f).split(sep).join("/")).sort();
      expect(rel, `${name}: installed files vs the catalog folder's`).toEqual(filesUnder(folder(name)));
      for (const f of rel) {
        expect(existsSync(join(copy, f)), `${name}: ${f} exists in the copy`).toBe(true);
        const same = readFileSync(join(copy, f)).equals(readFileSync(join(root, f)));
        expect(same, `${name}: ${f} is byte-identical to the checkout's`).toBe(true);
      }
      const d = disciplineOf(copy, files);
      expect(d.findings, `${name}: discipline findings in the installed files`).toEqual([]);
      expect(d.code, `${name}: discipline exit code`).toBe(0);
    }, ADD_TIMEOUT + 60_000);
  }
});
