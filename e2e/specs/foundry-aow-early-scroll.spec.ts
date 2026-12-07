// foundry-aow — a scroll in the page's first second is kept when a drawer opens (BROWSER PASS).
// Codifies the acceptance criteria of foundry-aow:
//   BROWSER PASS — played: load, scroll the preview at once, open Get Code: the same section stays in view.
// The person loads the studio, turns the mouse wheel over the preview as soon as it shows, notes
// the section at the top of the light pane's view, opens Get Code (the panes narrow): that section is still in view and
// still the one at the top. The unit half is packages/editor/test/foundry-aow-early-scroll.test.ts.
// Measured (2026-10-04): on this host the preview first shows 2.0-2.2 s after navigation starts, past the 1 s in
// which keep-place ignored a scroll, so this spec is green at HEAD; the module's own test (the unit half) is red.
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { headerButton, panel, previewMain, previewPane } from "../helpers/person";

/** The section of the light pane at the top of the well's view: the section holding what is drawn there. */
const topSection = (page: Page) => previewPane(page, "light").evaluate((pane) => {
  let well: Element | null = pane.parentElement;
  while (well && !/(auto|scroll)/.test(getComputedStyle(well).overflowY)) well = well.parentElement;
  const w = (well ?? document.documentElement).getBoundingClientRect();
  const p = pane.getBoundingClientRect();
  const hit = document.elementFromPoint(Math.max(p.left, w.left) + 40, Math.max(w.top, 0) + 24);
  const sec = hit && pane.contains(hit) ? hit.closest("section") : null;
  return (sec?.querySelector("h2")?.textContent ?? "").trim();
});

test("BROWSER PASS: load, scroll the preview at once, open Get Code: the same section stays in view", async ({ page }) => {
  await page.goto("/");
  const box = (await previewMain(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 3, box.y + box.height / 2);
  await page.mouse.wheel(0, 1_800); // at once, as soon as the preview shows
  await page.waitForTimeout(300);
  const before = await topSection(page);
  expect(before, "a section is at the top of the view after the scroll").not.toBe("");
  expect(before, "the wheel moved the preview past Actions").not.toBe("Actions");
  await headerButton(page, "Get code").click();
  await expect(panel(page, "Get Code")).toBeVisible();
  await page.waitForTimeout(600);
  await expect(previewPane(page, "light").getByRole("region", { name: before, exact: true }), `${before} is still in view`).toBeInViewport();
  expect(await topSection(page), `the section at the top before (${before}) is the one at the top after`).toBe(before);
});
