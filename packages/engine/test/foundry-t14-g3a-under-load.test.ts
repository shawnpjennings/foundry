// foundry-t14 — the g3a extras tests pass under host load (CODE PASS).
// Codifies the acceptance criteria of foundry-t14:
//   CODE PASS — id-named test: packages/engine/src/foundry-g3a-registry-extras.test.ts passes 3 runs in a row with host
//               load at or above 6 (the export check given a timeout that fits the whole-catalog export, or the export
//               made faster)
//   1. The locked g3a test's timing is raised with the owner as a question, not edited.
// Item 1 is not a test: it is met by the tests batch itself (packages/engine/test/foundry-g3a-registry.test.ts tests 1 and
// 4 get a stated 60 s timeout there, and the change waits on the owner's re-tag).
//
// 2026-10-10. This file is the id-named test the gate runs (the extras file is a builder
// test beside the code, not under packages/*/test, and carries the g3a id). It makes the AC's condition itself: it starts
// seven busy loops (`sh -c 'while :; do :; done'`, each in its own process group, registered with the watchdog,
// e2e/helpers/scratch.ts `reaper`, and killed in afterAll), waits until the 1-minute load average reads 6 or more (at most
// 4 minutes), then runs `bun test packages/engine/src/foundry-g3a-registry-extras.test.ts` three times in a row, each in
// a child process with the file's own timeouts, the load read before each run. Every run must exit 0 with no failure, and
// the load must be 6 or more before each. The fix it holds is the extras file's stated 60 s timeout on its whole-catalog
// export checks (measured 4.79 s at load 0.8, 11.8-12.7 s at load 6.1-9.6), or a faster export; either passes.
// It loads the host for about three minutes: run it alone, never beside latency specs.
// Run on HEAD 8622fab at this batch. No network.
import { afterAll, describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { reaper } from "../../../e2e/helpers/scratch.ts";

const root = join(import.meta.dir, "..", "..", "..");
const EXTRAS = "packages/engine/src/foundry-g3a-registry-extras.test.ts";
const TARGET_LOAD = 6;
const BURNERS = TARGET_LOAD + 1; // the 1-minute average approaches the number of busy loops; seven reach 6 in ~2 min
const RAMP_MS = 4 * 60_000;
const RUNS = 3;

const watch = reaper("t14");
const burners: number[] = [];
const load1 = () => Number(readFileSync("/proc/loadavg", "utf8").split(" ")[0]);

function startBurners() {
  for (let i = 0; i < BURNERS; i++) {
    const p = spawn("sh", ["-c", "while :; do :; done"], { detached: true, stdio: "ignore" });
    p.unref();
    if (p.pid) {
      burners.push(p.pid);
      watch.track({ pid: p.pid });
    }
  }
}

function stopBurners() {
  for (const pid of burners.splice(0)) {
    try { process.kill(-pid, "SIGKILL"); } catch { /* already gone */ }
  }
  watch.done();
}

afterAll(() => stopBurners());

describe("foundry-t14 CODE PASS — the g3a extras tests pass 3 runs in a row at host load >= 6", () => {
  test(`${EXTRAS}: ${RUNS} runs in a row, each started with the 1-minute load average at or above ${TARGET_LOAD}`, async () => {
    startBurners();
    expect(burners.length, "busy loops started").toBe(BURNERS);
    const t0 = Date.now();
    while (load1() < TARGET_LOAD && Date.now() - t0 < RAMP_MS) await Bun.sleep(2_000);
    console.log(`foundry-t14: load ${load1()} after ${Math.round((Date.now() - t0) / 1000)} s with ${BURNERS} busy loops`);
    const runs: string[] = [];
    for (let i = 1; i <= RUNS; i++) {
      const before = load1();
      expect(before, `run ${i}: the 1-minute load average before it`).toBeGreaterThanOrEqual(TARGET_LOAD);
      const s = Date.now();
      const r = Bun.spawnSync([process.execPath, "test", EXTRAS], { cwd: root, stdout: "pipe", stderr: "pipe", timeout: 5 * 60_000 });
      const out = r.stdout.toString() + r.stderr.toString();
      const summary = out.split("\n").filter((l) => /^\s*\d+ (pass|fail)$|timed out|^\(fail\)/.test(l)).map((l) => l.trim()).join("; ");
      runs.push(`run ${i}: load ${before}, exit ${r.exitCode}, ${((Date.now() - s) / 1000).toFixed(1)} s: ${summary}`);
      console.log(`foundry-t14: ${runs.at(-1)}`);
      expect(r.exitCode, `run ${i} of ${EXTRAS} at load ${before}:\n${out.slice(-3000)}`).toBe(0);
      expect(out, `run ${i}: no failure`).toMatch(/^\s*0 fail$/m);
    }
    stopBurners();
    expect(runs.length).toBe(RUNS);
  }, RAMP_MS + RUNS * 5 * 60_000 + 60_000);
});
