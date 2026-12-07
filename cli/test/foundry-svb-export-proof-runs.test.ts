// foundry-svb — the export proof (E10) passes run after run, idle and under load (CODE PASS).
// Codifies the acceptance criteria of foundry-svb:
//   CODE PASS — cli/test/foundry-3ni-export-proof.test.ts passes 3 runs in a row on an idle machine and 1 run with the
//               studio dev server and a second test running
//   1. driveCell waits for computed values to settle (transitionend or two equal reads) before comparing.
//   2. Setup hook timeout sized to the measured worst case, stated in the test.
// 2026-10-11. The four runs were played (2026-10-11 02:23-
// 04:5x; the reliability notes § foundry-svb): idle 5/5, 5/5, 5/5 (34, 35, 39 min) and one
// beside the studio dev server with the K3 spec looping. An E10 run takes ~35 min, so this test holds the mechanisms and
// one more run:
//   1. AC 1: driveCell (e2e/helpers/proof.ts) awaits settle() before it compares, and settle waits for the element's
//      animations and transitions (getAnimations, subtree) and then for two equal reads of the cell's properties.
//   2. AC 2: the E10 file states its timeouts as measured (the setup worst case, in seconds) and its setup timeout is at
//      least that worst case.
//   3. [network] CODE PASS, one run: the E10 file in its own `bun test` process under an external deadline (60 min) ends
//      by itself with 5 pass and 0 fail.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./helpers/cli.ts";

const E10 = "cli/test/foundry-3ni-export-proof.test.ts";
const RUN_DEADLINE_MS = 60 * 60_000;

describe("foundry-svb: the export proof settles before it compares, and passes", () => {
  test("1. driveCell awaits settle() before comparing; settle waits for animations, then two equal reads", () => {
    const src = readFileSync(join(root, "e2e/helpers/proof.ts"), "utf8");
    const drive = src.slice(src.indexOf("export async function driveCell"));
    const body = drive.slice(0, drive.indexOf("\n}\n"));
    const settleAt = body.indexOf("await settle(");
    const compareAt = body.indexOf("cellMismatches(");
    expect(settleAt, "driveCell awaits settle()").toBeGreaterThan(-1);
    expect(compareAt, "driveCell compares (cellMismatches)").toBeGreaterThan(-1);
    expect(settleAt, "settle() comes before the comparison").toBeLessThan(compareAt);
    const settle = src.slice(src.indexOf("export async function settle"));
    const sBody = settle.slice(0, settle.indexOf("\n}\n"));
    expect(sBody, "settle waits for the element's animations and transitions").toMatch(/getAnimations\?\.\(\{\s*subtree:\s*true\s*\}\)/);
    expect(sBody, "settle waits on each animation's finished promise").toMatch(/\.finished/);
    expect(sBody, "settle compares two reads of the computed properties").toMatch(/if \(now === prev\) return;/);
  });

  test("2. the E10 setup timeout is stated as measured and is at least the measured worst case", () => {
    const src = readFileSync(join(root, E10), "utf8");
    const worst = [...src.matchAll(/setup (\d+) s idle and (\d+) s with other builds running/g)].flatMap((m) => [Number(m[1]), Number(m[2])]);
    expect(worst.length, "the header states the measured setup times").toBeGreaterThan(0);
    const setup = /const TIMEOUT = \{ setup: (\d+) \* MIN/.exec(src);
    expect(setup, "TIMEOUT.setup is set in minutes").not.toBeNull();
    const setupS = Number(setup![1]) * 60;
    console.log(`foundry-svb: setup timeout ${setupS} s; measured worst case ${Math.max(...worst)} s`);
    expect(setupS, "setup timeout ≥ the measured worst case").toBeGreaterThanOrEqual(Math.max(...worst));
  });

  test("3. [network] the E10 file, in its own process under a 60 min deadline: ends by itself, 5 pass, 0 fail", async () => {
    const t0 = Date.now();
    const proc = Bun.spawn(["bun", "test", E10], { cwd: root, stdout: "pipe", stderr: "pipe" });
    let killed = false;
    const timer = setTimeout(() => { killed = true; proc.kill("SIGKILL"); }, RUN_DEADLINE_MS);
    const [o, e] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
    const code = await proc.exited;
    clearTimeout(timer);
    const out = o + e;
    console.log(`foundry-svb: E10 run: exit ${code}, ${killed ? "KILLED at the deadline" : "ended by itself"}, ${Math.round((Date.now() - t0) / 60_000)} min`);
    expect(killed, `the E10 run ended by itself\n${out.slice(-3000)}`).toBe(false);
    expect(out, `E10: 5 pass\n${out.slice(-3000)}`).toMatch(/^\s*5 pass$/m);
    expect(out, "E10: 0 fail").toMatch(/^\s*0 fail$/m);
    expect(code, "E10 exit code").toBe(0);
  }, RUN_DEADLINE_MS + 5 * 60_000);
});
