// E5 — contrast engine (foundry-mwo).
// Codifies the acceptance spec § E5 — contrast engine.
// Locked test: a wrong test is a question for the owner, not an edit.
// Oracle: the product spec § Acceptance criteria, "Contrast oracle", used verbatim. Pairs are found by value
// (fgValue/bgValue through hex()), so a preset may carry VoiceBox's status-chip backgrounds as roles
// or as custom tokens. Shapes: e2e/helpers/CONTRACT.md § Engine (checkContrast, ContrastPair).
// CODE PASS is this file passing.
import { describe, expect, test } from "bun:test";
import { PRESETS, engine, hex } from "./helpers/engine.ts";

const preset = (name: string): any => engine.presets[name];
const report = (name: string): { pairs: any[]; skipped: any[] } => engine.checkContrast(preset(name));
const byValue = (pairs: any[], fg: string, bg: string) => pairs.filter((p) => hex(p.fgValue) === hex(fg) && hex(p.bgValue) === hex(bg));
const r2 = (x: number) => Math.round(x * 100) / 100;
const isHex = (v: unknown) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(v).trim());

/** PRD § Acceptance criteria — the failing pairs, with their listed ratios. */
const ORACLE_FAIL: [preset: string, what: string, fg: string, bg: string, ratio: number][] = [
  ["rawblock", "warning #FFA500 on #FFFFFF", "#FFA500", "#FFFFFF", 1.97],
  ["rawblock", "error #FF0000 on #FFFFFF", "#FF0000", "#FFFFFF", 4.0],
  ["rawblock", "white on #FF0000", "#FFFFFF", "#FF0000", 4.0],
  ["voicebox", "#FAFAFA on #EF4444", "#FAFAFA", "#EF4444", 3.61],
  ["voicebox", "warning #CA8A04 on #FEFCE8", "#CA8A04", "#FEFCE8", 2.84],
  ["voicebox", "error #EF4444 on #FEF2F2", "#EF4444", "#FEF2F2", 3.44],
  ["voicebox", "success #16A34A on #F0FDF4", "#16A34A", "#F0FDF4", 3.15],
  ["voicebox", "tertiary #A3A3A3 on #FAFAFA", "#A3A3A3", "#FAFAFA", 2.42],
  ["voicebox", "input border #D4D4D4 on #FAFAFA (needs 3.0)", "#D4D4D4", "#FAFAFA", 1.42],
];
/** The two passing controls. */
const ORACLE_PASS: [preset: string, what: string, fg: string, bg: string, ratio: number][] = [
  ["rawblock", "link #0000FF on #FFFFFF", "#0000FF", "#FFFFFF", 8.59],
  ["voicebox", "#525252 on #FAFAFA", "#525252", "#FAFAFA", 7.49],
];

