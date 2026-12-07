// E3 — DESIGN.md exporter and round-trip (foundry-bfs)
// Codifies the acceptance spec § E3 — DESIGN.md exporter and round-trip (P0).
// Locked test: a wrong test is a question for the owner, not an edit.
// 2026-09-29: the block is `foundry`; AC 8 (the Agent Prompt Guide explains it) added.
//
// API per e2e/helpers/CONTRACT.md: exportDesignMd(bundle, { includeUnset? }) and importDesignMd(text).
// CODE PASS (`bun test packages/engine/test/*foundry-bfs*.test.ts`) is this file passing.
//
// Spec order (AC 3) is the Google DESIGN.md spec as pinned (@google/design.md@0.3.0, its
// spec-config.yaml `sections` and spec.md "Section Order"): Overview (alias "Brand & Style"),
// Colors, Typography, Layout (alias "Layout & Spacing"), Elevation & Depth (alias "Elevation"),
// Shapes, Components, Do's and Don'ts. Foundry adds `## Agent Prompt Guide` after every other
// section and before any `## Changelog` (PRD R5), as the repo's own DESIGN.md does.
//
// Foundry block key names (AC 6, T0; renamed from `x-foundry`): the block's keys are named after the Bundle fields —
// `dark`, `variants`, `sidebar`, `header`, `components`; the token values (border widths and
// shadows included) are found by token key anywhere inside the block.
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PRESETS, engine, fixture, hex } from "./helpers/engine.ts";

const CANON = ["Overview", "Colors", "Typography", "Layout", "Elevation & Depth", "Shapes", "Components", "Do's and Don'ts"];
const ALIAS: Record<string, string> = { "Brand & Style": "Overview", "Layout & Spacing": "Layout", Elevation: "Elevation & Depth" };
const APG = "Agent Prompt Guide";
const CHANGELOG = "Changelog";

const exp = (b: any, opts?: any): string => (opts ? engine.exportDesignMd(b, opts) : engine.exportDesignMd(b));
const imp = (text: string) => engine.importDesignMd(text) as { bundle?: any; report: any };

const afterFrontMatter = (text: string) => {
  if (!text.startsWith("---\n")) return text;
  const end = text.indexOf("\n---\n", 4);
  return end < 0 ? text : text.slice(end + 5);
};

/** `## ` sections in order (fenced code respected); body without trailing blank / `---` lines. */
function sections(text: string): { heading: string; text: string }[] {
  const out: { heading: string; lines: string[] }[] = [];
  let fence = false;
  for (const line of afterFrontMatter(text).split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^## /.test(line)) {
      out.push({ heading: line.slice(3).trim(), lines: [] });
      continue;
    }
    out[out.length - 1]?.lines.push(line);
  }
  return out.map(({ heading, lines }) => {
    const l = [...lines];
    while (l.length && l[0]!.trim() === "") l.shift();
    while (l.length && (l[l.length - 1]!.trim() === "" || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l[l.length - 1]!))) l.pop();
    return { heading, text: l.join("\n") };
  });
}

/** Where the exported headings break AC 3's order ([] = in order). */
function orderProblems(md: string): string[] {
  const hs = sections(md).map((s) => s.heading);
  const p: string[] = [];
  const canonIdx = (h: string) => CANON.indexOf(ALIAS[h] ?? h);
  const known = hs.map((h, i) => ({ h, i, c: canonIdx(h) })).filter((x) => x.c >= 0);
  const unknown = hs.map((h, i) => ({ h, i })).filter((x) => canonIdx(x.h) < 0 && x.h !== APG && x.h !== CHANGELOG);
  for (let k = 1; k < known.length; k++)
    if (known[k]!.c <= known[k - 1]!.c) p.push(`"${known[k]!.h}" comes after "${known[k - 1]!.h}" (spec order: ${CANON.join(", ")})`);
  const lastKnown = Math.max(-1, ...known.map((x) => x.i));
  for (const u of unknown) if (u.i < lastKnown) p.push(`unknown section "${u.h}" comes before spec section "${hs[lastKnown]}"`);
  const apg = hs.map((h, i) => (h === APG ? i : -1)).filter((i) => i >= 0);
  if (apg.length !== 1) p.push(`expected exactly one "## ${APG}", found ${apg.length}`);
  const cl = hs.map((h, i) => (h === CHANGELOG ? i : -1)).filter((i) => i >= 0);
  const end = cl.length ? cl[0]! : hs.length;
  if (apg.length === 1 && apg[0] !== end - 1) p.push(`"## ${APG}" is not the last section before any changelog (headings: ${hs.join(" | ")})`);
  if (cl.length && cl[0] !== hs.length - 1) p.push(`"## ${CHANGELOG}" is not last`);
  return p;
}

/** YAML front matter of an exported DESIGN.md, parsed. */
function frontMatter(md: string): any {
  expect(md.startsWith("---\n")).toBe(true);
  const end = md.indexOf("\n---\n", 4);
  expect(end).toBeGreaterThan(0);
  return (Bun as any).YAML.parse(md.slice(4, end));
}

