// foundry-9dr — the panes stay in line under wheel input through the shadcn core sections, every time (BROWSER PASS).
// Codifies the acceptance criteria of foundry-9dr:
//   BROWSER PASS — e9t panes-in-line spec 20/20 with wheel input through the shadcn core sections, three presets
// The bead (2026-10-03): shadcn core's specimens mounted through a per-name React.lazy whose retry landed ~300 ms
// late, after its section had scrolled away; content-visibility kept the stale height and the panes drifted apart
// (foundry-e9t's drift, 5 of 22 runs). Kibo's fix (ce4a823: one module load, then a state update) was not applied to core.
//
// 2026-10-06. e9t's check (e2e/specs/foundry-e9t-panes-in-line.spec.ts, locked; its
// reading is repeated here, not imported): every h2 in the preview — the section headings and the composed pages' —
// sits at the same height in the light and the dark pane, give or take the dark pane's "unset" banner (Neutral's dark is
// designed: no banner, no allowance); an h2 inside a frame that scrolls on its own is left out. Each run is a fresh load
// of the kitchen sink in the preset (`/?bundle=<preset>`, U1 AC 9) and, without waiting for the sink to finish mounting
// (the drift is a race with the mounting), the mouse wheel over the preview, like a person, down through every section
// (the shadcn core sections among them) to the bottom and back up to the top. The panes are checked fresh, at the
// bottom and back at the top. 20 runs per preset, each its own test, so the report reads n/20 per preset.
// Run three times on HEAD e1da1b6 at this batch (3 workers, load 6.7-8.8): no heading ever out of line (178 runs read); the
// first run lost one run to a 5 s wait for the panes' first paint (now 30 s: first paint is foundry-5mz's measure, not
// this one's), the second one to `page.goto: net::ERR_NETWORK_CHANGED` (the host, foundry-1ju), the third was 60/60.
import { test, expect, type Page } from "@playwright/test";
import { previewPane, unsetBanner } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const RUNS = 20;

/** Top of every h2 in each pane, by its text (an h2 inside a frame with its own scroller is left out, as in e9t). */
async function headingTops(page: Page): Promise<{ text: string; light: number; dark: number }[]> {
  const read = (mode: "light" | "dark") => previewPane(page, mode).evaluate((pane) => {
    const ownScroller = (h: Element) => {
      for (let e = h.parentElement; e && e !== pane; e = e.parentElement) if (["auto", "scroll"].includes(getComputedStyle(e).overflowY)) return true;
      return false;
    };
    return Array.from(pane.querySelectorAll("h2")).filter((h) => !ownScroller(h)).map((h) => ({ text: (h.textContent ?? "").trim(), top: h.getBoundingClientRect().top }));
  });
  const [l, d] = [await read("light"), await read("dark")];
  return l.map((h, i) => ({ text: h.text, light: h.top, dark: d[i]?.text === h.text ? d[i]!.top : NaN }));
}

async function bannerHeight(page: Page): Promise<number> {
  if (!(await unsetBanner(page).count()) || !(await unsetBanner(page).isVisible())) return 0;
  return (await unsetBanner(page).boundingBox())!.height;
}

function drift(tops: { text: string; light: number; dark: number }[], allowance: number): string[] {
  return tops.filter((t) => !(Math.abs(t.dark - t.light) <= allowance + 1)).map((t) => `${t.text}: dark − light = ${Math.round(t.dark - t.light)}px (allowed ${Math.round(allowance)}px)`);
}

/** The preview's scroll position: how far down, and how far it can go. */
const scrollState = (page: Page) => previewPane(page, "light").evaluate((pane) => {
  let s: HTMLElement | null = pane.parentElement;
  while (s && !["auto", "scroll"].includes(getComputedStyle(s).overflowY)) s = s.parentElement;
  return s ? { top: s.scrollTop, max: s.scrollHeight - s.clientHeight } : { top: 0, max: 0 };
});

for (const preset of PRESETS) {
  for (let run = 1; run <= RUNS; run++) {
    test(`BROWSER PASS: ${preset}: run ${run}/${RUNS}: panes in line, fresh, at the bottom and back at the top, wheeling through the shadcn core sections`, async ({ page }) => {
      test.setTimeout(3 * 60_000);
      await page.goto(`/?bundle=${preset}`);
      // The panes' first paint is not what this spec measures (foundry-5mz's test does): up to 30 s for them, so a slow
      // load under three parallel workers is not read as drift (the first run at this batch lost run 2/20 to a 5 s wait).
      await expect(previewPane(page, "light")).toBeVisible({ timeout: 30_000 });
      await expect(previewPane(page, "dark")).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(500);
      const allowance = await bannerHeight(page);
      if (preset !== "neutral") expect(allowance, `${preset}'s dark is unset: the banner shows`).toBeGreaterThan(0);
      const fresh = await headingTops(page);
      expect(fresh.length, "section headings").toBeGreaterThanOrEqual(10);
      expect(fresh.filter((t) => Number.isNaN(t.dark)).map((t) => t.text), "every light heading has its dark twin").toEqual([]);
      const bad = drift(fresh, allowance).map((d) => `fresh: ${d}`);

      const box = (await previewPane(page, "light").boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, 600);
      for (let i = 0; i < 300; i++) {
        await page.mouse.wheel(0, 1200);
        await page.waitForTimeout(40);
        const s = await scrollState(page);
        if (s.max - s.top <= 1) break;
      }
      const bottom = await scrollState(page);
      expect(bottom.max - bottom.top, "reached the bottom").toBeLessThanOrEqual(1);
      await page.waitForTimeout(300);
      bad.push(...drift(await headingTops(page), allowance).map((d) => `at the bottom: ${d}`));
      for (let i = 0; i < 300; i++) {
        await page.mouse.wheel(0, -1200);
        await page.waitForTimeout(40);
        if ((await scrollState(page)).top <= 0) break;
      }
      expect((await scrollState(page)).top, "back at the top").toBeLessThanOrEqual(0);
      await page.waitForTimeout(300);
      bad.push(...drift(await headingTops(page), allowance).map((d) => `back at the top: ${d}`));
      expect(bad, `${preset} run ${run}: headings out of line`).toEqual([]);
    });
  }
}
