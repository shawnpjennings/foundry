// foundry-sf4's browser half, run as its own process (foundry-9t4, the owner 2026-10-16): `bun sf4-sizes.ts <url>` prints the
// proof page's sizes as one JSON line. A Playwright call inside `bun test` can hang for good (foundry-dk5; the deadends
// note rules out in-process timeouts and retries), so the test runs this under a hard deadline it can kill.
import { withPage } from "../../../e2e/helpers/browser.ts";

const url = process.argv[2];
if (!url) throw new Error("usage: bun sf4-sizes.ts <url>");

const sizes = await withPage(async (page) => {
  await page.goto(url);
  await page.locator("#proof-separator").waitFor({ state: "attached", timeout: 60_000 });
  await page.locator("#proof-tabs-line").scrollIntoViewIfNeeded();
  return page.evaluate(() => {
    const box = (el: Element | null) => (el ? (({ width, height }) => ({ width, height }))(el.getBoundingClientRect()) : null);
    const sep = document.querySelector("#proof-separator");
    const sepV = document.querySelector("#proof-separator-vertical");
    const track = document.querySelector('#proof-slider [data-slot="slider-track"]');
    const range = document.querySelector('#proof-slider [data-slot="slider-range"]');
    const active = document.querySelector('#proof-tabs-line [role="tab"][aria-selected="true"]');
    const after = active ? getComputedStyle(active, "::after") : null;
    return {
      separator: box(sep),
      separatorVertical: box(sepV),
      sliderTrack: box(track),
      sliderRange: box(range),
      tabIndicator: after ? { width: parseFloat(after.width) || 0, height: parseFloat(after.height) || 0, content: after.content } : null,
    };
  });
});
console.log(JSON.stringify(sizes));
process.exit(0);
