// foundry-aow — keep-place keeps a scroll made in the page's first second (CODE PASS).
// Codifies the acceptance criteria of foundry-aow:
//   CODE PASS — id-named test: a scroll 200ms after load is kept when a drawer then opens.
// keep-place.ts (keepPlace) lets a place read at a press outrank one read at a scroll for PRESS_WINS_MS; counted from 0
// when nothing has been pressed, it also ignored every scroll in the page's first second (the 9nm unit test waits
// 1.1 s for that reason). Here the module is loaded as written into a headless Chromium page (no studio), the person
// scrolls the well 200 ms after keepPlace starts (a mouse wheel turn), and a drawer opens (the well narrows): the
// paragraph that was at the top of the view must stay at the top. The control (no keepPlace) shows the narrowing moves
// it far. Timeout 30 s, as the 9nm and e9t tests (foundry-vdq): the run takes ~2 s (2026-10-04).
// Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { withPage } from "../../../e2e/helpers/browser.ts";

const source = readFileSync(join(import.meta.dir, "..", "src", "preview", "keep-place.ts"), "utf8");
const script = new Bun.Transpiler({ loader: "ts" }).transformSync(source).replace(/^export\s+/gm, "") + "\nwindow.keepPlace = keepPlace;\n";

const PARA = "A theme is a promise about behaviour: what a button does when it is pressed, how a field shows focus, how much room a list gives its items. ".repeat(3);
const html = `<!doctype html><html><head><style>
  body { margin: 0; font: 16px/1.5 sans-serif; }
  #well { height: 600px; width: 900px; overflow-y: auto; }
  #pane { width: 100%; }
  p { margin: 0 0 12px; }
</style></head><body><div id="well"><div id="pane" data-foundry-theme="t" data-mode="light">
  ${Array.from({ length: 60 }, (_, i) => `<p id="p${i}">${i}. ${PARA}</p>`).join("")}
</div></div></body></html>`;

const fromTop = (p: Page, id: string) => p.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top - document.getElementById("well")!.getBoundingClientRect().top, id);
const resize = async (p: Page, width: number) => { await p.evaluate((w) => { document.getElementById("well")!.style.width = `${w}px`; }, width); await p.waitForTimeout(400); };

/** Scroll the well with a wheel turn 200 ms after load; return the paragraph at the top of the view. */
async function earlyScroll(p: Page, withKeepPlace: boolean): Promise<string> {
  await p.setContent(html);
  if (withKeepPlace) {
    await p.addScriptTag({ content: script });
    await p.evaluate(() => (window as any).keepPlace(document.getElementById("pane")));
  }
  await p.waitForTimeout(200);
  await p.mouse.move(450, 300);
  await p.mouse.wheel(0, 2_400); // the person scrolls at once, before a second has passed
  await p.waitForTimeout(200);
  return p.evaluate(() => {
    const well = document.getElementById("well")!.getBoundingClientRect();
    return (document.elementFromPoint(well.left + 40, well.top + 2) as HTMLElement).id;
  });
}

describe("foundry-aow CODE PASS — a scroll in the first second is kept", () => {
  // One browser for both runs (the control on its own page), read before anything is asserted: earlier a second browser
  // launched in this file's bun process hung (3 of 3 runs, whichever test came second; the class of the foundry-vdq
  // timeouts, e2e/helpers/browser.ts).
  test("a scroll 200 ms after load is kept when a drawer then opens (the well narrows); control: without keepPlace the same scroll moves far", async () => {
    const r = await withPage(async (p, browser) => {
      const top = await earlyScroll(p, true);
      const before = await fromTop(p, top);
      await resize(p, 360);
      const kept = { top, moved: Math.abs((await fromTop(p, top)) - before) };
      const c = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
      const ctop = await earlyScroll(c, false);
      const cbefore = await fromTop(c, ctop);
      await resize(c, 360);
      return { kept, control: Math.abs((await fromTop(c, ctop)) - cbefore) };
    });
    expect(r.control, "control: without keepPlace the narrowing moves the paragraph at the top far (px), so this test can fail").toBeGreaterThan(100);
    expect(r.kept.top, "the wheel moved the view").toMatch(/^p([1-9]\d*)$/);
    expect(r.kept.moved, `${r.kept.top} stays at the top after the narrowing (px moved)`).toBeLessThanOrEqual(2);
  }, 30_000);
});
