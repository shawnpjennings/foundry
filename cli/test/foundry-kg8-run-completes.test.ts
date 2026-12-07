// foundry-kg8 — a bun test run that drives a browser always ends (pass or fail, never hangs) (CODE PASS).
// Codifies the acceptance criteria of foundry-kg8:
//   CODE PASS — cli/test/foundry-3ni-export-proof.test.ts completes (pass or fail, never hangs) 3 runs in a row, with a
//               test that fails before a browser test
//   1. The browser checks of the bun tests (E7, E10, the unit tests that load a page) run where Playwright's process
//      launch is reliable (Node via Playwright's runner, or a child process per check), or bun's issue is pinned and
//      worked around.
//   2. A run killed at any point leaves no scratch server or folder (the watchdog stays).
// 2026-10-11. Evidence of the CODE PASS line on the real file: 
// 2026-10-11 02:23-04:13, three consecutive E10 runs on an idle host, 5/5 each, 34/35/39 min, then one beside the
// studio and a looping K3 spec (the reliability notes § foundry-kg8). An E10 run takes
// 35 min, so this test proves the shape, not the duration:
//   1. AC 1: the E10 file drives no browser in its own process: every page read goes through readInChild
//      (e2e/helpers/child-page.ts, a Node child with a hard deadline); it never imports playwright or calls launch().
//   2. CODE PASS shape, 3 runs in a row: a bun test file whose first test fails and whose second test reads a page
//      through readInChild (the E10 pattern) is run 3 times, each as its own `bun test` process under an external
//      deadline. Each run ends by itself (not killed), reports 1 fail and 1 pass, and the browser test after the failure
//      passes.
//   3. AC 2: a run killed with SIGKILL mid-test leaves no scratch folder: the folder it registered with the watchdog
//      (e2e/helpers/scratch.ts `reaper`) is gone after the kill (the watchdog sweeps it).
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root, tmp } from "./helpers/cli.ts";

const dir = tmp("kg8");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const RUN_DEADLINE_MS = 4 * 60_000;

/** Run `bun test <file>` in its own process; kill it at the deadline. */
async function runBunTest(file: string, deadlineMs: number): Promise<{ code: number | null; killed: boolean; out: string; ms: number }> {
  const t0 = Date.now();
  const proc = Bun.spawn(["bun", "test", file], { cwd: root, stdout: "pipe", stderr: "pipe" });
  let killed = false;
  const timer = setTimeout(() => { killed = true; proc.kill("SIGKILL"); }, deadlineMs);
  const [o, e] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  const code = await proc.exited;
  clearTimeout(timer);
  return { code, killed, out: o + e, ms: Date.now() - t0 };
}

describe("foundry-kg8: browser-driving bun tests end", () => {
  test("1. the E10 file reads pages only through readInChild (no Playwright in the bun process)", () => {
    const src = readFileSync(join(root, "cli/test/foundry-3ni-export-proof.test.ts"), "utf8");
    expect(src, "E10 imports readInChild").toMatch(/import \{ readInChild \} from "\.\.\/\.\.\/e2e\/helpers\/child-page\.ts"/);
    expect(src, "E10 imports no playwright in its own process").not.toMatch(/from ["'](?:@playwright\/test|playwright(?:-core)?)["']/);
    expect(src, "E10 launches no browser in its own process").not.toMatch(/chromium\.launch\(|\.launch\(\{/);
    expect((src.match(/readInChild[<(]/g) ?? []).length, "E10's page reads go through readInChild").toBeGreaterThan(0);
  });

  test("2. a file with a failing test before a browser test (read in a child) ends by itself, 3 runs in a row", async () => {
    const file = join(dir, "fails-then-reads.test.ts");
    writeFileSync(
      file,
      `import { expect, test } from "bun:test";
import { readInChild } from ${JSON.stringify(join(root, "e2e/helpers/child-page.ts"))};
test("fails first", () => { expect("this test").toBe("failing on purpose"); });
test("then reads a page in a child", () => {
  const html = "<!doctype html><title>kg8</title><h1 id='kg8'>after the failure</h1>";
  const text = readInChild<string>("async (page, args) => { await page.setContent(args.html); return await page.locator('#kg8').innerText(); }", { html }, { timeoutMs: 120_000 });
  expect(text).toBe("after the failure");
}, 150_000);
`,
    );
    const runs: string[] = [];
    for (let i = 1; i <= 3; i++) {
      const r = await runBunTest(file, RUN_DEADLINE_MS);
      runs.push(`run ${i}: exit ${r.code}, ${r.killed ? "KILLED at the deadline" : "ended by itself"}, ${Math.round(r.ms / 1000)} s`);
      expect(r.killed, `run ${i} ended by itself (no hang)\n${r.out.slice(-2000)}`).toBe(false);
      expect(r.out, `run ${i}: the first test failed`).toMatch(/\(fail\) fails first/);
      // Off a terminal bun prints only failing tests by name; the file has two tests, so "1 pass" with the first one
      // failing is the browser test after the failure passing.
      expect(r.out, `run ${i}: the browser test after the failure did not fail`).not.toMatch(/\(fail\) then reads a page in a child/);
      expect(r.out, `run ${i}: 1 pass (the browser test)`).toMatch(/^\s*1 pass$/m);
      expect(r.out, `run ${i}: 1 fail`).toMatch(/^\s*1 fail$/m);
      expect(r.code, `run ${i}: exit code (a failed test)`).toBe(1);
    }
    console.log(`foundry-kg8: ${runs.join("; ")}`);
  }, 3 * RUN_DEADLINE_MS + 60_000);

  test("3. a run killed with SIGKILL mid-test leaves no scratch folder (the watchdog sweeps it)", async () => {
    const victim = join(dir, "victim");
    mkdirSync(victim, { recursive: true });
    const file = join(dir, "killed-mid-test.test.ts");
    const scratch = join(dir, "foundry-scratch-kg8-victim");
    writeFileSync(
      file,
      `import { test } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { reaper } from ${JSON.stringify(join(root, "e2e/helpers/scratch.ts"))};
test("registers a scratch folder, then waits to be killed", async () => {
  const w = reaper("kg8");
  mkdirSync(${JSON.stringify(scratch)}, { recursive: true });
  w.track({ dir: ${JSON.stringify(scratch)} });
  writeFileSync(${JSON.stringify(join(victim, "ready"))}, "1");
  await new Promise(() => {});
}, 600_000);
`,
    );
    const proc = Bun.spawn(["bun", "test", file], { cwd: root, stdout: "ignore", stderr: "ignore" });
    const t0 = Date.now();
    while (!existsSync(join(victim, "ready")) && Date.now() - t0 < 60_000) await Bun.sleep(200);
    expect(existsSync(scratch), "the run made and registered its scratch folder").toBe(true);
    proc.kill("SIGKILL");
    await proc.exited;
    const t1 = Date.now();
    while (existsSync(scratch) && Date.now() - t1 < 60_000) await Bun.sleep(500);
    console.log(`foundry-kg8: killed run's scratch folder ${existsSync(scratch) ? "STILL THERE" : `swept in ${Math.round((Date.now() - t1) / 1000)} s`}`);
    expect(existsSync(scratch), "the killed run's scratch folder is gone").toBe(false);
  }, 3 * 60_000);
});
