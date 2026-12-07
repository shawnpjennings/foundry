// foundry-77j — shadcn core, the whole set, checked name by name (CODE PASS).
// Codifies the acceptance criteria of foundry-77j:
//   CODE PASS — id-named test: every name in packages/catalog/registries/shadcn/items-2026-10-02.txt is installed (or
//   listed by name as an owner-approved exclusion), compared name by name; a count alone does not pass.
//   3. Each in the registry export (… E10 re-run is the export proof's own test).
// decision 16 (2026-10-03): `form` is excluded by name, reason "empty upstream" (its base-vega item has no files and
// no dependencies): 62 of 63. Decision 15: "the approved install set, checked name by name".
// The names come from the snapshot FILE (e2e/helpers/snapshots.ts reads it); each must be a core catalog entry, its file
// under components/ui, and its item in the registry export of every preset. The BROWSER half is
// e2e/specs/foundry-77j-shadcn-whole-set.spec.ts. Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { EXCLUSIONS, approvedNames, names, snapshotNames } from "../../../e2e/helpers/snapshots.ts";
import { entryFor, root, wholeSetFailures } from "./helpers/whole-set.ts";

const all = snapshotNames("shadcn");
const approved = approvedNames("shadcn");

describe("foundry-77j CODE PASS — shadcn core, name by name", () => {
  test("the snapshot is read from its file: 63 names, form the one named exclusion (62 approved)", () => {
    expect(all.length, "names in shadcn/items-2026-10-02.txt").toBe(63);
    expect(Object.keys(EXCLUSIONS.shadcn ?? {})).toEqual(["form"]);
    expect(all).toContain("form");
    expect(approved).not.toContain("form");
  });

  test("every approved name is a core catalog entry with its file and its item in each preset's registry export", () => {
    const bad = wholeSetFailures("core", approved);
    const installed = approved.filter((n) => !bad.some((b) => b.startsWith(`${n}:`)));
    expect(bad, `offered ${all.length} / approved ${approved.length} / installed ${installed.length}; missing: ${names(approved.filter((n) => !installed.includes(n)))}`).toEqual([]);
  });

  test("the exclusion is named, with its reason, in docs/registries.md (form: not installed, nothing to install)", () => {
    const doc = readFileSync(join(root, "docs", "registries.md"), "utf8");
    const row = doc.split("\n").find((l) => /^\|\s*`form`/.test(l)) ?? "";
    expect(row, "a docs/registries.md row for form").not.toBe("");
    expect(row).toMatch(/not installed/i);
    expect(row).toMatch(/no files/i);
    expect(entryFor("core", "form"), "form is not in the catalog (nothing to install)").toBeUndefined();
  });
});
