// Builder's regression tests for E5 (foundry-mwo), beside the code: the locked oracle
// (packages/engine/test/foundry-mwo-contrast.test.ts) stays as T0 wrote it. These pin what it does not: the oracle
// table held as data reproduces, alpha is blended (J4), large text takes 3.0, derived state colours are the painted
// hex, the footer's count of failing colour pairs, and that `foundry check` exits 0 on a bundle with no failures
// (E6 AC 4, shown on a bundle that really has none).
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  CONTRAST_ORACLE, CONTRAST_THRESHOLDS, checkContrast, contrastRatio, failingColors, textKind, type ContrastPair,
} from "./contrast.ts";
import { presets } from "./presets/index.ts";
import type { Bundle } from "./schema.ts";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const hex = (v: string) => v.trim().toLowerCase();
const byValue = (pairs: ContrastPair[], fg: string, bg: string) => pairs.filter((p) => hex(p.fgValue) === hex(fg) && hex(p.bgValue) === hex(bg));

const temps: string[] = [];
afterAll(() => {
  for (const d of temps) rmSync(d, { recursive: true, force: true });
});

describe("E5 foundry-mwo contrast engine — builder checks", () => {
  test("the oracle table (PRD § Acceptance, held as data) reproduces: every entry at its ratio, failing or passing as listed", () => {
    expect(CONTRAST_ORACLE.length).toBe(11);
    for (const o of CONTRAST_ORACLE) {
      const hits = byValue(checkContrast(presets[o.preset]).pairs, o.fg, o.bg);
      expect({ what: o.what, found: hits.length > 0 }).toEqual({ what: o.what, found: true });
      for (const p of hits) expect({ what: o.what, ratio: p.ratio }).toEqual({ what: o.what, ratio: o.ratio });
      if (o.pass) expect(hits.every((p) => p.pass)).toBe(true);
      else expect(hits.some((p) => !p.pass && p.kind === (o.ui ? "ui" : "text"))).toBe(true);
    }
  });

  test("alpha is blended (J4): Neutral's dark input border, 15% white, is measured on the dark canvas", () => {
    const r = checkContrast(presets.neutral);
    const input = r.pairs.find((p) => p.mode === "dark" && p.fg === "input" && p.bg === "background")!;
    expect(input.fgValue).toBe("oklch(1 0 0 / 15%)");
    expect(input.kind).toBe("ui");
    expect(input.ratio).toBeLessThan(2); // unblended white would read 18+
    expect(input.pass).toBe(false);
    // Neutral dark destructive text, white on red-400: 2.89, flagged, not corrected (J4).
    const d = r.pairs.find((p) => p.mode === "dark" && p.fg === "destructive-foreground" && p.bg === "destructive")!;
    expect(d.ratio).toBe(2.89);
    expect(d.pass).toBe(false);
  });

  test("large text is 24px, or 18.66px bold, and needs 3.0", () => {
    expect(textKind(24)).toBe("large");
    expect(textKind(23.9)).toBe("text");
    expect(textKind(18.66, true)).toBe("large");
    expect(textKind(18.66)).toBe("text");
    expect(CONTRAST_THRESHOLDS).toEqual({ text: 4.5, large: 3, ui: 3 });
  });

  test("contrastRatio reads any CSS colour, blends a translucent background on white, and refuses what is not a colour", () => {
    expect(contrastRatio("black", "white")).toBeCloseTo(21, 6);
    expect(contrastRatio("oklch(0 0 0)", "rgb(255 255 255)")).toBeCloseTo(21, 3);
    expect(contrastRatio("#000", "rgb(0 0 0 / 0)")).toBeCloseTo(21, 6); // transparent on white is white
    expect(() => contrastRatio("var(--x)", "#fff")).toThrow(/not a CSS colour/);
  });

  test("state pairs: derived colours are the painted 8-bit hex and the ratio is theirs; disabled is exempt", () => {
    for (const name of ["neutral", "rawblock", "voicebox"] as const) {
      const states = checkContrast(presets[name]).pairs.filter((p) => p.group === "states");
      expect(states.some((p) => /:disabled$/.test(p.state ?? ""))).toBe(false);
      for (const p of states) {
        if (!/^(darken\(|.* \d+%$)/.test(p.bg)) continue;
        expect(p.bgValue).toMatch(/^#[0-9a-f]{6}$/);
        expect(Math.abs(p.ratio - contrastRatio(p.fgValue, p.bgValue))).toBeLessThanOrEqual(0.006);
      }
    }
    // VoiceBox primary hover (accent): the fixture's #FAFAFA text on the #EF4444 fill, 3.61, failing.
    const hover = checkContrast(presets.voicebox).pairs.find((p) => p.state === "button-primary:hover")!;
    expect([hover.fgValue, hover.bgValue, hover.ratio, hover.pass]).toEqual(["#FAFAFA", "#EF4444", 3.61, false]);
  });

  test("failing colour pairs: RawBlock 3 (4 rows: the destructive button repaints white on #FF0000); VoiceBox at least 6", () => {
    const rb = checkContrast(presets.rawblock);
    expect(rb.pairs.filter((p) => !p.pass).length).toBe(4);
    const groups = failingColors(rb);
    expect(groups.length).toBe(3);
    expect(groups.find((g) => g.fgHex === "#ffffff" && g.bgHex === "#ff0000")!.pairs.map((p) => p.group).sort()).toEqual(["roles", "states"]);
    expect(failingColors(checkContrast(presets.voicebox)).length).toBeGreaterThanOrEqual(6);
  });

  test("an unset mode is skipped with a reason; a missing mode too", () => {
    const r = checkContrast(presets.voicebox);
    expect(r.skipped).toEqual([{ mode: "dark", reason: expect.stringContaining("unset") }]);
    const b = clone(presets.neutral) as Bundle & { modes: { dark?: unknown } };
    delete (b.modes as { dark?: unknown }).dark;
    expect(checkContrast(b as Bundle).skipped.map((s) => s.mode)).toEqual(["dark"]);
  });

  test("a value that is not a literal colour is reported as unreadable, not guessed", () => {
    const b = clone(presets.rawblock);
    b.modes.light.roles.link = "var(--brand)";
    const r = checkContrast(b);
    expect(r.unreadable.some((u) => u.fg === "link" && u.value === "var(--brand)")).toBe(true);
    expect(r.pairs.some((p) => p.fg === "link")).toBe(false);
  });

  test("foundry check exits 0 on a bundle with no contrast failures (E6 AC 4) and 1 on RawBlock", () => {
    // RawBlock with its three failures fixed: warning #854D0E (and black-on-it moved to white), destructive #EE0000,
    // the one red that clears 4.5 both on white (its surfaces, white text on it) and on black (invert's hover).
    const b = clone(presets.rawblock);
    const roles = b.modes.light.roles;
    roles.warning = "#854D0E";
    roles["warning-foreground"] = "#FFFFFF";
    roles.destructive = "#EE0000";
    b.modes.dark.roles = { ...roles };
    expect(checkContrast(b).pairs.filter((p) => !p.pass).map((p) => `${p.fg}/${p.bg} ${p.ratio}`)).toEqual([]);

    const dir = mkdtempSync(join(tmpdir(), "foundry-mwo-"));
    temps.push(dir);
    const clean = join(dir, "clean.foundry.json");
    const raw = join(dir, "rawblock.foundry.json");
    writeFileSync(clean, JSON.stringify(b));
    writeFileSync(raw, JSON.stringify(presets.rawblock));
    const cli = join(import.meta.dir, "..", "..", "..", "cli", "src", "index.ts");
    const run = (f: string) => Bun.spawnSync(["bun", cli, "check", f], { stdout: "pipe", stderr: "pipe" });
    const ok = run(clean);
    expect({ code: ok.exitCode, out: ok.stdout.toString() }).toMatchObject({ code: 0 });
    expect(ok.stdout.toString()).toContain("0 failing");
    const bad = run(raw);
    expect(bad.exitCode).toBe(1);
    expect(bad.stdout.toString()).toContain("1.97");
  });
});
