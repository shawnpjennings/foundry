// U8 — sidebar and page-header editors (foundry-m1m): walk W-U8
// Codifies the walk script § W-U8 — sidebar and page header editors (named by
// the acceptance spec § U8 BROWSER PASS).
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The Sidebar and Header sections open
// by their headers; their controls are found by the words beside them ("Rail sidebar", "Menu style" → "inverted",
// "Sticky"); the edit is typed; the article is scrolled with the mouse wheel (e2e/helpers/person.ts). The page
// rail is the Dashboard page's "Workspace" side panel; a page header is the <header> of a page in the Pages section.
//
// 2026-10-04 (foundry-k5r): "the catalog components do not [change]" compares the
// catalog's components before and after the rail edit. Since the registry installs the sink mounts most of shadcn
// core's whole set after its first paint (decision 18), so a snapshot taken at first paint changed under the walk
// (components mounting, not the edit). The walk now waits for the preview to be whole (both panes data-sink="complete",
// e2e/helpers/sink.ts) before it reads the catalog; what it compares is unchanged.
//
// Walk text: "Open Sidebar: rail background/text/accent/border/ring, width, menu
// solid/translucent/inverted, accent subtle/bold. Change rail background: the page-level preview's
// rail changes, the catalog components do not. Open Page header: background/text/border, height,
// sticky. Set sticky: the composed article preview's header stays put on scroll."
import { test, expect, type Page } from "@playwright/test";
import { styleProp } from "../helpers/studio";
import { choice, controls, field, openSection, pageRail, paneSection, previewPane, typeInto } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

/**
 * Computed styles of the catalog's components in both panes (every element marked as a component, data-slot, outside
 * the Pages section), for "did not change".
 */
async function catalogSnapshot(page: Page): Promise<string[]> {
  const out: string[] = [];
  for (const mode of ["light", "dark"] as const) {
    await expect(paneSection(page, mode, "Pages")).toBeAttached();
    out.push(...await previewPane(page, mode).evaluate((root) => {
      const props = ["color", "background-color", "border-top-color", "border-top-width", "border-radius", "box-shadow", "font-family", "font-size"];
      const h = Array.from(root.querySelectorAll("h2")).find((e) => e.textContent?.trim() === "Pages");
      const pagesEl = h?.closest('[role="region"], section') ?? null;
      return Array.from(root.querySelectorAll("[data-slot]"))
        .filter((e) => !(pagesEl && pagesEl.contains(e)))
        .slice(0, 400)
        .map((e, i) => { const cs = getComputedStyle(e); return `${i} ${e.getAttribute("data-slot")}: ${props.map((k) => cs.getPropertyValue(k)).join(" | ")}`; });
    }));
  }
  expect(out.length, "catalog components seen").toBeGreaterThan(40);
  return out;
}

test("W-U8 — sidebar and page header editors", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(controls(page)).toBeVisible();
  await waitForSink(page);

  await test.step("Open Sidebar: rail background/text/accent/border/ring, width, menu solid/translucent/inverted, accent subtle/bold.", async () => {
    await openSection(page, "Sidebar");
    for (const name of ["Rail sidebar", "Rail Text sidebar-foreground", "Rail Accent sidebar-accent", "Rail Border sidebar-border", "Rail Focus sidebar-ring"]) {
      await expect(field(page, name), name).toBeVisible();
    }
    await expect(field(page, "Rail width sidebar-width"), "width").toBeVisible();
    for (const v of ["solid", "translucent", "inverted"]) await expect(choice(page, "Menu style", v), `menu ${v}`).toBeVisible();
    for (const v of ["subtle", "bold"]) await expect(choice(page, "Menu accent", v), `accent ${v}`).toBeVisible();
  });

  await test.step("Change rail background: the page-level preview's rail changes, the catalog components do not.", async () => {
    const rail = pageRail(page, "light");
    await expect(rail).toBeAttached();
    const railBefore = await styleProp(rail, "background-color");
    const catalogBefore = await catalogSnapshot(page);
    await typeInto(field(page, "Rail sidebar"), "#123456");
    await expect.poll(() => styleProp(rail, "background-color"), { message: "the rail changes" }).not.toBe(railBefore);
    await page.waitForTimeout(200);
    expect(await catalogSnapshot(page), "catalog components unchanged").toEqual(catalogBefore);
  });

  await test.step("Open Page header: background/text/border, height, sticky.", async () => {
    await openSection(page, "Header");
    for (const name of ["Header header", "Header Text header-foreground", "Header Border header-border"]) {
      await expect(field(page, name), name).toBeVisible();
    }
    await expect(field(page, "Header height header-height"), "height").toBeVisible();
    await expect(controls(page).getByRole("group", { name: "Sticky", exact: true }), "sticky").toBeVisible();
    for (const v of ["Sticky", "Scrolls"]) await expect(choice(page, "Sticky", v), `sticky: ${v}`).toBeVisible();
  });

  await test.step("Set sticky: the composed article preview's header stays put on scroll.", async () => {
    await choice(page, "Sticky", "Sticky").click();
    await expect(choice(page, "Sticky", "Sticky")).toHaveAttribute("aria-pressed", "true");
    const article = paneSection(page, "light", "Pages").getByRole("group", { name: "Article", exact: true });
    await expect(article).toBeAttached();
    const header = article.locator("header").first();
    await expect(header).toBeAttached();
    await expect.poll(() => styleProp(header, "position"), { message: "header is sticky" }).toBe("sticky");

    // The article preview's scroll container: the nearest ancestor of the header that scrolls.
    const scrollerIndex = await header.evaluate((h) => {
      const all = Array.from(document.querySelectorAll("*"));
      for (let e = h.parentElement; e; e = e.parentElement) {
        const oy = getComputedStyle(e).overflowY;
        if ((oy === "auto" || oy === "scroll") && e.scrollHeight > e.clientHeight + 1) return all.indexOf(e);
      }
      return -1;
    });
    const scroller = scrollerIndex >= 0 ? page.locator("*").nth(scrollerIndex) : page.locator("html");
    // Bring the header to the top of its scroll container, so that a further scroll would carry a
    // non-sticky header out of view while a sticky one stays put.
    await header.evaluate((h) => h.scrollIntoView({ block: "start" }));
    const hb = (await header.boundingBox())!;
    // Scroll with the wheel over the article, like a person.
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height + 20);
    const scrollTop = () => scroller.evaluate((e) => (e === document.documentElement ? window.scrollY : e.scrollTop));
    const top0 = await scrollTop();
    await page.mouse.wheel(0, 150);
    await expect.poll(scrollTop, { message: "the article preview scrolled" }).toBeGreaterThan(top0);
    await page.waitForTimeout(100);
    const containerTop = await scroller.evaluate((e) => (e === document.documentElement ? 0 : e.getBoundingClientRect().top + e.clientTop));
    const headerTop = (await header.boundingBox())!.y;
    expect(headerTop, "header is not scrolled above its container's top").toBeGreaterThanOrEqual(containerTop - 1);
    expect(headerTop, "header stays pinned at its container's top").toBeLessThanOrEqual(containerTop + 2);
  });
});
