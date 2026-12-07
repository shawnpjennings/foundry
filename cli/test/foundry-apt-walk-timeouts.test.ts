// foundry-apt — the W-U2 and W-K4 walk specs pass under host load (CODE PASS).
// Codifies the acceptance criteria of foundry-apt:
//   CODE PASS — id-named test: runs foundry-1i8-walk.spec.ts and foundry-mwz-walk.spec.ts 3 times each beside a CPU load
//               of ~4 (a burner process) and all 6 runs pass; the specs' timeouts are stated with the measured worst case
//   1. The two specs' timeout changes land through a test-author batch and the owner's re-tag (locked specs).
// 2026-10-11. Measured 2026-10-11: W-U2 ~33 s idle (timed out at 32 s, load ~4, on the 30 s
// default), now test.setTimeout(150_000); W-K4's "Change Primary" poll ran out at the 5 s default under load, now 30 s.
// The burner: four busy-looping child processes (load ~4) for the whole run, killed after. The specs run the way the gate
// runs them (e2e/'s own playwright, the dev server reused or booted on 5190).
import { afterAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./helpers/cli.ts";

const e2e = join(root, "e2e");
const SPECS = ["specs/foundry-1i8-walk.spec.ts", "specs/foundry-mwz-walk.spec.ts"];
const burners: ReturnType<typeof Bun.spawn>[] = [];
afterAll(() => { for (const b of burners) b.kill("SIGKILL"); });

describe("foundry-apt: walk specs sized for load", () => {
  test("the timeouts are stated in the specs", () => {
    const u2 = readFileSync(join(e2e, SPECS[0]!), "utf8");
    expect(u2, "W-U2 sets its own test timeout").toMatch(/test\.setTimeout\(150_000\)/);
    const k4 = readFileSync(join(e2e, SPECS[1]!), "utf8");
    expect(k4, "W-K4's Change Primary poll has a stated timeout").toMatch(/message: "the send button follows Primary", timeout: 30_000/);
  });

  test("3 runs each beside a load of ~4: all pass", async () => {
    for (let i = 0; i < 4; i++) burners.push(Bun.spawn(["bun", "-e", "for(;;){}"], { stdout: "ignore", stderr: "ignore" }));
    await Bun.sleep(5_000);
    const runs: string[] = [];
    for (const spec of SPECS) {
      for (let i = 1; i <= 3; i++) {
        const t0 = Date.now();
        const p = Bun.spawn(["./node_modules/.bin/playwright", "test", spec, "--workers=1", "--reporter=line"], { cwd: e2e, stdout: "pipe", stderr: "pipe", env: { ...process.env, CI: "" } });
        const [o, e] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
        const code = await p.exited;
        const load = readFileSync("/proc/loadavg", "utf8").split(" ")[0];
        runs.push(`${spec.replace("specs/", "")} #${i}: exit ${code}, ${Math.round((Date.now() - t0) / 1000)} s, load ${load}`);
        expect(code, `${spec} run ${i} beside the burner\n${(o + e).slice(-2000)}`).toBe(0);
      }
    }
    console.log(`foundry-apt:\n  ${runs.join("\n  ")}`);
  }, 40 * 60_000);
});
