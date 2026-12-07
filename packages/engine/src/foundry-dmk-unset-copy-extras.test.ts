// V1 (foundry-dmk) — builder's tests beside the code for the `unset` dark copy (R2, I-08; E3 AC 1, 6, 7).
// An unset dark mode is the copy the bundle stores (taken from light when the mode was created), not a live
// mirror of light: W-DoD step 4 edits light's Canvas and the unset dark pane must not change, and the locked
// foundry-dmk-walk test 2 edits light on an imported RawBlock and expects export → import to give the same
// bundle back. So the DESIGN.md keeps the copy's drift from light in `foundry.dark-copy` (never `foundry.dark`,
// never theme.css or tokens.json), the importer and fillRoles give it back, and bundle.foundry.json agrees.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { canonicalBundle, exportDesignMd, exportFiles, fillRoles, importDesignMd, presets } from "./index.ts";
import type { Bundle } from "./schema.ts";

const fixture = (name: string) => readFileSync(join(import.meta.dir, "..", "..", "..", "fixtures", "design-md", name), "utf8");
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** RawBlock as `foundry import` stores it, then light's Canvas edited (the locked spec's `edited`). */
function drifted(): Bundle {
  const b = fillRoles(importDesignMd(fixture("rawblock.DESIGN.md")).bundle!);
  const e = clone(b);
  e.modes.light.roles.background = "#FAF0E6";
  return e;
}

describe("unset dark copy (foundry-dmk)", () => {
  test("a drifted unset copy round-trips: import(export(b)) deep-equals b, and fillRoles keeps it", () => {
    const e = drifted();
    expect(e.modes.dark.unset).toBe(true);
    expect(e.modes.dark.roles.background).toBe("#FFFFFF");
    const back = importDesignMd(exportDesignMd(e));
    expect(back.report.errors).toEqual([]);
    expect(back.bundle).toEqual(e);
    expect(fillRoles(back.bundle!)).toEqual(e);
  });

  test("the drift rides in foundry.dark-copy only: no foundry.dark, no dark block in theme.css, no dark in tokens.json", () => {
    const files = exportFiles(drifted());
    const md = files["design/DESIGN.md"]!;
    const fm = md.slice(0, md.indexOf("\n---\n", 4));
    expect(fm).toMatch(/^ {2}dark-copy:\n {4}background: "#FFFFFF"$/m);
    expect(fm).not.toMatch(/^ {2}dark:/m);
    expect(files["design/theme.css"]).not.toContain(".dark");
    expect(Object.keys(JSON.parse(files["design/tokens.json"]!))).not.toContain("dark");
    // The Agent Prompt Guide names the key and says it is not a theme.
    expect(md).toContain("- `dark-copy` — not a dark theme.");
  });

  test("bundle.foundry.json writes the same stored copy the DESIGN.md gives back (export → import → export stable)", () => {
    const e = drifted();
    expect(canonicalBundle(e).modes.dark.roles.background).toBe("#FFFFFF");
    const f1 = exportFiles(e);
    const f2 = exportFiles(importDesignMd(f1["design/DESIGN.md"]!).bundle!);
    expect(Object.keys(f1).filter((k) => f1[k] !== f2[k])).toEqual([]);
  });

  test("presets and fresh imports: the copy matches light, so there is no dark-copy key", () => {
    for (const name of ["rawblock", "voicebox"] as const) {
      expect(exportDesignMd(presets[name])).not.toContain("dark-copy");
    }
    const fresh = fillRoles(importDesignMd(fixture("voicebox.DESIGN.md")).bundle!);
    expect(fresh.modes.dark.roles).toEqual(fresh.modes.light.roles);
    expect(exportDesignMd(fresh)).not.toContain("dark-copy");
  });

  test("includeUnset exports the stored copy as foundry.dark (unset: true first) and nothing in dark-copy", () => {
    const md = exportDesignMd(drifted(), { includeUnset: true });
    expect(md).not.toContain("dark-copy");
    const back = importDesignMd(md).bundle!;
    expect(back.modes.dark).toEqual(drifted().modes.dark);
  });
});
