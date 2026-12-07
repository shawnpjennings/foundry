// foundry-qwt — Origin UI (coss ui), the whole set: 54 primitives and 510 particles, checked name by name (CODE PASS).
// Codifies the acceptance criteria of foundry-qwt:
//   CODE PASS — id-named test: every name in packages/catalog/registries/coss/particles-2026-10-02.txt (510) and every
//   name in coss/ui-2026-10-02.txt (54 primitives) is installed under components/origin, compared name by name (a count
//   alone does not pass); discipline (colour + shape) passes for every file.
//   4. All 510 in the registry export (E10 re-run is the export proof's own test).
//   5. Close notes carry the coverage line: offered 510 / installed 510 / missing (names) none.
// the owner 2026-10-02 07:08: all 510 particles; no subset, sample or representative set.
// Each primitive is an Origin catalog entry (`<name>`, or `origin-<name>` where shadcn core has the name), each particle
// keeps its coss name; each file is under components/origin and each item is in every preset's registry export.
// Discipline: `bun run discipline` and `bun run discipline --shape` on components/origin report nothing.
// The BROWSER half is e2e/specs/foundry-qwt-origin-whole-set.spec.ts. Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { approvedNames, names } from "../../../e2e/helpers/snapshots.ts";
import { entryFor, root, wholeSetFailures } from "./helpers/whole-set.ts";

const primitives = approvedNames("coss-ui");
const particles = approvedNames("coss-particles");
const missing = (bad: string[]) => names([...new Set(bad.map((b) => b.split(":")[0]!))]);

describe("foundry-qwt CODE PASS — Origin UI, name by name", () => {
  test("the snapshots are read from their files: 54 primitives, 510 particles", () => {
    expect(primitives.length).toBe(54);
    expect(particles.length).toBe(510);
  });

  test("every coss primitive is an Origin catalog entry under components/origin, with its item in each preset's export", () => {
    const bad = wholeSetFailures("origin", primitives, { prefix: "origin" });
    for (const n of primitives) {
      const e = entryFor("origin", n, "origin");
      if (e && !e.path?.startsWith("origin/")) bad.push(`${n}: not under components/origin (${e.path})`);
    }
    expect(bad, `offered 54; missing: ${missing(bad)}`).toEqual([]);
  });

  test("every particle is an Origin catalog entry under components/origin, with its item in each preset's export", () => {
    const bad = wholeSetFailures("origin", particles);
    for (const n of particles) {
      const e = entryFor("origin", n);
      if (e && !e.path?.startsWith("origin/")) bad.push(`${n}: not under components/origin (${e.path})`);
    }
    expect(bad, `offered 510 / installed ${510 - new Set(bad.map((b) => b.split(":")[0])).size}; missing: ${missing(bad)}`).toEqual([]);
  });

  test("discipline (colour and shape) passes for every file under components/origin", () => {
    const dir = "packages/catalog/src/components/origin";
    for (const args of [["discipline", dir], ["discipline", "--shape", dir]]) {
      const r = Bun.spawnSync(["bun", "run", ...args], { cwd: root, stdout: "pipe", stderr: "pipe", timeout: 120_000 });
      const out = r.stdout.toString() + r.stderr.toString();
      expect(r.exitCode, `bun run ${args.join(" ")}:\n${out.slice(-3000)}`).toBe(0);
    }
  }, 150_000);
});
