// foundry-9nm — the preview keeps its place when a drawer narrows it (CODE PASS).
// Codifies the acceptance criteria of foundry-9nm:
//   CODE PASS — bun test passes.
//   2. Opening or closing a drawer keeps the preview's place.
// The fix is packages/editor/src/preview/keep-place.ts (keepPlace): when the panes change width, the element the
// person works with in a pane (the last one focused or pressed there, while on screen), or else the element at the
// top of the view, is put back at its distance from the top of the scrolling well; a wheel turn means the person
// scrolled, and their scroll wins. It needs a real layout engine, so this unit test loads the module, as written, into
// a headless Chromium page (no studio, no dev server): a scrolling well holding a themed pane of long paragraphs that
// reflow taller when the pane narrows, as they do when a drawer opens.
// Written 2026-10-02.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { withPage } from "../../../e2e/helpers/browser.ts";

const source = readFileSync(join(import.meta.dir, "..", "src", "preview", "keep-place.ts"), "utf8");
/** keep-place.ts as a plain script: types stripped, its export put on window. */
const script = new Bun.Transpiler({ loader: "ts" }).transformSync(source).replace(/^export\s+/gm, "") + "\nwindow.keepPlace = keepPlace;\n";

const PARA = "A theme is a promise about behaviour: what a button does when it is pressed, how a field shows focus, how much room a list gives its items. ".repeat(3);
const html = `<!doctype html><html><head><style>
  body { margin: 0; font: 16px/1.5 sans-serif; }
  #well { height: 600px; width: 900px; overflow-y: auto; }
  #pane { width: 100%; }
  p { margin: 0 0 12px; }
  input { display: block; width: 200px; margin: 0 0 12px; }
</style></head><body><div id="well"><div id="pane" data-foundry-theme="t" data-mode="light">
  ${Array.from({ length: 60 }, (_, i) => `<p id="p${i}">${i}. ${PARA}</p>${i === 30 ? '<input id="field" aria-label="Email">' : ""}`).join("")}
</div></div></body></html>`;

async function setup(p: Page) {
  await p.setContent(html);
  await p.addScriptTag({ content: script });
  await p.evaluate(() => (window as any).keepPlace(document.getElementById("pane")));
  // A place read at a press outranks one read at a scroll for 1 s (PRESS_WINS_MS), counted from 0 when nothing has
  // been pressed, so a scroll in the page's first second is not read. The person looks at the page first.
  await p.waitForTimeout(1_100);
}
/** An element's distance from the top of the well, px. */
const fromTop = (p: Page, id: string) => p.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top - document.getElementById("well")!.getBoundingClientRect().top, id);
/** The drawer opens or closes: the well (and the pane in it) changes width. */
const resize = async (p: Page, width: number) => { await p.evaluate((w) => { document.getElementById("well")!.style.width = `${w}px`; }, width); await p.waitForTimeout(400); };

// 2026-10-04 (foundry-vdq): each test's timeout is sized to the worst case measured on this
// host: 2.6 s for the slowest test, 5 runs in a row of this file and its sibling (e9t-align, 9nm-keep-place) with a
// parallel load (load average 4.9-5.7: three E10 scratch builds, a V2 walk run), all green; alone 0.7-2.3 s. TIMEOUT_MS
// is about ten times that. The 60 s timeouts that failed before were not slowness: a Playwright call in a
// bun process that had just run a failing browser test never returned, so a longer timeout cannot help
// and a shorter one fails that case sooner.
const TIMEOUT_MS = 30_000;

describe("foundry-9nm CODE PASS — keepPlace", () => {
  test("the field the person works in stays where it was when the pane narrows, and when it widens again", async () => {
    await withPage(async (p) => {
      await setup(p);
      await p.locator("#field").scrollIntoViewIfNeeded();
      await p.locator("#field").click(); // pressed and focused in the pane: the element the person works with
      const before = await fromTop(p, "field");
      await resize(p, 360); // a drawer opens: the paragraphs above it grow taller
      expect(Math.abs((await fromTop(p, "field")) - before), "kept with the pane narrowed").toBeLessThanOrEqual(2);
      await resize(p, 900); // the drawer closes
      expect(Math.abs((await fromTop(p, "field")) - before), "kept with the pane wide again").toBeLessThanOrEqual(2);
    });
  }, TIMEOUT_MS);

  test("with nothing worked on, the element at the top of the view stays at the top", async () => {
    await withPage(async (p) => {
      await setup(p);
      await p.evaluate(() => { const well = document.getElementById("well")!; well.scrollTop = document.getElementById("p20")!.offsetTop - well.offsetTop; });
      await p.mouse.move(450, 300);
      await p.mouse.wheel(0, 1); // the person scrolled here (and is not working in any element)
      await p.waitForTimeout(300);
      const top = await p.evaluate(() => {
        const well = document.getElementById("well")!.getBoundingClientRect();
        return (document.elementFromPoint(well.left + 40, well.top + 2) as HTMLElement).id;
      });
      expect(top).toMatch(/^p\d+$/);
      const before = await fromTop(p, top);
      await resize(p, 360);
      expect(Math.abs((await fromTop(p, top)) - before), `${top} stays at the top`).toBeLessThanOrEqual(2);
    });
  }, TIMEOUT_MS);

  test("control: without keepPlace the same narrowing moves the field far out of place, so the tests above can fail", async () => {
    await withPage(async (p) => {
      await p.setContent(html);
      await p.locator("#field").scrollIntoViewIfNeeded();
      await p.locator("#field").click();
      const before = await fromTop(p, "field");
      await resize(p, 360);
      expect(Math.abs((await fromTop(p, "field")) - before)).toBeGreaterThan(100);
    });
  }, TIMEOUT_MS);
});
