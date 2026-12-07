// foundry-657 — the Pages section matches the walk as the owner chose it (BROWSER PASS).
// Codifies the acceptance criteria of foundry-657:
//   BROWSER PASS — Pages section played by hand: every page matches the chosen walk text.
// the owner's choice (b), 2026-10-03: the page header on Auth, Empty state and Pricing; the
// rail on the Dashboard only; the walk (the walk script W-K1/K2/K5) reworded to match later. Played as the person
// reads the Pages section: each page is the group under its name (Dashboard, Article, Auth form, Empty state, Pricing
// table); a page header is the page's own <header> band, drawn at the top of its frame; the rail is the Dashboard's
// "Workspace" side panel. Both panes, three presets, after data-sink="complete".
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { paneSection, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const PAGES = ["Dashboard", "Article", "Auth form", "Empty state", "Pricing table"];
const pageGroup = (page: Page, mode: Mode, name: string) => paneSection(page, mode, "Pages").getByRole("group", { name, exact: true });

for (const preset of ["neutral", "rawblock", "voicebox"] as const) {
  test(`BROWSER PASS: ${preset}: every page shows its page header; only the Dashboard shows the rail, both panes`, async ({ page }) => {
    await page.goto(`/?bundle=${preset}`);
    await waitForSink(page);
    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) {
      for (const name of PAGES) {
        const g = pageGroup(page, mode, name);
        await g.scrollIntoViewIfNeeded();
        await expect(g, `${mode} ${name}`).toBeVisible();
        const header = g.locator("header").first();
        if (!(await header.count()) || !(await header.isVisible())) bad.push(`${mode} ${name}: no page header`);
        const rail = g.getByRole("complementary", { name: "Workspace" });
        const hasRail = (await rail.count()) > 0 && (await rail.first().isVisible());
        if (name === "Dashboard" && !hasRail) bad.push(`${mode} Dashboard: no rail`);
        if (name !== "Dashboard" && hasRail) bad.push(`${mode} ${name}: has the rail (the Dashboard only)`);
      }
    }
    expect(bad).toEqual([]);
  });
}
