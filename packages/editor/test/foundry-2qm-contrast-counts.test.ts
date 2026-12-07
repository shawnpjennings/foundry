// foundry-2qm — contrast counts agree, or say what they count (CODE PASS).
// Codifies the acceptance criteria of foundry-2qm:
//   CODE PASS — unit test: the footer count, the sum of section badges and the panel header are derived from one
//   function and agree for each preset.
//   1. One headline number, the same in the footer and the panel header.
//   2. A section badge says what it counts (for example '6 in this mode').
// The first fix took the AC's "labelled" option for the badges: a colour section's badge counts its flagged
// colours in the mode being edited, Behavior's counts the failing state rows; neither adds up to the headline, by
// design, and each says what it counts. So: the headline (footer = panel header) is contrastCounts().pairs; every
// other number is a field of the same contrastCounts() (or the flags it indexes), and the sums that must hold, hold.
// Written 2026-10-02.
import { describe, expect, test } from "bun:test";
import { presets, ROLES, type Bundle } from "@foundry/engine";
import { contrastCounts, contrastReport, contrastSummary, readFlag, roleFlag, sectionFlag, statesFlag } from "../src/studio/contrast";

const edited = (): Bundle => {
  const b = structuredClone(presets.voicebox) as Bundle;
  b.modes.light.roles.background = "#123456"; // W-DoD step 4's edit: many pairs on the canvas fail
  return b;
};
const BUNDLES: [string, () => Bundle][] = [
  ["neutral", () => structuredClone(presets.neutral) as Bundle],
  ["rawblock", () => structuredClone(presets.rawblock) as Bundle],
  ["voicebox", () => structuredClone(presets.voicebox) as Bundle],
  ["voicebox, Canvas #123456", edited],
];
const SECTION_KEYS = {
  color: ROLES.filter((r) => r.section === "color").map((r) => r.key),
  sidebar: ROLES.filter((r) => r.section === "sidebar").map((r) => r.key),
  header: ROLES.filter((r) => r.section === "header").map((r) => r.key),
};

describe("foundry-2qm CODE PASS — one source for every contrast number", () => {
  for (const [name, make] of BUNDLES) {
    test(`${name}: the headline (footer = panel header) and the panel's rows come from contrastCounts, and agree`, () => {
      const b = make();
      const c = contrastCounts(b);
      const s = contrastSummary(b);
      const r = contrastReport(b);
      expect(c.pairs, "the headline is the summary's failing pairs").toBe(s.failing);
      expect(c.pairs, "one failing colour pair per failing (fg, bg) colour group").toBe(s.groups.length);
      expect(c.rows).toBe(r.pairs.filter((p) => !p.pass).length);
      expect(c.checked).toBe(r.pairs.length);
      expect(c.roles.rows + c.states.rows, "Roles + States = every checked row").toBe(c.checked);
      expect(c.roles.failing + c.states.failing, "their failing rows = the panel's failing rows").toBe(c.rows);
      expect(c.rows, "a pair can fail in several rows, never fewer").toBeGreaterThanOrEqual(c.pairs);
      expect(c.pairs === 0, "no failing row ⇔ no failing pair").toBe(c.rows === 0);
      expect(contrastCounts(b), "computed once per bundle").toBe(c);
    });

    test(`${name}: each section badge counts what it says — its flagged colours in the edited mode; Behavior's, the failing state rows`, () => {
      const b = make();
      for (const mode of ["light", "dark"] as const) {
        for (const [section, keys] of Object.entries(SECTION_KEYS)) {
          const badge = readFlag(sectionFlag(b, keys, [mode]));
          const flagged = keys.filter((k) => roleFlag(b, k, [mode]) !== "").length;
          expect({ section, mode, count: badge?.count ?? 0 }, "the badge's number = the flags shown below it").toEqual({ section, mode, count: flagged });
          if (badge) expect(badge.modes, "the badge says which mode it counts").toEqual([mode]);
        }
      }
      const states = readFlag(statesFlag(b));
      expect(states?.count ?? 0, "Behavior's badge = the panel's failing state rows").toBe(contrastCounts(b).states.failing);
    });
  }

  test("RawBlock's oracle: 3 failing pairs (W-U6); after fixing warning, the headline is still the failing pairs it lists", () => {
    const b = structuredClone(presets.rawblock) as Bundle;
    expect(contrastCounts(b).pairs).toBe(3);
    const fixed = structuredClone(b);
    fixed.modes.light.roles.warning = "#854D0E";
    // the warning pair passes now (its flag clears); black on the darker warning fails instead: still one pair each
    expect(roleFlag(fixed, "warning", ["light"])).toBe("");
    const failing = contrastReport(fixed).pairs.filter((p) => !p.pass && p.group === "roles").map((p) => `${p.fg} on ${p.bg}`);
    expect(failing).not.toContain("warning on warning-muted");
    expect(contrastCounts(fixed).pairs).toBe(contrastSummary(fixed).groups.length);
  });
});
