import { chromium } from "../../node_modules/.bun/playwright@1.59.1/node_modules/playwright/index.mjs";
import { mkdirSync } from "node:fs";
const OUT = process.argv[2]; const presets = ["Neutral", "RawBlock", "VoiceBox"];
const b = await chromium.launch();
for (const preset of presets) {
  const dir = `${OUT}/registries-${preset.toLowerCase()}`; mkdirSync(dir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1600 } }); const p = await ctx.newPage();
  await p.goto("http://localhost:5190/?view=registries"); await p.waitForTimeout(4000);
  if (preset !== "Neutral") {
    await p.getByRole("button", { name: /^Bundle: .*Choose another/ }).click();
    await p.getByRole("menuitem", { name: new RegExp("^" + preset) }).or(p.getByRole("option", { name: new RegExp("^" + preset) })).first().click();
  }
  for (let t = 0; t < 40; t++) { await p.waitForTimeout(5000); if ((await p.evaluate(() => document.querySelector("[data-sink]")?.getAttribute("data-sink"))) === "complete") break; }
  const box = await p.locator(".fc-well__stage").boundingBox();
  let n = 0, last = -1;
  while (n < 400) {
    const st = await p.evaluate(() => { const s = document.querySelector(".fc-well__stage"); return { top: s.scrollTop, sh: s.scrollHeight, ch: s.clientHeight }; });
    if (st.top === last) break; last = st.top;
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${dir}/${String(n).padStart(3, "0")}.png`, clip: box });
    n++;
    await p.evaluate(() => { const s = document.querySelector(".fc-well__stage"); s.scrollTop = s.scrollTop + s.clientHeight - 40; });
  }
  const st = await p.evaluate(() => { const s = document.querySelector(".fc-well__stage"); return s.scrollHeight; });
  console.log(preset, "tiles", n, "final scrollHeight", st);
  await ctx.close();
}
await b.close();
