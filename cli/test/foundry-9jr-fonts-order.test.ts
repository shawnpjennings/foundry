// foundry-9jr — the scratch project imports design/fonts.css before Tailwind, so the bundle's
// Google Fonts @imports are honoured (an @import after any other rule is dropped by CSS).
// CODE PASS: in E10's scratch project, document.fonts reports the bundle's heading and body families
// as loaded for each preset (test 2), and a production build keeps the font @imports first (test 3,
// the check that fails with the old order).
// Written 2026-09-30. A wrong test is a question for the owner, not an edit.
//
// Network: npm registry, the shadcn CLI, fonts.googleapis.com (test 2 builds three scratch projects; test 3 reuses them).
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { buildScratch, scaffold, type Scratch } from "../../e2e/helpers/scratch.ts";
import { withPage } from "../../e2e/helpers/browser.ts";
import { tokenFamily } from "../../e2e/helpers/proof.ts";
import { sh } from "./helpers/cli.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const built: Scratch[] = [];

// Removing three scratch projects (node_modules and all) takes 7-10 s, past bun's 5 s hook default (foundry-9t4, the owner
// 2026-10-16: a time limit on the hook).
afterAll(() => {
  for (const s of built) {
    s.stop();
    rmSync(s.dir, { recursive: true, force: true });
  }
}, 120_000);

describe("foundry-9jr fonts before tailwind", () => {
  test("1. the scratch index.css imports design/fonts.css first, before @import \"tailwindcss\"", () => {
    const dir = mkdtempSync(join(tmpdir(), "foundry-9jr-"));
    try {
      scaffold(dir);
      const css = readFileSync(join(dir, "src/index.css"), "utf8");
      const imports = css.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("@import"));
      expect(imports[0], "first @import").toBe('@import "../design/fonts.css";');
      const at = (x: string) => imports.findIndex((l) => l.includes(x));
      expect(at('"tailwindcss"'), "tailwindcss imported").toBeGreaterThan(0);
      expect(at("design/fonts.css"), "fonts.css before tailwindcss").toBeLessThan(at('"tailwindcss"'));
      // nothing but comments and @imports precede the font @imports
      const beforeFonts = css.slice(0, css.indexOf('@import "../design/fonts.css"')).replace(/\/\*[\s\S]*?\*\//g, "").trim();
      expect(beforeFonts, "rules before the fonts import").toBe("");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("2. [network] each preset: the bundle's heading and body families are loaded (document.fonts)", async () => {
    const missing: string[] = [];
    for (const p of PRESETS) {
      const s = await buildScratch(p);
      built.push(s);
      const b = JSON.parse(readFileSync(s.bundleFile, "utf8"));
      const families = [...new Set([tokenFamily(b.tokens["font-heading"]), tokenFamily(b.tokens["font-body"])])];
      await withPage(async (page) => {
        await page.goto(s.url);
        await page.locator("#proof-h1").waitFor({ state: "visible", timeout: 30_000 });
        await page.locator("#proof-body").waitFor({ state: "visible", timeout: 30_000 });
        for (const fam of families) {
          const loaded = async () =>
            page.evaluate(async (f) => {
              await document.fonts.ready;
              return Array.from(document.fonts).some((ff) => ff.family.replace(/^["']|["']$/g, "") === f && ff.status === "loaded");
            }, fam);
          const t0 = Date.now();
          let ok = await loaded();
          while (!ok && Date.now() - t0 < 20_000) {
            await page.waitForTimeout(250);
            ok = await loaded();
          }
          if (!ok) {
            const seen = await page.evaluate(() => Array.from(document.fonts).map((ff) => `${ff.family} ${ff.weight} ${ff.status}`));
            missing.push(`${p}: ${fam} not loaded (document.fonts: ${seen.join("; ") || "empty"})`);
          }
        }
      });
    }
    expect(missing).toEqual([]);
  }, 30 * 60_000);

  // The dev server happens to load the fonts whatever the import order; a production build is where
  // an @import after Tailwind's rules is dropped. Checked on the projects test 2 built.
  test("3. [network] each preset: `vite build` of the scratch project starts its CSS with the bundle's font @imports", () => {
    expect(built.length, "test 2 built the scratch projects").toBe(PRESETS.length);
    const bad: string[] = [];
    for (const s of built) {
      const b = JSON.parse(readFileSync(s.bundleFile, "utf8"));
      const r = sh(["npx", "vite", "build", "--outDir", "dist-9jr"], { cwd: s.dir, timeoutMs: 600_000 });
      expect(r.code, `vite build in ${s.dir}\n${r.out.slice(-2000)}`).toBe(0);
      const assets = join(s.dir, "dist-9jr", "assets");
      const css = readdirSync(assets).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(assets, f), "utf8")).join("\n");
      const lead = css.match(/^(?:\s|\/\*[\s\S]*?\*\/|@charset[^;]*;|@import[^;]*;)*/)?.[0] ?? "";
      for (const fam of new Set([tokenFamily(b.tokens["font-heading"]), tokenFamily(b.tokens["font-body"])])) {
        if (!lead.includes(`family=${fam.replace(/ /g, "+")}`)) bad.push(`${basename(s.dir)}: no leading @import for ${fam} (CSS starts: ${css.slice(0, 160)})`);
      }
    }
    expect(bad).toEqual([]);
  }, 30 * 60_000);
});
