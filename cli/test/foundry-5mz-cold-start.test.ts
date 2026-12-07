// foundry-5mz — studio cold start: both preview panes paint soon after navigation on a fresh dev server (CODE PASS).
// Codifies the acceptance criteria of foundry-5mz:
//   CODE PASS — apps/studio cold start: first paint of both preview panes < 3.5s on a fresh 'vite' boot
//               (measured 5 cold runs, report each). Revised: the MEDIAN of
//               the 5 runs < 3.5s, and every run < 5.0s (the locked walks' 5s wait for the panes).
//               History: 2.5s was the first target; then a per-run 3.5s bound flaked under host load
//               (runs of 4.7-4.9s with other work running on the host), so 3.5s became the median's bound.
//   1. (cd e2e && playwright test specs/foundry-45t-walk.spec.ts) passes 5/5 cold runs — close-time evidence
//      (server killed between runs), recorded in the close notes; K1/K3/G1 green is held by their own specs.
//
// 2026-10-04, decision 22 (foundry-2ni): an absolute bar measured the machine as much
// as the studio (earlier code failed it under host load, 4.1-4.2 s, and passed idle). The studio is now timed RELATIVE
// TO A BASELINE PAGE on the same machine, in the same run, under the same load: the studio's own minimal page,
// /chrome-render (G1's static chrome: React, the chrome's stylesheet, no catalog, no preview), served by the same
// freshly booted dev server. Each of the 5 runs is a pair, interleaved so both halves see the same load: boot cold →
// time the baseline until its header band is visible → stop; boot cold → time the studio until both preview panes are
// visible → stop. A run's ratio is studio ÷ baseline; the bound is on the median ratio.
//
// The bound, measured on this host (2026-10-04, HEAD 0a6e90c): near idle (load average 1.5 before the run), the
// baseline painted in 465-553 ms and the studio in 2.30-2.66 s, ratios 4.20-5.41, median 4.80; with three scratch
// builds running beside it (load average 4.4-5.9), baseline 421-629 ms, studio 2.50-3.21 s, ratios 4.06-6.44, median
// 4.76; with a 4-process CPU burner beside it (load average 3.9-7.0), baseline 517-652 ms, studio 3.18-3.68 s (two of
// the five above the old 3.5 s), ratios 4.96-6.46, median 5.80. The absolute times moved with the machine; the ratio
// moved far less, which is the point. MEDIAN_RATIO = 7 is about 1.45 times the idle median and 1.2 times the median
// under the burner: a studio doing about half as much work again as today's fails it at idle. The regressions this test
// exists for cost more than that (the sink mounting all at once, foundry-6as; a second module waterfall, foundry-5mz).
// MAX_RATIO = 10 bounds every single pair, about 1.55 times the worst pair seen. Each half is a fresh `bun run dev`
// (vite --port 5190 --strictPort); Vite's dependency cache is left as is (the gate's webServer boots against the same
// cache). Needs port 5190 free; a busy port fails the test with the port named (batch 17, the owner 2026-10-20, audit #8):
// a skip let earlier tests' leaked studio servers hide this check in a full run (foundry-txc).
import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { withPage } from "../../e2e/helpers/browser.ts";

const root = join(import.meta.dir, "..", "..");
const BASE = "http://localhost:5190";
const STUDIO = "/?bundle=neutral&mode=light";
const BASELINE = "/chrome-render";
const RUNS = 5;
const MEDIAN_RATIO = 7; // median of studio ÷ baseline over the runs
const MAX_RATIO = 10; // every run

const answers = () => fetch(BASE).then((r) => r.ok, () => false);
const busy = await fetch(BASE).then(() => true, () => false);

/** Boot apps/studio's dev server fresh; resolve when it answers on 5190. */
async function boot(): Promise<{ stop: () => Promise<void>; bootMs: number }> {
  const t0 = performance.now();
  const proc = Bun.spawn(["bun", "run", "dev"], { cwd: join(root, "apps/studio"), stdout: "ignore", stderr: "ignore" });
  const stop = async () => {
    proc.kill();
    await proc.exited;
    // `bun run` may leave vite behind; wait until the port is free so the next half is cold.
    for (let i = 0; i < 40 && (await answers()); i++) await Bun.sleep(250);
  };
  while (performance.now() - t0 < 60_000) {
    if (proc.exitCode !== null) throw new Error(`studio dev server exited with ${proc.exitCode} before answering`);
    if (await answers()) return { stop, bootMs: performance.now() - t0 };
    await Bun.sleep(100);
  }
  await stop();
  throw new Error(`studio did not answer on ${BASE} within 60s`);
}

/** One cold half: boot, navigate to `path`, time until `ready` resolves, stop. */
async function cold(path: string, ready: (page: import("@playwright/test").Page) => Promise<unknown>): Promise<{ ms: number; bootMs: number }> {
  const server = await boot();
  try {
    const ms = await withPage(async (page) => {
      const t0 = performance.now();
      await page.goto(BASE + path, { waitUntil: "commit" });
      await ready(page);
      return performance.now() - t0;
    });
    return { ms, bootMs: server.bootMs };
  } finally {
    await server.stop();
  }
}

describe("foundry-5mz CODE PASS", () => {
  test(`both preview panes visible after navigation on a fresh dev server, relative to the baseline page ${BASELINE} on the same machine: median ratio of ${RUNS} cold pairs < ${MEDIAN_RATIO}, every pair < ${MAX_RATIO}`, async () => {
    expect(busy, `port 5190 is busy: ${BASE} is already answering; this test needs to boot the studio cold (stop the dev server or the leaked server and rerun)`).toBe(false);
    const ratios: number[] = [];
    for (let i = 1; i <= RUNS; i++) {
      const base = await cold(BASELINE, (page) => page.getByTestId("foundry-header").waitFor({ state: "visible", timeout: 15_000 }));
      const studio = await cold(STUDIO, (page) => Promise.all([
        page.getByTestId("foundry-preview-light").waitFor({ state: "visible", timeout: 15_000 }),
        page.getByTestId("foundry-preview-dark").waitFor({ state: "visible", timeout: 15_000 }),
      ]));
      const ratio = studio.ms / base.ms;
      ratios.push(ratio);
      console.log(`foundry-5mz: cold pair ${i}/${RUNS}: baseline ${Math.round(base.ms)}ms (server ${Math.round(base.bootMs)}ms), studio ${Math.round(studio.ms)}ms (server ${Math.round(studio.bootMs)}ms), ratio ${ratio.toFixed(2)}`);
    }
    expect(ratios.length).toBe(RUNS);
    const median = [...ratios].sort((a, b) => a - b)[Math.floor(RUNS / 2)]!;
    console.log(`foundry-5mz: median ratio ${median.toFixed(2)} (bound ${MEDIAN_RATIO}); max ${Math.max(...ratios).toFixed(2)} (bound ${MAX_RATIO})`);
    expect(median, `median studio ÷ baseline over ${RUNS} cold pairs: ${ratios.map((r) => r.toFixed(2)).join(", ")}`).toBeLessThan(MEDIAN_RATIO);
    for (const [i, r] of ratios.entries()) expect(r, `cold pair ${i + 1}: ratio ${r.toFixed(2)}`).toBeLessThan(MAX_RATIO);
  }, 600_000);
});
