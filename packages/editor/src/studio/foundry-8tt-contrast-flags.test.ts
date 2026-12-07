// U6 (foundry-8tt) builder tests beside the code: CODE PASS says "passes" and names no API, so there is no locked
// unit file (CONTRACT.md § Walks for GUI beads). What the panel and flags are built from: the footer's count of
// failing colour pairs, which control a failing pair flags (its foreground), that state pairs flag Behavior and
// never a colour control, and that a fix clears the flag in the next report.
import { describe, expect, test } from "bun:test";
import { presets, type Bundle } from "@foundry/engine";
import { contrastReport, contrastSummary, readFlag, roleFlag, sectionFlag, statesFlag } from "./contrast";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

describe("U6 contrast panel and flags (foundry-8tt): the data behind them", () => {
  test("the footer's number: RawBlock 3, VoiceBox at least 6; the report is computed once per bundle object", () => {
    expect(contrastSummary(presets.rawblock).failing).toBe(3);
    expect(contrastSummary(presets.voicebox).failing).toBeGreaterThanOrEqual(6);
    expect(contrastReport(presets.voicebox)).toBe(contrastReport(presets.voicebox));
    expect(contrastSummary(presets.voicebox)).toBe(contrastSummary(presets.voicebox));
  });

  test("a failing role pair flags its foreground's control: Warning in RawBlock and VoiceBox, never Warning Surface", () => {
    for (const name of ["rawblock", "voicebox"] as const) {
      const f = readFlag(roleFlag(presets[name], "warning"));
      expect(f, `${name} warning flag`).not.toBeNull();
      expect(f!.modes).toEqual(["light"]);
      expect(roleFlag(presets[name], "warning-muted")).toBe("");
    }
    expect(readFlag(roleFlag(presets.rawblock, "warning"))!.ratio).toBe(1.97);
    expect(readFlag(roleFlag(presets.voicebox, "input"))!.ratio).toBe(1.42); // a UI boundary flags the line colour
    expect(roleFlag(presets.voicebox, "muted-foreground")).toBe(""); // 7.49, the passing control
  });

  test("fixing VoiceBox warning to #854D0E clears Warning's flag (the pair it moves to fails on Text on Warning instead)", () => {
    const b = clone(presets.voicebox) as Bundle;
    b.modes.light.roles.warning = "#854D0E";
    expect(roleFlag(b, "warning")).toBe("");
    expect(readFlag(roleFlag(b, "warning-foreground"))).not.toBeNull();
  });

  test("state pairs flag Behavior (and its Interaction control), not a colour control", () => {
    const st = readFlag(statesFlag(presets.voicebox))!;
    expect(st.count).toBeGreaterThan(0);
    expect(st.lines.some((l) => l.includes("button-primary:hover"))).toBe(true);
    // highlight fails only as state text (ghost hover): no role pair has it as foreground, so its control has no flag.
    expect(roleFlag(presets.voicebox, "highlight")).toBe("");
    expect(statesFlag(presets.neutral)).not.toBe(""); // chip-filter hover 4.34, dark destructive 2.89
  });

  test("a section's flag counts its failing colour controls; a dark-only failure says so", () => {
    const status = ["destructive", "destructive-foreground", "success", "warning", "warning-foreground", "info"];
    expect(readFlag(sectionFlag(presets.rawblock, status))!.count).toBe(3);
    expect(sectionFlag(presets.rawblock, ["background", "foreground"])).toBe("");
    const dark = readFlag(roleFlag(presets.neutral, "destructive-foreground"))!;
    expect(dark.modes).toEqual(["dark"]);
    expect(dark.ratio).toBe(2.89);
  });
});
