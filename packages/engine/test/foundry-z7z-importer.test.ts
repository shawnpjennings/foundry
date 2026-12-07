// E2 — DESIGN.md importer (foundry-z7z)
// Codifies the acceptance spec § E2 — DESIGN.md importer (P0).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// API per e2e/helpers/CONTRACT.md: importDesignMd(text) → { bundle?, report }.
// CODE PASS ("passes") is this file passing; it has no separate test.
import { describe, expect, test } from "bun:test";
import { engine, fixture, hex } from "./helpers/engine.ts";

// ---------- markdown helpers (test-local) ----------

/** Text after a leading YAML front matter block, if any. */
const afterFrontMatter = (text: string) => {
  if (!text.startsWith("---\n")) return text;
  const end = text.indexOf("\n---\n", 4);
  return end < 0 ? text : text.slice(end + 5);
};

const HR = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;

/**
 * Every `## ` section of a DESIGN.md, in source order: heading text and body text.
 * Body = the lines up to the next `## ` heading (fenced code respected), with leading blank lines
 * and trailing blank / horizontal-rule separator lines removed (a `---` between sections is layout,
 * not the section's text).
 */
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
    while (l.length && (l[l.length - 1]!.trim() === "" || HR.test(l[l.length - 1]!))) l.pop();
    return { heading, text: l.join("\n") };
  });
}

/** The numbered Do's and Don'ts items of a fixture, as written (number stripped). */
const sourceRules = (text: string) => {
  const s = sections(text).find((x) => x.heading === "Do's and Don'ts");
  if (!s) throw new Error("fixture has no ## Do's and Don'ts section");
  return s.text.split("\n").map((l) => /^\d+\.\s+(.*)$/.exec(l)?.[1]).filter((x): x is string => !!x);
};