/** Every value stored under `key` anywhere inside `obj`. */
function findKey(obj: any, key: string, out: unknown[] = []): unknown[] {
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (k === key) out.push(v);
      findKey(v, key, out);
    }
  }
  return out;
}

/** Scalar equality across YAML typing ("0.35" vs 0.35). */
const same = (a: unknown, b: unknown) => {
  const x = String(a).trim().toLowerCase();
  const y = String(b).trim().toLowerCase();
  return x === y || (x !== "" && y !== "" && !Number.isNaN(Number(x)) && Number(x) === Number(y));
};

const tmpDirs: string[] = [];
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

describe("E3 foundry-bfs — DESIGN.md exporter and round-trip", () => {
  test("1. for each preset, import(export(bundle)) deep-equals bundle", () => {
    for (const name of PRESETS) {
      const b = engine.presets[name];
      const r = imp(exp(b));
      expect(r.report.errors).toEqual([]);
      expect(r.bundle, `preset ${name}`).toEqual(b);
    }
  });

  test("2. export(import(export(bundle))) is byte-identical to export(bundle)", () => {
    for (const name of PRESETS) {
      const once = exp(engine.presets[name]);
      const twice = exp(imp(once).bundle);
      expect(twice, `preset ${name}`).toBe(once);
    }
  });

  test("3. sections in spec order; unknown source sections kept after them in source order; Agent Prompt Guide last before any changelog", () => {
    for (const name of PRESETS) expect(orderProblems(exp(engine.presets[name])), `preset ${name}`).toEqual([]);
    for (const f of ["rawblock.DESIGN.md", "voicebox.DESIGN.md"]) {
      const r = imp(fixture(f));
      expect(r.report.errors).toEqual([]);
      expect(orderProblems(exp(r.bundle)), `export(import(${f}))`).toEqual([]);
    }
    // Synthetic source: spec sections out of order, two unknown sections, a changelog at the end.
    const src = [
      "# Synthetic", "",
      "## Iconography", "", "Icons are outlined, 1.5px stroke.", "",
      "## Colors", "", "- **Background** (#FFFFFF): page.", "- **Foreground** (#111111): text.", "- **Primary** (#2244AA): actions.", "",
      "## Overview", "", "A synthetic system used to test section order.", "",
      "## Motion", "", "Nothing moves longer than 150ms.", "",
      "## Do's and Don'ts", "", "1. **Do** keep it plain.", "",
      "## Changelog", "", "- 2026-09-29 — created for the E3 order test.", "",
    ].join("\n");
    const r = imp(src);
    expect(r.report.errors).toEqual([]);
    const out = exp(r.bundle);
    expect(orderProblems(out)).toEqual([]);
    const hs = sections(out).map((s) => s.heading);
    for (const h of ["Overview", "Colors", "Do's and Don'ts", "Iconography", "Motion", APG, CHANGELOG]) expect(hs).toContain(h);
    expect(hs.indexOf("Iconography")).toBeLessThan(hs.indexOf("Motion"));
    expect(hs.indexOf("Iconography")).toBeGreaterThan(hs.indexOf("Do's and Don'ts"));
    expect(hs.indexOf(APG)).toBe(hs.indexOf(CHANGELOG) - 1);
    expect(hs.indexOf(CHANGELOG)).toBe(hs.length - 1);
  });

  test("4. every source Overview paragraph and every Do's and Don'ts item appears verbatim in export(import(fixture))", () => {
    for (const f of ["rawblock.DESIGN.md", "voicebox.DESIGN.md"]) {
      const text = fixture(f);
      const secs = sections(text);
      const overview = secs.find((s) => s.heading === "Overview")!.text;
      const paras = overview.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p && !/^(-{3,}|\*{3,}|_{3,})$/.test(p));
      const items = secs.find((s) => s.heading === "Do's and Don'ts")!.text.split("\n")
        .map((l) => /^\d+\.\s+(.*)$/.exec(l)?.[1]).filter((x): x is string => !!x);
      expect(paras.length).toBeGreaterThan(0); // guards the test's own parse
      expect(items.length).toBe(10);
      const r = imp(text);
      expect(r.report.errors).toEqual([]);
      const out = exp(r.bundle);
      for (const p of paras) expect(out, `${f}: Overview paragraph`).toContain(p);
      for (const it of items) expect(out, `${f}: Do's and Don'ts item`).toContain(it);
    }
  });

  describe("[network] 5. @google/design.md@0.3.0 lint", () => {
    test("5. `npx -y @google/design.md@0.3.0 lint` reports 0 errors on each preset's export", () => {
      const dir = mkdtempSync(join(tmpdir(), "foundry-bfs-lint-"));
      tmpDirs.push(dir);
      for (const name of PRESETS) {
        const file = join(dir, `${name}.DESIGN.md`);
        writeFileSync(file, exp(engine.presets[name]));
        const r = Bun.spawnSync(["npx", "-y", "@google/design.md@0.3.0", "lint", file], { stdout: "pipe", stderr: "pipe", timeout: 240_000 });
        const stdout = r.stdout.toString();
        let parsed: any;
        try {
          parsed = JSON.parse(stdout);
        } catch {
          throw new Error(`lint output for ${name} is not JSON (exit ${r.exitCode}):\n${stdout}\n${r.stderr.toString()}`);
        }
        const errors = (parsed.findings ?? []).filter((x: any) => x.severity === "error");
        expect({ preset: name, errors, summaryErrors: parsed.summary?.errors, exit: r.exitCode })
          .toEqual({ preset: name, errors: [], summaryErrors: 0, exit: 0 });
      }
    }, 600_000);
  });

  test("6. front matter includes primary; foundry carries dark (only if not unset), border widths, shadows, variants, tokens, sidebar, header, components", () => {
    for (const name of PRESETS) {
      const b = engine.presets[name];
      const fm = frontMatter(exp(b));
      expect(fm.colors?.primary, `${name}: colors.primary`).toBeDefined();
      expect(hex(fm.colors.primary)).toBe(hex(b.modes.light.roles.primary));
      const fb = fm.foundry;
      expect(!!fb && typeof fb === "object", `${name}: foundry block`).toBe(true);
      for (const k of ["variants", "sidebar", "header", "components"]) expect(fb[k], `${name}: foundry.${k}`).toEqual(b[k]);
      // Tokens (border widths bw-*, shadows shadow*, and the rest) by token key.
      for (const k of ["bw-thin", "bw-default", "bw-heavy", "shadow", "shadow-sm", "shadow-md", "shadow-lg"])
        expect(Object.keys(b.tokens), `${name}: preset token ${k}`).toContain(k);
      const tokenMisses = Object.entries(b.tokens as Record<string, string>)
        .filter(([k, v]) => !findKey(fb, k).some((x) => same(x, v)))
        .map(([k, v]) => `${k}=${v}`);
      expect(tokenMisses, `${name}: tokens missing from foundry`).toEqual([]);
      if (b.modes.dark.unset) {
        expect(fb.dark, `${name}: dark is unset`).toBeUndefined();
      } else {
        expect(fb.dark, `${name}: foundry.dark`).toBeDefined();
        expect(findKey(fb.dark, "primary").some((x) => same(hex(x), hex(b.modes.dark.roles.primary)))).toBe(true);
      }
    }
    // Neutral's dark is designed, so it is exported.
    expect(engine.presets.neutral.modes.dark.unset).toBeFalsy();
  });

  test("7. a mode marked unset is absent from foundry.dark unless exported with includeUnset", () => {
    for (const name of ["rawblock", "voicebox"]) {
      const b = engine.presets[name];
      expect(b.modes.dark.unset).toBe(true);
      expect(frontMatter(exp(b)).foundry?.dark, `${name} default export`).toBeUndefined();
      const withUnset = frontMatter(exp(b, { includeUnset: true })).foundry;
      expect(withUnset?.dark, `${name} includeUnset export`).toBeDefined();
      expect(findKey(withUnset.dark, "primary").some((x) => same(hex(x), hex(b.modes.dark.roles.primary)))).toBe(true);
    }
  });

  test("8. the Agent Prompt Guide explains the foundry block: its name, that it is Foundry's extension and not part of the Google spec, and what each key holds", () => {
    // What each key holds, in plain words: the ACCEPTANCE list, one pattern per item.
    const HOLDS: [string, RegExp][] = [
      ["dark values", /\bdark\b/i],
      ["border widths", /border[ -]widths?/i],
      ["shadows", /\bshadows?\b/i],
      ["behaviors", /\bbehaviou?rs?\b/i],
      ["sidebar", /\bsidebar\b/i],
      ["header", /\bheader\b/i],
      ["component settings", /\bcomponents?\b/i],
    ];
    for (const name of PRESETS) {
      const md = exp(engine.presets[name]);
      const apg = sections(md).find((s) => s.heading === APG)?.text ?? "";
      expect(apg, `${name}: ## ${APG} has a body`).not.toBe("");
      // Its name, as it is written in the front matter.
      expect(apg, `${name}: the guide names the block \`foundry\``).toMatch(/`foundry:?`/);
      // Foundry's extension, and not part of the Google spec (a sentence naming Google with a negation).
      expect(apg, `${name}: the guide calls the block Foundry's extension`).toMatch(/\bextension\b/i);
      const sentences = apg.split(/(?<=[.!?])\s+|\n{2,}/);
      const notGoogle = sentences.some((x) => /\bGoogle\b/.test(x) && /\b(not|isn't|outside)\b/i.test(x));
      expect(notGoogle, `${name}: a sentence says the block is not part of the Google spec:\n${apg}`).toBe(true);
      for (const [what, re] of HOLDS) expect({ name, explains: what, found: re.test(apg) }).toEqual({ name, explains: what, found: true });
      // Every top-level key actually in the block is named in the guide.
      const fb = frontMatter(md).foundry ?? {};
      const bounded = (k: string) => new RegExp(`(?<![\\w-])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
      const unnamed = Object.keys(fb).filter((k) => !bounded(k).test(apg));
      expect(unnamed, `${name}: foundry keys the guide does not name`).toEqual([]);
      expect(Object.keys(fb).length, `${name}: the block has keys`).toBeGreaterThan(0);
    }
  });
});
