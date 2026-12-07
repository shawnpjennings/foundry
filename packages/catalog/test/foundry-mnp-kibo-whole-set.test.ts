// foundry-mnp — Kibo UI, the whole set, checked name by name (CODE PASS).
// Codifies the acceptance criteria of foundry-mnp:
//   CODE PASS — id-named test: every name in packages/catalog/registries/kibo/items-2026-10-02.txt (40) is installed,
//   compared name by name; a count alone does not pass. The 13 Radix items are ported, not skipped.
//   4. Each in the registry export (E10 re-run is the export proof's own test).
// The names come from the snapshot FILE; each must be a Kibo catalog entry (`<name>`, or `kibo-<name>` where shadcn core
// has the name), its file under components/kibo-ui, and its item in each preset's registry export. No Kibo item may
// import Radix (the 13 are ported to Base UI).
// kanban (decision 19, 2026-10-03): E9's test stops using it (a local fixture item instead, batch 7), then kanban
// joins the catalog later. Its own test below is EXPECTED RED until then.
// The BROWSER half is e2e/specs/foundry-mnp-kibo-whole-set.spec.ts. Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { approvedNames, names } from "../../../e2e/helpers/snapshots.ts";
import { entryFor, fileOf, wholeSetFailures } from "./helpers/whole-set.ts";

const all = approvedNames("kibo");
const HELD = "kanban"; // decision 19: joins the catalog after this batch
const now = all.filter((n) => n !== HELD);

describe("foundry-mnp CODE PASS — Kibo UI, name by name", () => {
  test("the snapshot is read from its file: 40 names, kanban among them", () => {
    expect(all.length, "names in kibo/items-2026-10-02.txt").toBe(40);
    expect(all).toContain(HELD);
  });

  test("every name but kanban is a Kibo catalog entry with its file and its item in each preset's registry export", () => {
    const bad = wholeSetFailures("kibo", now, { prefix: "kibo" });
    expect(bad, `offered ${all.length} / checked here ${now.length} (kanban below); missing: ${names([...new Set(bad.map((b) => b.split(":")[0]!))])}`).toEqual([]);
  });

  test("no Kibo item imports Radix: the 13 Radix items are ported to Base UI, not skipped", () => {
    const radix: string[] = [];
    for (const n of now) {
      const e = entryFor("kibo", n, "kibo");
      if (!e) continue; // reported by the test above
      if (/from\s+["']@radix-ui\/|from\s+["']radix-ui["']/.test(readFileSync(fileOf(e), "utf8"))) radix.push(n);
    }
    expect(radix, "Kibo items whose source imports Radix").toEqual([]);
  });

  test("kanban is in the catalog and the registry export — EXPECTED RED until a later fix: decision 19, kanban joins the catalog after batch 7", () => {
    expect(wholeSetFailures("kibo", [HELD], { prefix: "kibo" }), "kanban (held in registries/kibo/pending until E9 uses a fixture item)").toEqual([]);
  });
});