/** Markdown emphasis (and code-span backticks) stripped, whitespace collapsed. */
const plain = (s: string) => String(s).replace(/\*\*|__|\*|`/g, "").replace(/\s+/g, " ").trim();

const imp = (text: string) => engine.importDesignMd(text) as { bundle?: any; report: any };

/** Assert an import succeeded and return it. */
const ok = (name: string) => {
  const r = imp(fixture(name));
  expect(r.report.errors).toEqual([]);
  expect(r.bundle).toBeDefined();
  return r as { bundle: any; report: any };
};

/** Light roles the import defines that the preset also defines, but with a different value. */
const lightMismatches = (got: Record<string, string>, preset: Record<string, string>) =>
  Object.keys(got)
    .filter((k) => k in preset && hex(got[k]) !== hex(preset[k]))
    .map((k) => `${k}: import ${got[k]} ≠ preset ${preset[k]}`);

// Roles E1 AC 3 / AC 4 list for each preset — the import must define at least these.
const RAWBLOCK_ROLES = ["background", "foreground", "primary", "primary-foreground", "link", "success", "warning", "destructive"];
const VOICEBOX_ROLES = [
  "background", "card", "popover", "foreground", "muted-foreground", "dim", "border", "border-strong",
  "input", "primary", "primary-foreground", "highlight", "destructive", "success", "warning",
];

const EXTERNAL = [
  "open-design-trading-terminal.DESIGN.md",
  "old-template-lantern-quay.DESIGN.md",
  "open-design-linear-app.DESIGN.md",
  "assistant-ui.DESIGN.md",
];

describe("E2 foundry-z7z — DESIGN.md importer", () => {
  test("1. rawblock.DESIGN.md yields light roles equal to the RawBlock preset for every defined role", () => {
    const { bundle } = ok("rawblock.DESIGN.md");
    const got = bundle.modes.light.roles as Record<string, string>;
    const preset = engine.presets.rawblock.modes.light.roles as Record<string, string>;
    const missing = RAWBLOCK_ROLES.filter((k) => !(k in got));
    expect(missing).toEqual([]);
    expect(lightMismatches(got, preset)).toEqual([]);
  });

  test("2. RawBlock report lists content-secondary and content-tertiary under undefinedReferences", () => {
    const { report } = ok("rawblock.DESIGN.md");
    const refs = (report.undefinedReferences as string[]).map((s) => String(s).toLowerCase());
    expect(refs).toContain("content-secondary");
    expect(refs).toContain("content-tertiary");
  });

  test("3. surface-sunken maps to muted #F0F0F0; disabled #CCCCCC lands as custom disabled-border, flagged \"not a role\"", () => {
    const { bundle, report } = ok("rawblock.DESIGN.md");
    // INTERACTION_TABLES: "fill muted (surface-sunken)".
    expect(hex(bundle.modes.light.roles.muted)).toBe("#f0f0f0");
    const norm = (n: string) => String(n).trim().toLowerCase().replace(/\s+/g, "-");
    const m = (report.mapped as any[]).find((e) => norm(e.name) === "surface-sunken");
    expect(m).toBeDefined();
    expect(m.role).toBe("muted");
    expect(hex(m.value)).toBe("#f0f0f0");

    expect(hex(bundle.custom["disabled-border"])).toBe("#cccccc");
    const flagged = [...(report.unmapped as any[]), ...(report.warnings as any[])].some((e) => {
      const s = JSON.stringify(e).toLowerCase();
      return s.includes("disabled-border") && s.includes("not a role");
    });
    expect(flagged).toBe(true);
  });

  test("4. voicebox.DESIGN.md yields light roles equal to the VoiceBox preset", () => {
    const { bundle } = ok("voicebox.DESIGN.md");
    const got = bundle.modes.light.roles as Record<string, string>;
    const preset = engine.presets.voicebox.modes.light.roles as Record<string, string>;
    const missing = VOICEBOX_ROLES.filter((k) => !(k in got));
    expect(missing).toEqual([]);
    expect(lightMismatches(got, preset)).toEqual([]);
  });

  test("5. each fixture yields exactly 10 rules in source order, text matching", () => {
    // "Each fixture" = the two preset fixtures, the ones with 10 Do's and Don'ts items
    // (foundry-chrome.DESIGN.md has 5, so it cannot be meant).
    for (const name of ["rawblock.DESIGN.md", "voicebox.DESIGN.md"]) {
      const text = fixture(name);
      const src = sourceRules(text);
      expect(src.length).toBe(10); // guards the test's own parse
      const { bundle, report } = ok(name);
      for (const rules of [bundle.rules as string[], report.rules as string[]]) {
        expect(rules.length).toBe(10);
        rules.forEach((r, i) => expect(plain(r)).toContain(plain(src[i]!)));
      }
    }
  });

  test("6. foundry-chrome.DESIGN.md maps colors.background → #e9d7b6 and keeps rail, hover, pressed, dirty, backdrop-gray as custom tokens in report.unmapped", () => {
    const { bundle, report } = ok("foundry-chrome.DESIGN.md");
    expect(hex(bundle.modes.light.roles.background)).toBe("#e9d7b6");
    const expected: Record<string, string> = {
      rail: "#4f1d2e", hover: "#ad1829", pressed: "#751e1f", dirty: "#d0571f", "backdrop-gray": "#808080",
    };
    for (const [name, value] of Object.entries(expected)) {
      const u = (report.unmapped as any[]).find((e) => e.name === name);
      expect(u).toBeDefined();
      expect(hex(u.value)).toBe(value);
      expect(hex(bundle.custom[name])).toBe(value);
    }
  });

  test("7. two \"## Colors\" headings → error, no bundle", () => {
    const doc = [
      "# Twice", "", "## Overview", "", "A document with two colour sections.", "",
      "## Colors", "", "- **Primary** (#111111): actions.", "",
      "## Colors", "", "- **Primary** (#222222): actions again.", "",
    ].join("\n");
    const r = imp(doc);
    expect(r.bundle).toBeUndefined();
    expect(Array.isArray(r.report.errors)).toBe(true);
    expect(r.report.errors.length).toBeGreaterThan(0);
  });

  test("8. every source section's text appears unmodified in bundle.prose, keyed by heading", () => {
    const names = ["rawblock.DESIGN.md", "voicebox.DESIGN.md", "foundry-chrome.DESIGN.md", ...EXTERNAL.map((f) => `external/${f}`)];
    for (const name of names) {
      const secs = sections(fixture(name));
      expect(secs.length).toBeGreaterThan(0); // guards the test's own parse
      const { bundle } = ok(name);
      for (const s of secs) {
        const prose = bundle.prose[s.heading];
        expect(typeof prose, `${name}: bundle.prose[${JSON.stringify(s.heading)}]`).toBe("string");
        expect(prose, `${name}: section ${JSON.stringify(s.heading)}`).toContain(s.text);
      }
    }
  });

  test("9. a prose hex disagreeing with the same-named front-matter token produces a warnings entry naming both", () => {
    const doc = [
      "---", "name: Disagree", "colors:", '  primary: "#111111"', '  background: "#FFFFFF"', '  foreground: "#000000"', "---", "",
      "# Disagree", "", "## Colors", "", "- **Primary** (#222222): primary actions.", "",
    ].join("\n");
    const { report } = imp(doc);
    const hit = (report.warnings as any[]).find((w) => {
      const s = JSON.stringify(w).toLowerCase();
      return s.includes("#111111") && s.includes("#222222");
    });
    expect(hit, `warnings: ${JSON.stringify(report.warnings)}`).toBeDefined();
  });

  test("10. each external fixture imports without error and its report has the counts recorded in SOURCES.md", () => {
    const sources = fixture("external/SOURCES.md");
    const at = sources.indexOf("## Expected import counts");
    expect(at).toBeGreaterThanOrEqual(0);
    const rows = new Map<string, string[]>();
    for (const line of sources.slice(at).split("\n")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      const file = /^`([^`]+\.DESIGN\.md)`$/.exec(cells[0] ?? "")?.[1];
      if (file) rows.set(file, cells.slice(1));
    }
    for (const name of EXTERNAL) {
      const { report } = ok(`external/${name}`);
      const cells = rows.get(name);
      expect(cells, `SOURCES.md has no expected-counts row for ${name}`).toBeDefined();
      if (cells!.some((c) => /TBD/.test(c)))
        throw new Error(`SOURCES.md expected import counts for ${name} are TBD: they must be recorded when E2 lands (phase 3)`);
      const n = (c: string) => Number(/\d+/.exec(c)?.[0] ?? NaN);
      expect({ file: name, mapped: report.mapped.length, unmapped: report.unmapped.length, warnings: report.warnings.length })
        .toEqual({ file: name, mapped: n(cells![0]!), unmapped: n(cells![1]!), warnings: n(cells![2]!) });
    }
  });
});
