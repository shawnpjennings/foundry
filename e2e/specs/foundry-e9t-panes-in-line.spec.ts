// foundry-e9t — light and dark stay in line (BROWSER PASS).
// Codifies the acceptance criteria of foundry-e9t:
//   BROWSER PASS — spec for this bead: for every h2 in the preview, the light and dark tops differ by no more than the
//   unset banner's height, on a fresh load and after scrolling to the bottom and back, for each preset.
//   1. The same section sits at the same height in both panes at 1440.
//   2. The cold-start fix (foundry-5mz) still holds: its locked test stays green (cli/test/foundry-5mz-cold-start).
//   3. Played by hand.
// Written 2026-10-02. The scroll is the mouse wheel over the preview, like a person;
// the banner is the dark pane's "Dark · unset" note (no banner, no allowance: Neutral's dark is designed).
import { test, expect, type Page } from "@playwright/test";
import { pickBundle, previewPane, switcher, unsetBanner } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

/**
 * Top of every h2 in each pane, by its text: the section headings (Actions, Forms, …, Pages) and the h2s of the
 * composed pages. An h2 inside a page that scrolls on its own (the Article frame has its own scroller, foundry-m1m)
 * is left out: a wheel turn over one pane's article moves that pane's article only, which is the person scrolling,
 * not the panes drifting.
 */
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

/** Wheel the preview down to its end and back up to its start, like a person. */
async function wheelToBottomAndBack(page: Page) {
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
  for (let i = 0; i < 300; i++) {
    await page.mouse.wheel(0, -1200);
    await page.waitForTimeout(40);
    if ((await scrollState(page)).top <= 0) break;
  }
  expect((await scrollState(page)).top, "back at the top").toBeLessThanOrEqual(0);
  await page.waitForTimeout(300);
}

for (const preset of ["Neutral", "RawBlock", "VoiceBox"]) {
  test(`BROWSER PASS: ${preset}: every section heading sits in line in both panes, give or take the unset banner — fresh, and after scrolling to the bottom and back`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/");
    if (preset !== "Neutral") await pickBundle(page, preset);
    await expect(switcher(page)).toContainText(preset);
    await page.waitForTimeout(500);
    const allowance = await bannerHeight(page);
    if (preset !== "Neutral") expect(allowance, `${preset}'s dark is unset: the banner shows`).toBeGreaterThan(0);
    const fresh = await headingTops(page);
    expect(fresh.length, "section headings").toBeGreaterThanOrEqual(10);
    expect(fresh.filter((t) => Number.isNaN(t.dark)).map((t) => t.text), "every light heading has its dark twin").toEqual([]);
    expect(drift(fresh, allowance), "fresh load").toEqual([]);
    await wheelToBottomAndBack(page);
    expect(drift(await headingTops(page), allowance), "after scrolling to the bottom and back").toEqual([]);
  });
}
