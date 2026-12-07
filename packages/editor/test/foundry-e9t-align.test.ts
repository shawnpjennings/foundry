// foundry-e9t — light and dark stay in line: the twin-height hold (CODE PASS).
// Codifies the acceptance criteria of foundry-e9t:
//   CODE PASS — bun test passes.
//   1. The same section sits at the same height in both panes at 1440 (the browser spec, e2e/specs/foundry-e9t-*).
//   2. The cold-start fix (foundry-5mz) still holds: cli/test/foundry-5mz-cold-start.test.ts.
// The fix is packages/editor/src/preview/align.ts (alignPane): parts of the sink that skip rendering off screen
// (content-visibility: auto) are paired with their twin in the other pane, and a skipped twin is held at the
// rendered one's height. It needs a real layout engine, so this unit test loads the module, as written, into a
// headless Chromium page (no studio, no dev server) with two synthetic panes: same parts, real heights unlike the
// placeholder, the dark pane pushed far down by a banner so that one twin renders while the other is skipped.
// Written 2026-10-02.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { withPage } from "../../../e2e/helpers/browser.ts";

const source = readFileSync(join(import.meta.dir, "..", "src", "preview", "align.ts"), "utf8");
/** align.ts as a plain script: types stripped, its export put on window. */
const script = new Bun.Transpiler({ loader: "ts" }).transformSync(source).replace(/^export\s+/gm, "") + "\nwindow.alignPane = alignPane;\n";

const BANNER = 6000; // the dark pane starts this far below the light one: its parts never come on screen here
const HEIGHTS = [520, 180, 760, 260, 640, 330, 900, 210];

const page = (withAlign: boolean) => `<!doctype html><html><head><style>
  body { margin: 0; }
  #scroller { height: 700px; overflow-y: auto; }
  #row { display: flex; gap: 20px; align-items: flex-start; }
  .pane { width: 400px; }
  .fks-section { content-visibility: auto; contain-intrinsic-size: auto 24rem; }
  .fks-section h2 { margin: 0; height: 30px; }
  .banner { height: ${BANNER}px; }
</style></head><body><div id="scroller"><div id="row">
  ${["light", "dark"].map((m) => `<div class="pane" id="${m}">${m === "dark" ? '<div class="banner"></div>' : ""}${HEIGHTS.map((h, i) => `<section class="fks-section"><h2>Section ${i}</h2><div style="height:${h}px"></div></section>`).join("")}</div>`).join("")}
</div></div>${withAlign ? "<script>/*ALIGN*/</script>" : ""}</body></html>`;

/** Heading tops, dark minus light, per section; and the held sizes. */
const measure = () => {
  const tops = (id: string) => Array.from(document.querySelectorAll(`#${id} h2`)).map((h) => h.getBoundingClientRect().top);
  const l = tops("light"), d = tops("dark");
  return { drift: l.map((t, i) => Math.round(d[i]! - t)), held: Array.from(document.querySelectorAll("#dark .fks-section")).map((s) => (s as HTMLElement).style.blockSize) };
};

async function run(withAlign: boolean) {
  return withPage(async (p) => {
    await p.setContent(page(withAlign).replace("/*ALIGN*/", ""));
    if (withAlign) {
      await p.addScriptTag({ content: script });
      await p.evaluate(() => { const w = window as any; w.alignPane(document.getElementById("light")); w.alignPane(document.getElementById("dark")); });
    }
    // Scroll down through the light pane (its sections render; the dark twins, a banner lower, stay off screen).
    const s = p.locator("#scroller");
    for (const top of [0, 800, 1600, 2400, 3200]) {
      await s.evaluate((el, t) => { el.scrollTop = t; }, top);
      await p.waitForTimeout(120);
    }
    await s.evaluate((el) => { el.scrollTop = 0; });
    await p.waitForTimeout(200);
    return p.evaluate(measure);
  });
}

// 2026-10-04 (foundry-vdq): each test's timeout is sized to the worst case measured on this
// host: 2.6 s for the slowest test, 5 runs in a row of this file and its sibling (e9t-align, 9nm-keep-place) with a
// parallel load (load average 4.9-5.7: three E10 scratch builds, a V2 walk run), all green; alone 0.7-2.3 s. TIMEOUT_MS
// is about ten times that. The 60 s timeouts that failed before were not slowness: a Playwright call in a
// bun process that had just run a failing browser test never returned, so a longer timeout cannot help
// and a shorter one fails that case sooner.
const TIMEOUT_MS = 30_000;

describe("foundry-e9t CODE PASS — alignPane holds a skipped twin at its rendered height", () => {
  test("with alignPane: every section heading is exactly the banner apart in the two panes", async () => {
    const { drift } = await run(true);
    expect(drift).toEqual(HEIGHTS.map(() => BANNER));
  }, TIMEOUT_MS);

  test("with alignPane: the skipped dark twins are held at the light parts' real heights (inline block-size)", async () => {
    const { held } = await run(true);
    // the first dark sections were scrolled past while their light twins rendered: they carry a hold
    const holds = held.filter((h) => h !== "");
    expect(holds.length).toBeGreaterThan(0);
    for (const h of holds) expect(HEIGHTS.map((x) => `${x + 30}px`)).toContain(h);
  }, TIMEOUT_MS);

  test("control: without it the panes drift (the bug the module fixes), so the test above can fail", async () => {
    const { drift } = await run(false);
    expect(drift.some((d) => Math.abs(d - BANNER) > 2)).toBe(true);
  }, TIMEOUT_MS);
});
