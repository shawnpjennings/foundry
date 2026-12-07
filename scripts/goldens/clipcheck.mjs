import { chromium } from "../../node_modules/.bun/playwright@1.59.1/node_modules/playwright/index.mjs";
const b = await chromium.launch();
for (const [view, url, wait] of [["sink", "http://localhost:5190/", 6000], ["registries", "http://localhost:5190/?view=registries", 0]]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(url);
  if (wait) await p.waitForTimeout(wait); else for (let t = 0; t < 30; t++) { await p.waitForTimeout(5000); if ((await p.evaluate(() => document.querySelector("[data-sink]")?.getAttribute("data-sink"))) === "complete") break; }
  const n = await p.evaluate(() => document.querySelectorAll('[role="slider"], input[type="range"]').length);
  const bad = [];
  for (let i = 0; i < n; i++) {
    const r = await p.evaluate(async (i) => {
      const s = document.querySelectorAll('[role="slider"], input[type="range"]')[i];
      // the visible thumb: the slider-thumb slot, else the element itself (Base UI puts role=slider on an input inside the thumb)
      const t = s.closest('[data-slot="slider-thumb"]') || s.closest('[data-slot*="thumb"]') || (s.tagName === "INPUT" ? s.parentElement : s);
      t.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 120));
      const tr = t.getBoundingClientRect(); if (tr.width === 0) return null;
      let e = t.parentElement, clip = null;
      while (e) { const cs = getComputedStyle(e); if (cs.overflowY !== "visible" || cs.overflowX !== "visible" || cs.contentVisibility === "auto" || /paint|strict|content/.test(cs.contain)) { clip = e; break; } e = e.parentElement; }
      if (!clip) return null; const cr = clip.getBoundingClientRect();
      const cutTop = Math.max(0, cr.top - tr.top), cutBot = Math.max(0, tr.bottom - cr.bottom), cutL = Math.max(0, cr.left - tr.left), cutR = Math.max(0, tr.right - cr.right);
      if (cutTop + cutBot + cutL + cutR < 0.5) return null;
      const fig = t.closest("figure, [data-item], section");
      const name = (s.getAttribute("aria-label") || "") + " @ " + (fig?.querySelector("figcaption, h2, h3, [data-caption]")?.textContent || "").trim().slice(0, 60);
      return { name, cut: [cutTop, cutBot, cutL, cutR].map(Math.round), clipCls: (clip.className || "").toString().slice(0, 50) };
    }, i);
    if (r) bad.push(r);
  }
  console.log(view, "sliders:", n, "clipped:", bad.length); for (const x of bad.slice(0, 25)) console.log("  ", JSON.stringify(x));
  await p.close();
}
await b.close();
