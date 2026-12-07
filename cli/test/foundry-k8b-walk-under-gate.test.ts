// foundry-k8b — the W-U2 walk passes under the gate in < 30s (CODE PASS).
// Codifies the acceptance criteria of foundry-k8b:
//   CODE PASS — foundry-1i8-walk.spec.ts passes under the gate (< 30s) on this host, after the locked
//               e2e config stops taking DOM snapshots (trace: { mode: 'retain-on-failure', snapshots: false }).
// AC revised: the per-step budgets were dropped; "1i8-controls 14/14, U1/K3
// regressions, < 100ms latency" is held by those beads' own locked specs, not this file.
// "3 cold runs" is the close-time evidence (recorded in the close notes); this file is one cold run.
// Root cause (bead notes): trace 'retain-on-failure' snapshotted the 4,325-element DOM before/after each
// of the walk's 644 calls (~20s). Runs the spec exactly as the close gate does: from e2e/, the gate's
// pw_cmd (./node_modules/.bin/playwright test), here with the JSON reporter so durations can be read.
// Needs port 5190 free (the config's webServer boots a fresh studio); skipped with a reason otherwise.
// Written 2026-09-29.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..");
const e2e = join(root, "e2e");
const SPEC = "specs/foundry-1i8-walk.spec.ts";
const URL = "http://localhost:5190";
const BUDGET_MS = 30_000;

const busy = await fetch(URL).then(() => true, () => false);
if (busy) console.warn(`foundry-k8b: SKIPPED — ${URL} is already answering; this test needs a cold webServer boot (stop the dev server and rerun).`);

interface Result { status: string; duration: number }

let run: Promise<{ code: number; out: string; report: any }> | undefined;
/** One gate-style run of the W-U2 walk, shared by the tests below. */
function walk() {
  run ??= (async () => {
    const proc = Bun.spawn(["./node_modules/.bin/playwright", "test", SPEC, "--reporter=json"], {
      cwd: e2e,
      stdout: "pipe",
      stderr: "pipe",
      env: { ...process.env, CI: "" },
    });
    const [stdout, stderr, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
    let report: any = null;
    try { report = JSON.parse(stdout); } catch { /* reported below */ }
    return { code, out: stdout.slice(0, 4000) + stderr.slice(0, 4000), report };
  })();
  return run;
}

function result(report: any): Result {
  const specs = (report?.suites ?? []).flatMap(function all(s: any): any[] { return [...(s.specs ?? []), ...(s.suites ?? []).flatMap(all)]; });
  expect(specs.length, "the walk spec ran exactly one test").toBe(1);
  const results: Result[] = specs[0].tests[0].results;
  return results.at(-1)!;
}

describe("foundry-k8b CODE PASS", () => {
  test("the locked e2e config takes no per-action DOM snapshots (trace snapshots: false)", () => {
    const cfg = readFileSync(join(e2e, "playwright.config.ts"), "utf8");
    expect(cfg).toMatch(/trace:\s*\{\s*mode:\s*"retain-on-failure",\s*snapshots:\s*false\s*\}/);
  });

  test.skipIf(busy)("W-U2 walk passes under the gate's runner, cold, in < 30s", async () => {
    const { code, out, report } = await walk();
    expect(report, `JSON report from the gate's runner:\n${out}`).not.toBeNull();
    const r = result(report);
    console.log(`foundry-k8b: W-U2 walk ${r.status} in ${(r.duration / 1000).toFixed(1)}s (run incl. webServer boot ${(report.stats.duration / 1000).toFixed(1)}s)`);
    expect(code, out).toBe(0);
    expect(r.status).toBe("passed");
    expect(report.stats.unexpected + report.stats.flaky).toBe(0);
    expect(r.duration).toBeLessThan(BUDGET_MS);
  }, 180_000);
});
