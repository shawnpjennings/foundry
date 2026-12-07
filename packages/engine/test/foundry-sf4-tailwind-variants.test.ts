// foundry-sf4 — design/tailwind.css declares shadcn's data-horizontal / data-vertical variants (CODE PASS, static half).
// Codifies the acceptance criteria of foundry-sf4:
//   CODE PASS — design/tailwind.css declares the data-horizontal and data-vertical custom variants; in E10's scratch
//   project a separator, slider track and tab indicator have non-zero size for every preset; foundry-7v8 +
//   foundry-3ni tests stay green.
//   1. Heading utilities decision recorded (emit or document).
// This file holds what needs no network, through the public API (exportFiles, exportRegistry): the two variants are
// declared, every bare data-* variant the exported components use is declared (or is a presence test Tailwind
// covers itself), and the heading-utility decision is on record in the export (text-h1 … text-h4 emitted on the type
// scale and named in HANDOFF.md). The scratch-project sizes are cli/test/foundry-sf4-scratch-sizes.test.ts.
// Promoted from the builder's packages/engine/src/foundry-sf4-tailwind-variants-extras.test.ts.
// Written 2026-10-02.
import { describe, expect, test } from "bun:test";
import { engine, PRESETS } from "./helpers/engine.ts";

/** Bare data-* variants that only test that Base UI (or the component) set the attribute: Tailwind's own variant covers them. */
const PRESENCE = ["data-inset", "data-popup-open", "data-highlighted", "data-placeholder"];

const tailwindCss = (p: string) => (engine.exportFiles(engine.presets[p]) as Record<string, string>)["design/tailwind.css"]!;
const declared = (css: string) => new Set([...css.matchAll(/@custom-variant\s+([\w-]+)\s/g)].map((m) => m[1]!));

describe("foundry-sf4 CODE PASS — the variants shadcn's components are written against", () => {
  for (const p of PRESETS) {
    test(`${p}: tailwind.css declares data-horizontal and data-vertical on data-orientation`, () => {
      const css = tailwindCss(p);
      expect(css).toContain('@custom-variant data-horizontal (&:where([data-orientation="horizontal"]));');
      expect(css).toContain('@custom-variant data-vertical (&:where([data-orientation="vertical"]));');
    });
  }

  test("every bare data-* variant in the exported components is declared in tailwind.css or is a presence test", () => {
    const css = tailwindCss("rawblock");
    const have = declared(css);
    const used = new Set<string>();
    const files = engine.exportRegistry(engine.presets.rawblock) as Record<string, string>;
    for (const [path, text] of Object.entries(files)) {
      if (path.endsWith("registry.json")) continue;
      for (const f of JSON.parse(text).files ?? []) {
        for (const m of String(f.content).matchAll(/(?:^|[\s"'`:-])(data-[a-z][a-z0-9-]*)(?:\/[\w-]+)?:/g)) used.add(m[1]!);
      }
    }
    expect(used.has("data-horizontal") && used.has("data-vertical"), "the separator, slider and tabs use them").toBe(true);
    expect([...used].filter((v) => !have.has(v) && !PRESENCE.includes(v)).sort(), "used but not declared").toEqual([]);
  });

  for (const p of PRESETS) {
    test(`AC 1: ${p}: the heading utilities are emitted (text-h1 … text-h4 on the type scale) and HANDOFF.md names them`, () => {
      const files = engine.exportFiles(engine.presets[p]) as Record<string, string>;
      const css = files["design/tailwind.css"]!;
      for (const [n, step] of [["h1", 4], ["h2", 3], ["h3", 2], ["h4", 1]] as const) {
        expect(css, `--text-${n}`).toContain(`--text-${n}: calc(var(--font-size-base)${" * var(--type-ratio)".repeat(step)});`);
        expect(css, `--text-${n}--line-height`).toMatch(new RegExp(`--text-${n}--line-height: [\\d.]+;`));
      }
      const handoff = files["design/HANDOFF.md"]!;
      for (const s of ["text-h1", "text-h4", "data-horizontal:", "data-vertical:"]) expect(handoff, s).toContain(s);
    });
  }
});
