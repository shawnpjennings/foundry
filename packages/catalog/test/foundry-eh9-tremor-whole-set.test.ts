// foundry-eh9 — Tremor, the whole set, checked name by name (CODE PASS).
// Codifies the acceptance criteria of foundry-eh9:
//   CODE PASS — id-named test: each of Tremor Raw's 39 components at ca4d588 is installed, by name (the list is the repo
//   tree's src/components at that commit, snapshotted to packages/catalog/registries/tremor/components-ca4d588.txt).
//   1. All 39, the 27 that duplicate core included under components/tremor; Radix parts ported to Base UI.
//   3. Each in the registry export (E10 re-run is the export proof's own test).
// The snapshot names Tremor's directories in PascalCase (AreaChart); the catalog and the gallery use kebab case
// (area-chart; `tremor-<name>` where shadcn core has the name). Each must be a Tremor catalog entry, its file under
// components/tremor, and its item in each preset's registry export; none imports Radix.
// The BROWSER half is e2e/specs/foundry-eh9-tremor-whole-set.spec.ts. Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { approvedNames, names, snapshotLines, SNAPSHOT_FILE } from "../../../e2e/helpers/snapshots.ts";
import { entryFor, fileOf, wholeSetFailures } from "./helpers/whole-set.ts";

const all = approvedNames("tremor");

describe("foundry-eh9 CODE PASS — Tremor, name by name", () => {
  test("the snapshot is read from its file: 39 component directories", () => {
    expect(snapshotLines(SNAPSHOT_FILE.tremor).length).toBe(39);
    expect(all).toContain("area-chart");
    expect(all).toContain("select-native");
  });

  test("every name is a Tremor catalog entry under components/tremor, with its item in each preset's registry export", () => {
    const bad = wholeSetFailures("tremor", all, { prefix: "tremor" });
    for (const n of all) {
      const e = entryFor("tremor", n, "tremor");
      if (e && !e.path?.startsWith("tremor/")) bad.push(`${n}: catalog entry ${e.name} is not under components/tremor (${e.path})`);
    }
    expect(bad, `offered ${all.length}; missing: ${names([...new Set(bad.map((b) => b.split(":")[0]!))])}`).toEqual([]);
  });

  test("no Tremor component imports Radix (ported to Base UI)", () => {
    const radix = all.filter((n) => {
      const e = entryFor("tremor", n, "tremor");
      return e ? /from\s+["']@radix-ui\/|from\s+["']radix-ui["']/.test(readFileSync(fileOf(e), "utf8")) : false;
    });
    expect(radix).toEqual([]);
  });
});
