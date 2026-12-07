// foundry-x63 — a part that skips rendering off screen takes the new bundle after a switch (BROWSER PASS).
// Codifies the acceptance criteria of foundry-x63:
//   BROWSER PASS — id-named spec: switch bundle while Pages is off screen, scroll to Pages: every part shows the new
//   bundle's values (all three presets).
// For each preset as the new bundle: the studio opens on another preset; the person goes to Pages (Go to bar) so its
// parts render with that bundle, goes back to Actions (Pages off screen, its parts skipped), picks the new preset in
// the switcher, then goes to Pages again. Every element of the light and dark Pages sections must then compute what a
// fresh load of the new preset computes there (colour, fill, borders, corner, font): the reference is read the same way
// on a fresh page. Both pages wait for data-sink="complete" first (decision 18).
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { closeSwitcher, pickBundle, previewPane, switcher, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const PAIRS: [from: string, to: string][] = [["VoiceBox", "Neutral"], ["Neutral", "RawBlock"], ["RawBlock", "VoiceBox"]];
const PROPS = ["color", "background-color", "border-top-color", "border-top-width", "border-top-left-radius", "font-family", "fill", "stroke"];

const goTo = (page: Page, name: string) => page.getByRole("navigation", { name: "Preview sections" }).getByRole("button", { name, exact: true }).click();

/**
 * Every element of a pane's Pages section, its computed look (in order), read the way a person sees it: each page
 * (Dashboard, Article, Auth form, Empty state, Pricing table) is brought to the middle of the well and read two frames
 * later, as it first shows: a part that skipped rendering while the bundle changed must show the new bundle at once, not
 * the old one, and not a transition from it (the stale look W-DoD step 13 caught, foundry-x63).
 */
async function pagesLook(page: Page, mode: Mode): Promise<string[]> {
  return previewPane(page, mode).evaluate(async (pane, props) => {
    const h = Array.from(pane.querySelectorAll("h2")).find((e) => e.textContent?.trim() === "Pages");
    const sec = h?.closest("section");
    if (!sec) return ["no Pages section"];
    // each page is a group under its own heading (Dashboard, Article, …): the sink's page windows
    const parts = Array.from(sec.querySelectorAll(".fpg-window"));
    const out: string[] = [];
    const read = (e: Element, i: number) => { const cs = getComputedStyle(e); return `${i} ${e.tagName.toLowerCase()}${e.getAttribute("data-slot") ? `[${e.getAttribute("data-slot")}]` : ""}: ${(props as string[]).map((p) => cs.getPropertyValue(p)).join(" | ")}`; };
    let i = 0;
    for (const part of parts) {
      part.scrollIntoView({ block: "center" });
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      for (const e of [part, ...Array.from(part.querySelectorAll("*"))]) out.push(`${(part.querySelector("h3")?.textContent ?? "").trim()} ${read(e, i++)}`);
    }
    return out;
  }, PROPS);
}

async function settledLook(page: Page) {
  await goTo(page, "Pages");
  await page.waitForTimeout(500);
  return { light: await pagesLook(page, "light"), dark: await pagesLook(page, "dark") };
}

for (const [from, to] of PAIRS) {
  test(`BROWSER PASS: ${from} → ${to} while Pages is off screen: every Pages part shows ${to}'s values when scrolled to`, async ({ page, browser }) => {
    test.setTimeout(3 * 60_000);
    // the reference: a fresh load of the new preset, scrolled to Pages
    const fresh = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await fresh.goto(`/?bundle=${to.toLowerCase()}`);
    await waitForSink(fresh);
    const want = await settledLook(fresh);
    await fresh.close();

    await page.goto(`/?bundle=${from.toLowerCase()}`);
    await waitForSink(page);
    await goTo(page, "Pages");
    await page.waitForTimeout(500);
    await goTo(page, "Actions");
    await page.waitForTimeout(500);
    await pickBundle(page, to);
    await closeSwitcher(page);
    await expect(switcher(page)).toContainText(to);
    const got = await settledLook(page);

    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) {
      expect(got[mode].length, `${mode} Pages element count`).toBe(want[mode].length);
      got[mode].forEach((line, i) => { if (line !== want[mode][i]) bad.push(`${mode} ${line}  (fresh ${to}: ${want[mode][i]?.split(": ")[1]})`); });
    }
    expect(bad.slice(0, 12), `${bad.length} Pages elements kept another bundle's look after the switch`).toEqual([]);
  });
}
