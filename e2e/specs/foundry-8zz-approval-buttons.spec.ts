// foundry-8zz — the export's proof page shows the approval card waiting for an answer, in the preset's look (BROWSER PASS).
// Codifies the acceptance criteria of foundry-8zz:
//   BROWSER PASS — W-export played on all three presets: Deny / Allow once visible and in the preset's shape, label and
//   accent.
// For each preset, a clean scratch project (e2e/helpers/scratch.ts: `foundry export`, every registry item installed with
// the shadcn CLI, the proof page mounted; nothing of Foundry's) is served and opened as W-export opens it. The person
// finds "Deny" and "Allow once" on the page by their words: both visible; each has the bundle's corner (the page's
// --radius, from the exported theme.css) and its label case (the bundle's labelCase: uppercase → uppercase, none → none);
// Allow once is filled with the bundle's primary. The engine half is packages/engine/test/foundry-8zz-pending-approval.test.ts.
// Network: npm, the shadcn CLI. Each scratch server and folder goes after its preset, or by the watchdog if killed.
// Written 2026-10-04.
import { test, expect } from "@playwright/test";
import { readFileSync, rmSync } from "node:fs";
import { buildScratch, reaper } from "../helpers/scratch";
import { rgbaIn, rgbaOf, sameColor } from "../helpers/studio";

const watch = reaper("8zz");

for (const preset of ["neutral", "rawblock", "voicebox"] as const) {
  test(`BROWSER PASS: ${preset}: Deny and Allow once are visible on the proof page, in the bundle's corner, label case and accent`, async ({ page }) => {
    test.setTimeout(30 * 60_000); // one build (~6.5 min measured)
    const s = await buildScratch(preset, { track: watch.track });
    try {
      const bundle = JSON.parse(readFileSync(s.bundleFile, "utf8"));
      // A cold scratch server's first visit transforms the proof page's ~850 components: >30 s under load, and over 3 min
      // with two other scratch builds beside it.
      await page.goto(s.url, { waitUntil: "commit", timeout: 120_000 });
      await page.locator("#proof-button-primary").waitFor({ timeout: 300_000 });
      const deny = page.getByRole("button", { name: "Deny", exact: true }).first();
      const allow = page.getByRole("button", { name: "Allow once", exact: true }).first();
      await deny.scrollIntoViewIfNeeded();
      await expect(deny, "Deny").toBeVisible();
      await expect(allow, "Allow once").toBeVisible();
      const root = page.locator("html");
      const radius = await root.evaluate(() => { const p = document.createElement("div"); p.style.borderTopLeftRadius = "var(--radius)"; document.body.appendChild(p); const r = getComputedStyle(p).borderTopLeftRadius; p.remove(); return r; });
      const wantCase = bundle.variants?.labelCase === "uppercase" ? "uppercase" : "none";
      const bad: string[] = [];
      for (const [name, b] of [["Deny", deny], ["Allow once", allow]] as const) {
        const got = await b.evaluate((e) => { const cs = getComputedStyle(e); return { radius: cs.borderTopLeftRadius, transform: cs.textTransform }; });
        if (got.radius !== radius) bad.push(`${name}: corner ${got.radius}, the bundle's ${radius}`);
        if (got.transform !== wantCase) bad.push(`${name}: text-transform ${got.transform}, label case ${bundle.variants?.labelCase}`);
      }
      const fill = await rgbaOf(allow, "background-color");
      const primary = await rgbaIn(root, "var(--primary)");
      if (!sameColor(fill, primary)) bad.push(`Allow once fill rgba(${fill.join(",")}), primary rgba(${primary.join(",")})`);
      expect(bad).toEqual([]);
    } finally {
      s.stop();
      rmSync(s.dir, { recursive: true, force: true });
      watch.done();
    }
  });
}
