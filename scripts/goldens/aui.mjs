import { chromium } from "../../node_modules/.bun/playwright@1.59.1/node_modules/playwright/index.mjs";
import { mkdirSync } from "node:fs";
const OUT = process.argv[2]; const b = await chromium.launch();
for (const preset of ["neutral", "rawblock", "voicebox"]) {
  const dir = `${OUT}/aui-${preset}`; mkdirSync(dir, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 1600 } }); await p.goto(`http://localhost:5190/?view=registries&bundle=${preset}`);
  for (let t = 0; t < 40; t++) { await p.waitForTimeout(5000); if ((await p.evaluate(() => document.querySelector("[data-sink]")?.getAttribute("data-sink"))) === "complete") break; }
  const span = await p.evaluate(() => {
    const stage = document.querySelector(".fc-well__stage"); const pane = document.querySelector('[data-mode="light"][data-sink]');
    const g = pane.querySelector('[aria-label="assistant-ui items"]'); if (!g) return null;
    const sr = stage.getBoundingClientRect(); const gr = g.getBoundingClientRect();
    return { top: stage.scrollTop + gr.top - sr.top, bottom: stage.scrollTop + gr.bottom - sr.top, figs: g.querySelectorAll("figure").length };
  });
  if (!span) { console.log(preset, "NO GROUP"); await p.close(); continue; }
  const box = await p.locator(".fc-well__stage").boundingBox();
  // settle: bring the group's heading into view until its position stops moving (lazy figures above paint as we scroll)
  let top = span.top;
  for (let k = 0; k < 8; k++) {
    await p.evaluate(() => { const g = document.querySelector('[data-mode="light"][data-sink] [aria-label="assistant-ui items"]'); g.scrollIntoView({ block: "start" }); });
    await p.waitForTimeout(1500);
    const t = await p.evaluate(() => { const stage = document.querySelector(".fc-well__stage"); const g = document.querySelector('[data-mode="light"][data-sink] [aria-label="assistant-ui items"]'); return stage.scrollTop + g.getBoundingClientRect().top - stage.getBoundingClientRect().top; });
    if (Math.abs(t - top) < 2) break; top = t;
  }
  let y = (await p.evaluate(() => document.querySelector(".fc-well__stage").scrollTop)) - 30, n = 0; // the heading 30 px below the top
  const bottomNow = () => p.evaluate(() => { const stage = document.querySelector(".fc-well__stage"); const g = document.querySelector('[data-mode="light"][data-sink] [aria-label="assistant-ui items"]'); return stage.scrollTop + g.getBoundingClientRect().bottom - stage.getBoundingClientRect().top; });
  while (y < (await bottomNow()) && n < 200) {
    await p.evaluate((y) => { document.querySelector(".fc-well__stage").scrollTop = y; }, y); await p.waitForTimeout(1200);
    await p.screenshot({ path: `${dir}/${String(n).padStart(3, "0")}.png`, clip: box }); n++;
    const ch = await p.evaluate(() => document.querySelector(".fc-well__stage").clientHeight); y += ch; // exact continuation: stacked images read as one strip
  }
  console.log(preset, "figures", span.figs, "tiles", n, "final bottom-top", Math.round((await bottomNow()) - span.top)); await p.close();
}
await b.close();
