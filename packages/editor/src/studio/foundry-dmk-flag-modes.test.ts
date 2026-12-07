// V1 (foundry-dmk) — builder's test beside the code: a colour control's contrast flag speaks for the modes being
// edited (W-DoD step 6). After step 4 designs VoiceBox's dark (a copy with the fixture's warning #CA8A04), fixing
// Warning to #854D0E in Light clears the flag beside Warning, while the footer summary still counts dark's pair.
import { describe, expect, test } from "bun:test";
import { presets, type Bundle } from "@foundry/engine";
import { designMode } from "../preview/editing";
import { contrastSummary, readFlag, roleFlag, sectionFlag } from "./contrast";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** VoiceBox after W-DoD step 4 (light Canvas #123456, dark designed from its copy) and step 6's light fix. */
function afterStep6(): Bundle {
  const b = clone(presets.voicebox);
  b.modes.light.roles.background = "#123456";
  const d = clone(designMode(b, "dark"));
  d.modes.light.roles.warning = "#854D0E";
  return d;
}

describe("contrast flags follow the editing modes (foundry-dmk)", () => {
  test("Light: the fixed light Warning carries no flag; dark's failing Warning pair does not flag it", () => {
    const b = afterStep6();
    expect(b.modes.dark.unset).toBe(false);
    expect(b.modes.dark.roles.warning).toBe(presets.voicebox.modes.light.roles.warning);
    expect(roleFlag(b, "warning", ["light"])).toBe("");
    const dark = readFlag(roleFlag(b, "warning", ["dark"]));
    expect(dark?.modes).toEqual(["dark"]);
    // Both (linked) edits both values, so both modes speak.
    expect(readFlag(roleFlag(b, "warning", ["light", "dark"]))?.modes).toEqual(["dark"]);
    // With no modes named, every mode counts (the default the panel's callers had).
    expect(roleFlag(b, "warning")).toBe(roleFlag(b, "warning", ["light", "dark"]));
  });

  test("a section's flag counts only the edited modes; the footer summary still counts every mode", () => {
    const b = afterStep6();
    const light = readFlag(sectionFlag(b, ["warning"], ["light"]));
    expect(light).toBeNull();
    expect(readFlag(sectionFlag(b, ["warning"], ["dark"]))?.count).toBe(1);
    expect(contrastSummary(b).pairs.some((p) => !p.pass && p.mode === "dark" && p.fg === "warning")).toBe(true);
  });
});
