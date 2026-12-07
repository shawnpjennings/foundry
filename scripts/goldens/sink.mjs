import { chromium } from "../../node_modules/.bun/playwright@1.59.1/node_modules/playwright/index.mjs";
const OUT = process.argv[2]; const presets = ["Neutral", "RawBlock", "VoiceBox"];
const b = await chromium.launch();
for (const preset of presets) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto("http://localhost:5190/"); await p.waitForTimeout(5000);
  if (preset !== "Neutral") {
    await p.getByRole("button", { name: /^Bundle: .*Choose another/ }).click();
    await p.getByRole("menuitem", { name: new RegExp("^" + preset) }).or(p.getByRole("option", { name: new RegExp("^" + preset) })).first().click();
    await p.waitForTimeout(3000);
  }
  const label = await p.getByRole("button", { name: /^Bundle: / }).getAttribute("aria-label");
  let h = 900;
  for (let i = 0; i < 6; i++) {
    const m = await p.evaluate(() => { const s = document.querySelector(".fc-well__stage"); return { sh: s.scrollHeight, ch: s.clientHeight }; });
    if (m.sh <= m.ch + 2) break;
    h = h + (m.sh - m.ch) + 40; await p.setViewportSize({ width: 1440, height: h }); await p.waitForTimeout(2500);
  }
  await p.waitForTimeout(3000);
  const m = await p.evaluate(() => { const s = document.querySelector(".fc-well__stage"); return { sh: s.scrollHeight, ch: s.clientHeight }; });
  const file = `${OUT}/sink-${preset.toLowerCase()}.png`;
  await p.screenshot({ path: file });
  console.log(preset, "|", label, "| viewport h", h, "| stage", m.sh, "/", m.ch, "|", file);
  await ctx.close();
}
await b.close();
