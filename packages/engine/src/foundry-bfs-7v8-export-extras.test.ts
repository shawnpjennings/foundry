// Builder's regression tests for E3 (foundry-bfs) and E4 (foundry-7v8), beside the code: the locked oracle
// files (packages/engine/test/foundry-bfs-*, foundry-7v8-*) stay as T0 wrote them. These pin behaviours the
// oracle does not: every fixture's export → import → export is byte-stable across all eight files (W-DoD
// step 11), an edge-case bundle round-trips, the YAML writer never changes a value's type, colours convert
// to the hex a browser computes, and fonts.css asks only for weights Google serves. No network.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import {
  exportDesignMd, exportFiles, googleFont, googleFontsUrl, importDesignMd, parseColor, presets, toHex, validateBundle,
} from "./index.ts";
import { toYaml, yamlString } from "./yaml.ts";
import type { Bundle } from "./schema.ts";

const fixtures = join(import.meta.dir, "..", "..", "..", "fixtures", "design-md");
const FIXTURES = [
  "rawblock.DESIGN.md", "voicebox.DESIGN.md", "foundry-chrome.DESIGN.md", "external/assistant-ui.DESIGN.md",
  "external/old-template-lantern-quay.DESIGN.md", "external/open-design-linear-app.DESIGN.md", "external/open-design-trading-terminal.DESIGN.md",
];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** export → import → export: the bundle deep-equals and all eight files are byte-identical. */
function roundTrip(b: Bundle, opts: { includeUnset?: boolean } = {}) {
  const r = importDesignMd(exportDesignMd(b, opts));
  expect(r.report.errors).toEqual([]);
  const f1 = exportFiles(b, opts);
  const f2 = exportFiles(r.bundle!, opts);
  expect(Object.keys(f1).filter((k) => f1[k] !== f2[k])).toEqual([]);
  return r.bundle!;
}

describe("E3/E4 builder extras", () => {
  test("every fixture imports, validates, and re-exports byte-stable", () => {
    for (const f of FIXTURES) {
      const r = importDesignMd(readFileSync(join(fixtures, f), "utf8"));
      expect({ f, errors: r.report.errors }).toEqual({ f, errors: [] });
      expect(validateBundle(r.bundle).ok).toBe(true);
      expect(roundTrip(r.bundle!)).toEqual(r.bundle!);
    }
  });

  test("presets round-trip with includeUnset too", () => {
    for (const p of ["neutral", "rawblock", "voicebox"] as const) expect(roundTrip(presets[p], { includeUnset: true })).toEqual(presets[p]);
  });

  test("an edge-case bundle round-trips: non-linter colour, typed and untyped custom tokens, alias headings, preamble, guide, changelog", () => {
    const b = clone(presets.neutral) as Bundle;
    b.name = "Edge: Théme #2";
    b.modes.light.roles.accent = "color-mix(in oklch, #ff0000 40%, white)";
    b.custom = { glow: "0 0 12px rgb(255 0 0 / 0.4)", hero: "clamp(2rem, 5vw, 4rem)", ease: "250ms", weird: "solid", red: "#E11D48" };
    b.rules = ["**Do** keep it plain.", "**Don't** use more than two fonts."];
    b.prose = { Motion: "Nothing moves.", "Brand & Style": "One.\n\nTwo.", "": "Preamble.", Changelog: "- created", "Agent Prompt Guide": "Source guide.", Elevation: "Flat." };
    expect(roundTrip(b)).toEqual(b);
    const md = exportDesignMd(b);
    const fm = parse(md.slice(4, md.indexOf("\n---\n", 4))) as any;
    expect(fm.colors.accent).toBeUndefined(); // the pinned linter rejects color-mix()
    expect(fm.foundry.light.accent).toBe(b.modes.light.roles.accent);
  });

  test("rules edited after an import: the source list stays verbatim, the bundle's rules follow in a generated block and win on re-import", () => {
    const src = importDesignMd("# S\n\n## Do's and Don'ts\n\nIntro.\n\n1. **Do** one.\n2. **Do** two.\n").bundle!;
    src.rules = [...src.rules, "**Do** three."];
    const back = roundTrip(src);
    expect(back.rules).toEqual(["**Do** one.", "**Do** two.", "**Do** three."]);
    expect(back.prose["Do's and Don'ts"]).toBe("Intro.\n\n1. **Do** one.\n2. **Do** two.");
  });

  test("the YAML writer keeps every string a string", () => {
    const tricky = ["1", "1.414", "0.35", "1e5", "true", "No", "on", "null", "~", "#FFF", "- x", "a: b", "a #b", " lead", "trail ", "2026-09-29", "0x1F", ".inf", "'q'", "\"q\"", "Archivo Black", "9999px", "0ms", "", "é — ü"];
    const doc = Object.fromEntries(tricky.map((s, i) => [`k${i}`, s]));
    expect(parse(toYaml(doc))).toEqual(doc);
    expect(yamlString("solid")).toBe("solid");
    expect(yamlString("1")).toBe('"1"');
  });

  test("colours convert to the hex a browser computes", () => {
    const hex = (v: string) => toHex(parseColor(v)!);
    expect(hex("oklch(0.145 0 0)")).toBe("#0a0a0a");
    expect(hex("oklch(0.205 0 0)")).toBe("#171717");
    expect(hex("oklch(0.488 0.243 264.376)")).toBe("#1447e6");
    expect(hex("hsl(120deg 50% 50%)")).toBe("#40bf40");
    expect(hex("rebeccapurple")).toBe("#663399");
    expect(parseColor("rgba(0,0,0,.5)")!.alpha).toBe(0.5);
    expect(parseColor("var(--x)")).toBeNull();
    expect(parseColor("color-mix(in srgb, red, blue)")).toBeNull();
  });

  test("fonts.css asks Google only for served weights", () => {
    expect(googleFontsUrl(googleFont("Archivo Black")!)).toBe("https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap");
    expect(googleFontsUrl(googleFont("space mono")!, { italic: false })).toBe("https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap");
    expect(googleFontsUrl(googleFont("Work Sans")!, { italic: true })).toContain("ital,wght@0,400;0,500;0,600;0,700;1,400");
    expect(googleFont("Zorblax Imaginary Grotesk")).toBeNull();
  });
});
