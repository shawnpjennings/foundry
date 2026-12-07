import { chromium } from "../../node_modules/.bun/playwright@1.59.1/node_modules/playwright/index.mjs";
const b = await chromium.launch();
for (const preset of ["neutral", "rawblock", "voicebox"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(`http://localhost:5190/?bundle=${preset}`); await p.waitForTimeout(7000);
  const r = await p.evaluate(() => {
    const look = (el) => { const cs = getComputedStyle(el);
      // a border the colour of the fill is invisible: its width does not change what a person sees
      const bt = cs.borderTopColor === cs.backgroundColor || cs.borderTopStyle === "none" ? "~" : `${cs.borderTopWidth} ${cs.borderTopColor}`;
      const bb = cs.borderBottomColor === cs.backgroundColor || cs.borderBottomStyle === "none" ? "~" : `${cs.borderBottomWidth} ${cs.borderBottomColor}`;
      return [cs.backgroundColor, cs.color, bt, bb, cs.opacity, `${cs.outlineStyle} ${cs.outlineWidth}`, cs.boxShadow, cs.textDecorationLine].join(" | "); };
    const out = [];
    for (const row of document.querySelectorAll(".fks-states")) {
      const label = row.querySelector(".fks-states__label")?.childNodes[0]?.textContent?.trim();
      const mode = row.closest("[data-mode]")?.getAttribute("data-mode");
      const looks = {}; let fam = "";
      for (const fig of row.querySelectorAll("figure.fks-cell")) { const el = fig.querySelector(".fks-cell__specimen [data-family]"); if (!el) continue; fam = el.getAttribute("data-family"); looks[fig.querySelector("figcaption").textContent.trim()] = look(el); }
      const ks = Object.keys(looks);
      for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (looks[ks[i]] === looks[ks[j]]) out.push(`${mode} ${label} [${fam}] ${ks[i]}=${ks[j]}`);
    }
    return out;
  });
  console.log("==", preset, r.length); for (const x of r) console.log("  ", x);
  await p.close();
}
await b.close();