describe("E5 acceptance (foundry-mwo)", () => {
  test("1. checkContrast returns every fg/bg role pair per mode plus component-state pairs from the interaction tables", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const { pairs } = report(name);
      const modes = b.modes.dark.unset ? ["light"] : ["light", "dark"];
      for (const mode of modes) {
        const roles = b.modes[mode].roles;
        const inMode = pairs.filter((p) => p.mode === mode && p.group === "roles");
        const want = [["foreground", "background"]];
        for (const key of Object.keys(roles)) {
          const base = key.replace(/-foreground$/, "");
          if (base !== key && base in roles) want.push([key, base]);
        }
        for (const [fg, bg] of want) {
          const hit = inMode.find((p) => p.fg === fg && p.bg === bg);
          expect({ name, mode, pair: `${fg} on ${bg}`, found: !!hit }).toEqual({ name, mode, pair: `${fg} on ${bg}`, found: true });
          expect(hex(hit.fgValue)).toBe(hex(roles[fg]));
          expect(hex(hit.bgValue)).toBe(hex(roles[bg]));
        }
      }
      const states = pairs.filter((p) => p.group === "states");
      expect({ name, statePairs: states.length > 0 }).toEqual({ name, statePairs: true });
      for (const p of states) expect(typeof p.state).toBe("string");
    }
    // RawBlock primary hover: text `foreground` on fill `background` (interaction = invert, the interaction tables)
    const rb = preset("rawblock").modes.light.roles;
    const hover = report("rawblock").pairs.filter(
      (p) => p.group === "states" && p.mode === "light" && /primary/.test(p.state) && /hover/.test(p.state),
    );
    expect(hover.length).toBeGreaterThan(0);
    expect(hover.some((p) => hex(p.fgValue) === hex(rb.foreground) && hex(p.bgValue) === hex(rb.background))).toBe(true);
  });

  test("2. ratios match WCAG 2.2 relative luminance to two decimals", () => {
    for (const [, , fg, bg, ratio] of [...ORACLE_FAIL, ...ORACLE_PASS])
      expect({ fg, bg, ratio: r2(engine.contrastRatio(fg, bg)) }).toEqual({ fg, bg, ratio });
    expect(r2(engine.contrastRatio("#FFA500", "#FFFFFF"))).toBe(1.97);
    expect(engine.contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 6);
    expect(engine.contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 6);
    expect(engine.contrastRatio("#777777", "#777777")).toBeCloseTo(1, 6);
    for (const name of PRESETS)
      for (const p of report(name).pairs) {
        expect({ name, pair: `${p.fg} on ${p.bg}`, twoDecimals: r2(p.ratio) === p.ratio }).toEqual({ name, pair: `${p.fg} on ${p.bg}`, twoDecimals: true });
        if (isHex(p.fgValue) && isHex(p.bgValue))
          expect(Math.abs(p.ratio - engine.contrastRatio(p.fgValue, p.bgValue))).toBeLessThanOrEqual(0.005 + 1e-9);
      }
  });

  test("3. RawBlock and VoiceBox reports contain every oracle failing pair at its ratio and pass the two controls", () => {
    for (const [name, what, fg, bg, ratio] of ORACLE_FAIL) {
      const hits = byValue(report(name).pairs, fg, bg);
      expect({ name, what, found: hits.length > 0 }).toEqual({ name, what, found: true });
      for (const p of hits) expect({ name, what, ratio: p.ratio }).toEqual({ name, what, ratio });
      expect({ name, what, failing: hits.some((p) => p.pass === false) }).toEqual({ name, what, failing: true });
    }
    for (const [name, what, fg, bg, ratio] of ORACLE_PASS) {
      const hits = byValue(report(name).pairs, fg, bg);
      expect({ name, what, found: hits.length > 0 }).toEqual({ name, what, found: true });
      for (const p of hits) expect({ name, what, ratio: p.ratio, pass: p.pass }).toEqual({ name, what, ratio, pass: true });
    }
  });

  test("4. thresholds: 4.5 text, 3.0 large text, 3.0 UI boundaries", () => {
    const want: Record<string, number> = { text: 4.5, large: 3.0, ui: 3.0 };
    for (const name of PRESETS)
      for (const p of report(name).pairs) {
        const id = `${name} ${p.mode} ${p.fg} on ${p.bg}`;
        expect({ id, kind: p.kind in want }).toEqual({ id, kind: true });
        expect({ id, threshold: p.threshold }).toEqual({ id, threshold: want[p.kind] });
        if (Math.abs(p.ratio - p.threshold) > 0.01) expect({ id, pass: p.pass }).toEqual({ id, pass: p.ratio >= p.threshold });
      }
    const rb = preset("rawblock").modes.light.roles;
    const body = report("rawblock").pairs.filter((p) => p.group === "roles" && p.mode === "light" && p.fg === "foreground" && p.bg === "background");
    expect(body.length).toBeGreaterThan(0);
    expect(body.some((p) => p.kind === "text" && p.threshold === 4.5 && hex(p.fgValue) === hex(rb.foreground))).toBe(true);
    // "input border #D4D4D4 on #FAFAFA 1.42 (needs 3.0)": a UI boundary
    const border = byValue(report("voicebox").pairs, "#D4D4D4", "#FAFAFA");
    expect(border.some((p) => p.kind === "ui" && p.threshold === 3 && p.pass === false)).toBe(true);
  });

  test("5. a mode marked unset is not checked and the report says so", () => {
    for (const name of ["rawblock", "voicebox"]) {
      const { pairs, skipped } = report(name);
      expect({ name, darkPairs: pairs.filter((p) => p.mode === "dark").length }).toEqual({ name, darkPairs: 0 });
      const s = skipped.find((x) => x.mode === "dark");
      expect({ name, skippedDark: !!s }).toEqual({ name, skippedDark: true });
      expect(String(s.reason).trim().length).toBeGreaterThan(0);
      expect(pairs.filter((p) => p.mode === "light").length).toBeGreaterThan(0);
    }
    const n = report("neutral");
    expect(n.skipped.filter((x) => x.mode === "dark")).toEqual([]);
    expect(n.pairs.filter((p) => p.mode === "dark").length).toBeGreaterThan(0);
  });
});
