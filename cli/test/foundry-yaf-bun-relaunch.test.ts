// foundry-yaf — a second Playwright browser launch in one bun process must not hang (CODE PASS).
// Codifies the acceptance criteria of foundry-yaf:
//   CODE PASS — 10 launch/close cycles in one bun process on a second machine; e9t-align, qqj and sak pass there.
// Found by a second machine full run of 2026-10-20: under bun 1.3.10 on kernel 7.0 (Ubuntu 26.04) the second chromium.launch in a
// process usually never returned, so foundry-e9t-align, -qqj and -sak stalled to their deadlines. bun 1.4.3 does not.
// This file opens a browser through e2e/helpers/browser.ts (as those tests do) RUNS times in one process, each cycle
// under its own deadline, so a regression is a fast failure naming the cycle, not a stall. Written in batch 17.
import { describe, expect, test } from "bun:test";
import { withPage } from "../../e2e/helpers/browser.ts";

const RUNS = 10;
const CYCLE_MS = 20_000; // one cycle measured 0.7-0.9 s on two machines (2026-10-20); about twenty times that

describe("foundry-yaf CODE PASS — repeated browser launches in one bun process", () => {
  test(`${RUNS} launch/evaluate/close cycles, each within ${CYCLE_MS / 1000} s (bun ${Bun.version})`, async () => {
    for (let i = 1; i <= RUNS; i++) {
      const cycle = withPage(async (page) => {
        await page.setContent("<div id=s style='height:700px;overflow:auto'><div style='height:5000px'></div></div>");
        // the waits matter: without them bun 1.3.10 got through all ten cycles (checked 2026-10-20); e9t-align waits the same way
        for (let k = 0; k < 5; k++) {
          await page.locator("#s").evaluate((el, t) => { el.scrollTop = t; }, k * 800);
          await page.waitForTimeout(120);
        }
        return page.evaluate(() => 1);
      });
      const deadline = new Promise<"stalled">((r) => setTimeout(() => r("stalled"), CYCLE_MS));
      expect(await Promise.race([cycle, deadline]), `cycle ${i}/${RUNS} did not finish`).toBe(1);
    }
  }, RUNS * CYCLE_MS + 10_000);
});
