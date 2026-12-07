// foundry-h7r — a person finds what the walk names (BROWSER PASS).
// Codifies the acceptance criteria of foundry-h7r:
//   BROWSER PASS — a person following W-DoD step 4 as written finds the mode selector and the Canvas hex field
//   without help (label or walk text changed; the owner's choice recorded).
//   1. Consider a control filter in the controls panel (45 colour rows). — made required by the owner (bead notes
//      2026-10-01 13:36: "the controls panel gets a search/filter (by label, key and section), not optional").
// The bead's notes add, by the owner's decisions at C4: the search covers panels (Rules, Contrast, Import, Get Code) and
// sections; the rail items carry visible labels; a control can be shown together with its effect ("Show in
// preview"); the bundle actions are labelled words in the switcher. Each is a test below.
// Written 2026-10-02. Found by role and words, driven with real keys and clicks.
import { test, expect, type Page } from "@playwright/test";
import { lit, rgbaIn, sameColor } from "../helpers/studio";
import {
  bundleList, controls, editingMode, field, findField, hasFocus, openSwitcher, panel, paneSection, previewPane, resetButtons, typeInto, unsavedFlag,
} from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const status = (page: Page) => controls(page).getByRole("search").getByRole("status");
const visibleRows = (page: Page) => resetButtons(page).filter({ visible: true }).count();
async function find(page: Page, words: string) {
  await typeInto(findField(page), words);
  await expect(status(page)).toContainText(words);
}

test.describe("foundry-h7r — finding controls and places by name", () => {
  test("BROWSER PASS: W-DoD step 4 as written — the mode selector reads Light; Canvas is found by name and takes #123456", async ({ page }) => {
    await page.goto("/?bundle=voicebox");
    // "The mode selector reads Light": a group named for the editing mode, its Light button pressed.
    const mode = controls(page).getByRole("group", { name: /\bmode\b/i });
    await expect(mode).toBeVisible();
    await expect(mode).toHaveAccessibleName(/editing mode/i);
    await expect(editingMode(page, "Light")).toHaveAttribute("aria-pressed", "true");
    // "Type #123456 into Canvas": the person types the walk's word into Find and presses Enter.
    await find(page, "Canvas");
    await expect(status(page)).toContainText(/Enter goes to Canvas/);
    await page.keyboard.press("Enter");
    const canvas = field(page, "Canvas background");
    await expect.poll(() => hasFocus(canvas), { message: "Enter goes to the Canvas hex field" }).toBe(true);
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("#123456");
    await expect.poll(async () => sameColor(await rgbaIn(previewPane(page, "light"), "var(--background)"), lit("#123456")), { message: "the light canvas changes" }).toBe(true);
    await expect(unsavedFlag(page)).toBeVisible();
  });

  test("AC 1: Find filters the rows by label, by key and by section; nothing found says so; clearing brings every row back", async ({ page }) => {
    await page.goto("/");
    const all = await visibleRows(page);
    expect(all, "rows shown before a search").toBeGreaterThan(20);
    await find(page, "Canvas"); // a label
    await expect.poll(() => visibleRows(page)).toBe(1);
    await expect(field(page, "Canvas background")).toBeVisible();
    await find(page, "background"); // a key (Canvas's, and Code Background's code-background)
    await expect.poll(() => visibleRows(page)).toBe(2);
    await expect(field(page, "Canvas background")).toBeVisible();
    await expect(field(page, "Code Background code-background")).toBeVisible();
    await find(page, "Sidebar"); // a section
    await expect(status(page)).toContainText(/11 controls/);
    await expect.poll(() => visibleRows(page)).toBe(11);
    await expect(field(page, "Rail sidebar")).toBeVisible();
    await find(page, "zzzz");
    await expect(status(page)).toContainText(/Nothing matches/);
    await expect.poll(() => visibleRows(page)).toBe(0);
    await controls(page).getByRole("button", { name: "Clear the search" }).click();
    await expect(findField(page)).toHaveValue("");
    await expect.poll(() => visibleRows(page), { message: "every row is back" }).toBe(all);
  });

  test("the search covers panels: Rules, Contrast, Import and Get Code open from it", async ({ page }) => {
    await page.goto("/");
    for (const [words, name] of [["rules", "Rules"], ["contrast", "Contrast"], ["import", "Import"], ["get code", "Get Code"]] as const) {
      await find(page, words);
      const place = controls(page).getByRole("list", { name: "Places" }).getByRole("button", { name: new RegExp(`^Open ${name}$`, "i") });
      await expect(place, `Find "${words}" offers ${name}`).toBeVisible();
      await place.click();
      await expect(panel(page, name), `${name} opens`).toBeVisible();
      await page.keyboard.press("Escape");
    }
  });

  test("the rail items carry visible words, not icons alone", async ({ page }) => {
    await page.goto("/");
    const rail = page.getByRole("navigation", { name: "Control sections" });
    for (const word of ["Color", "Type", "Shape", "Space", "Elevation", "Behavior", "Icons", "Sidebar", "Header", "Rules"]) {
      await expect(rail.getByText(new RegExp(`^${word}$`, "i")).first(), `the rail reads ${word}`).toBeVisible();
    }
  });

  test("a control and its effect together: Sidebar's 'Show in preview: Pages' brings the page rail on screen", async ({ page }) => {
    await page.goto("/");
    await find(page, "Menu style");
    const show = controls(page).getByRole("button", { name: /^Show (in preview: )?Pages( in the preview)?$/ }).first();
    await show.click();
    const pages = paneSection(page, "light", "Pages");
    await expect.poll(async () => {
      const r = await pages.boundingBox();
      return !!r && r.y < 900 && r.y + r.height > 0;
    }, { message: "the Pages section is on screen" }).toBe(true);
    await expect(controls(page).getByRole("group", { name: "Menu style" }), "the control is still on screen").toBeInViewport();
  });

  test("the bundle actions are words in the switcher: Rename…, Revert to saved, Export bundle JSON, Delete…", async ({ page }) => {
    await page.goto("/");
    await openSwitcher(page);
    await expect(bundleList(page)).toBeVisible();
    for (const words of ["Rename…", "Revert to saved", "Export bundle JSON", "Delete…"]) {
      await expect(page.getByRole("banner").getByRole("button", { name: words, exact: true }), words).toBeVisible();
    }
  });
});
