// Builder's regression tests for E10 (foundry-3ni), beside the code. The locked oracle
// (cli/test/foundry-3ni-export-proof.test.ts, e2e/specs/foundry-3ni-walk.spec.ts) builds real scratch projects over
// the network; these pin, without network, the two export details the W-export walk found:
//   - HANDOFF.md names each family the way a person does ("Button", "Input", "Card", "Checkbox", "Chip"), next to
//     its table id, so an agent reading it as instructions finds what each family does in each state;
//   - a focus ring drawn with box-shadow (double-ring) appears at once in the exported CSS: the walk reads the focus
//     style the moment Tab lands, and families.css transitions box-shadow for 150 ms.
// Also: the install commands HANDOFF.md and the studio's Install tab share, and the studio's /r/<bundle>/ slug.
import { describe, expect, test } from "bun:test";
import { CATALOG } from "./catalog-list.ts";
import { exportFiles } from "./export/files.ts";
import { FAMILY_TITLES, bundleSlug, installCommands, installList, registryUrl } from "./export/handoff.ts";
import { FAMILIES } from "./interaction.ts";
import { presets } from "./presets/index.ts";
import { EXPORT_STATE_SELECTORS, familyRules, withFocusTiming } from "./registry/css.ts";
import { exportRegistry } from "./registry/index.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const FOCUS = `:where(${EXPORT_STATE_SELECTORS.focus.join(", ")})`;

describe("E10 foundry-3ni export proof — builder checks", () => {
  test("HANDOFF.md titles every family it describes for a reader (the walk's Button, Input, Card, Checkbox, Chip)", () => {
    for (const f of FAMILIES) expect(FAMILY_TITLES[f].title.length, f).toBeGreaterThan(0);
    for (const p of PRESETS) {
      const md = exportFiles(presets[p])["design/HANDOFF.md"]!;
      for (const word of ["Button", "Input", "Card", "Checkbox", "Chip"]) expect({ p, word, found: md.includes(word) }).toEqual({ p, word, found: true });
      expect(md).toContain("### Button, primary — `button-primary`");
      expect(md).toContain("### Checkbox — `checkbox` (also switch)");
    }
  });

  test("a box-shadow focus ring appears at once in the exported CSS; other focus styles and other states keep their timing", () => {
    expect(withFocusTiming(`.family-input${FOCUS}`, { "box-shadow": "0 0 0 2px red" })).toEqual({ "box-shadow": "0 0 0 2px red", "transition-duration": "0s" });
    expect(withFocusTiming(`.family-input${FOCUS}`, { "outline-width": "2px" })).toEqual({ "outline-width": "2px" });
    expect(withFocusTiming(".family-card", { "box-shadow": "var(--shadow)" })).toEqual({ "box-shadow": "var(--shadow)" });
    expect(withFocusTiming(`.family-input:where(:hover:not(:disabled))`, { "box-shadow": "x" })).toEqual({ "box-shadow": "x" });
    for (const p of PRESETS) {
      const b = presets[p];
      const item = JSON.parse(exportRegistry(b)["design/registry/input.json"]!);
      const focusRules = Object.entries(item.css as Record<string, Record<string, string>>).filter(([sel]) => sel.includes("family-input") && sel.endsWith(FOCUS));
      expect(focusRules.length, p).toBe(1);
      const [, decls] = focusRules[0]!;
      if (b.variants.focus === "double-ring") expect(decls["transition-duration"], p).toBe("0s");
      else expect(decls["transition-duration"], p).toBeUndefined();
      // the table's own rules are unchanged (familyRules reproduces styleFor; see foundry-g3a-registry-extras)
      for (const [, d] of familyRules(b.variants, "input")) expect(d["transition-duration"]).toBeUndefined();
    }
  });

  test("the install commands: one per catalog component from design/registry/, then Iconify, in HANDOFF.md and the Install tab", () => {
    const cmds = installCommands();
    expect(cmds.length).toBe(CATALOG.length + 1);
    expect(cmds.at(-1)).toBe("npm install @iconify/react");
    for (const p of PRESETS) {
      const b = presets[p];
      const md = exportFiles(b)["design/HANDOFF.md"]!.split("\n");
      const tab = installList(b).split("\n");
      for (const c of cmds) {
        expect(md).toContain(c);
        expect(tab).toContain(c);
      }
      expect(registryUrl(b)).toBe(`http://localhost:5190/r/${bundleSlug(b.name)}/`);
      expect(bundleSlug(b.name)).toBe(p);
    }
  });
});
