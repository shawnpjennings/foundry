// foundry-y1l — the K3 kitchen-sink spec is stable at 1024 (CODE PASS).
// Codifies the acceptance criteria of foundry-y1l:
//   CODE PASS — foundry-45t-kitchen-sink.spec.ts passes on consecutive runs at HEAD (root cause named;
//               product fix, not a test edit).
// Root cause (bead notes, 8eaa640): off-screen entrance animations sat at opacity 0 and finished
// mid-test, so 'K3 at 1024 test 2' flaked 3/5; fixed in preview.css (.fks-cv .animate-in { animation: none }).
// The locked e2e config has one project (chromium, 1440) and the spec sets 1024 itself per describe,
// so this runs the whole spec file, --repeat-each=5, the way the close gate does: from e2e/, the gate's
// pw_cmd (./node_modules/.bin/playwright test), here with the JSON reporter so every result can be read.
// Needs port 5190 free (the config's webServer boots a fresh studio); skipped with a reason otherwise.
// Written 2026-09-30.
import { describe, expect, test } from "bun:test";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..");
const e2e = join(root, "e2e");
const SPEC = "specs/foundry-45t-kitchen-sink.spec.ts";
const URL = "http://localhost:5190";
const REPEAT = 5;

const busy = await fetch(URL).then(() => true, () => false);
if (busy) console.warn(`foundry-y1l: SKIPPED — ${URL} is already answering; this test needs a cold webServer boot (stop the dev server and rerun).`);

interface Run { title: string; status: string }

describe("foundry-y1l CODE PASS", () => {
  test.skipIf(busy)(`K3 kitchen-sink spec passes ${REPEAT}× in a row (--repeat-each=${REPEAT}), 1024 included`, async () => {
    const proc = Bun.spawn(["./node_modules/.bin/playwright", "test", SPEC, `--repeat-each=${REPEAT}`, "--reporter=json"], {
      cwd: e2e,
      stdout: "pipe",
      stderr: "pipe",
      env: { ...process.env, CI: "" },
    });
    const [stdout, stderr, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
    let report: any = null;
    try { report = JSON.parse(stdout); } catch { /* reported below */ }
    const out = stdout.slice(0, 4000) + stderr.slice(0, 4000);
    expect(report, `playwright JSON report:\n${out}`).not.toBeNull();

    const specs: { title: string; tests: any[] }[] = (report.suites ?? []).flatMap(function all(s: any, _i: number, _a: any[], at = ""): any[] {
      const here = [at, s.title].filter(Boolean).join(" › ");
      return [
        ...(s.specs ?? []).map((sp: any) => ({ title: `${here} › ${sp.title}`, tests: sp.tests })),
        ...(s.suites ?? []).flatMap((c: any) => all(c, 0, [], here)),
      ];
    });
    const runs: Run[] = specs.flatMap((s) => s.tests.flatMap((t: any) => t.results.map((r: any) => ({ title: s.title, status: r.status }))));
    // Every test in the spec ran REPEAT times, and the 1024 describe is among them.
    expect(specs.length, `specs in the report:\n${out}`).toBeGreaterThan(0);
    // (The JSON reporter may list each repeat as its own spec entry, so count distinct titles.)
    const distinct = new Set(specs.map((s) => s.title)).size;
    expect(runs.length, "results").toBe(distinct * REPEAT);
    expect(specs.some((s) => s.title.includes("K3 acceptance at 1024")), "the spec's 1024 describe ran").toBe(true);
    expect(runs.filter((r) => r.status !== "passed").map((r) => `${r.title}: ${r.status}`), `failures:\n${out}`).toEqual([]);
    expect(code, out).toBe(0);
  }, 900_000);
});
