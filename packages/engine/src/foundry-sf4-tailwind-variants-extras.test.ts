// Builder's regression tests for foundry-sf4 (found by the V2 agent runs, 2026-09-30), beside the code. The locked
// oracle (packages/engine/test/foundry-7v8-emitters.test.ts, cli/test/foundry-3ni-export-proof.test.ts) did not
// catch it: design/tailwind.css lacked the data-horizontal / data-vertical variants shadcn's components are written
// against, so the installed separator, slider track and tab indicator rendered at 0px in a clean project. These pin,
// without network:
//   - tailwind.css declares shadcn's data-* variants with shadcn's own definitions (shadcn/tailwind.css, the file
//     the studio's catalog imports), as one-line statements;
//   - every bare `data-<name>:` variant in the exported registry sources is either declared there or a presence
//     test Tailwind's own variant covers (a new one fails here, to be looked at);
//   - the heading sizes text-h1 … text-h4 sit on the type scale (DESIGN.md's h1 … h4) and HANDOFF.md says so.
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { typeStep } from "./designmd/export.ts";
import { SHADCN_DATA_VARIANTS, TAILWIND_HEADING_LADDER } from "./export/css.ts";
import { exportFiles } from "./export/files.ts";
import { presets } from "./presets/index.ts";
import { exportRegistry } from "./registry/index.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
/** Bare data-* variants that test only that Base UI (or the component) set the attribute: Tailwind's own variant. */
const PRESENCE_VARIANTS = ["data-inset", "data-popup-open", "data-highlighted", "data-placeholder"];

/** `(&:where(a, b))` → ["a", "b"]: the selectors inside a statement's :where(). */
function whereList(sel: string): string[] {
  const m = /^&:where\((.*)\)$/.exec(sel.trim());
  if (!m) throw new Error(`not a :where() variant: ${sel}`);
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of m[1]!) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}

describe("foundry-sf4 — tailwind.css variants and heading sizes (builder)", () => {
  test("tailwind.css declares shadcn's data-* variants as one-line statements; horizontal / vertical test data-orientation", () => {
    for (const p of PRESETS) {
      const css = exportFiles(presets[p])["design/tailwind.css"]!;
      for (const [name, sel] of SHADCN_DATA_VARIANTS) expect(css).toContain(`@custom-variant ${name} (${sel});`);
      expect(css).toContain('@custom-variant data-horizontal (&:where([data-orientation="horizontal"]));');
      expect(css).toContain('@custom-variant data-vertical (&:where([data-orientation="vertical"]));');
      // no block-form rule: E4's "no selector needs a data-* attribute" reads rules, and these are statements
      expect(css.replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/@custom-variant[^;{]*\{/);
    }
  });

  test("the definitions are shadcn's own (shadcn/tailwind.css, the file the studio's catalog imports)", () => {
    const file = join(import.meta.dir, "..", "..", "catalog", "node_modules", "shadcn", "dist", "tailwind.css");
    expect(existsSync(file)).toBe(true);
    const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const theirs = new Map<string, string[]>();
    for (const m of src.matchAll(/@custom-variant\s+([\w-]+)\s*\{([\s\S]*?)\{\s*@slot;\s*\}\s*\}/g))
      theirs.set(m[1]!, m[2]!.split(/,(?![^(\[]*[)\]])/).map((s) => s.trim().replace(/^&:where\((.*)\)$/, "$1")));
    expect([...theirs.keys()].sort()).toEqual(SHADCN_DATA_VARIANTS.map(([n]) => n).sort());
    for (const [name, sel] of SHADCN_DATA_VARIANTS) expect({ name, sel: whereList(sel) }).toEqual({ name, sel: theirs.get(name)! });
  });

  test("every bare data-* variant in the exported sources is declared or a presence test", () => {
    const declared = new Set(SHADCN_DATA_VARIANTS.map(([n]) => n));
    const used = new Set<string>();
    const files = exportRegistry(presets.rawblock);
    for (const [path, text] of Object.entries(files)) {
      if (path.endsWith("registry.json")) continue;
      for (const f of JSON.parse(text).files ?? [])
        for (const m of String(f.content).matchAll(/(?:^|[\s"'`:-])(data-[a-z][a-z0-9-]*)(?:\/[\w-]+)?:/g)) used.add(m[1]!);
    }
    expect(used.has("data-horizontal") && used.has("data-vertical")).toBe(true);
    expect([...used].filter((v) => !declared.has(v) && !PRESENCE_VARIANTS.includes(v)).sort()).toEqual([]);
  });

  test("text-h1 … text-h4 are font-size-base × type-ratio⁴ … ¹, DESIGN.md's h1 … h4, with line heights; HANDOFF.md names them", () => {
    expect(TAILWIND_HEADING_LADDER.map(([n, step]) => [n, step])).toEqual([["h1", 4], ["h2", 3], ["h3", 2], ["h4", 1]]);
    for (const p of PRESETS) {
      const b = presets[p];
      const files = exportFiles(b);
      const css = files["design/tailwind.css"]!;
      const md = files["design/DESIGN.md"]!;
      for (const [n, step, lh] of TAILWIND_HEADING_LADDER) {
        expect(css).toContain(`  --text-${n}: calc(var(--font-size-base)${" * var(--type-ratio)".repeat(step)});`);
        expect(css).toContain(`  --text-${n}--line-height: ${lh};`);
        // the same size DESIGN.md's typography level carries
        const level = new RegExp(`\\n  ${n}:\\n(?:    .*\\n)*?    fontSize: ([^\\n]+)`).exec(md);
        expect({ p, n, size: level?.[1]?.replace(/["']/g, "") }).toEqual({ p, n, size: typeStep(b, step)! });
      }
      expect(files["design/theme.css"]).toContain("--type-ratio:");
      const handoff = files["design/HANDOFF.md"]!;
      for (const n of ["text-h1", "text-h4", "data-horizontal:", "data-vertical:"]) expect(handoff).toContain(n);
    }
  });
});
