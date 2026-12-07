// K2 (foundry-uzl) — walk W-K2 (the walk script § "W-K1 / W-K2 / W-K5"), the K2 sentences.
// Codifies the acceptance spec § K2 (BROWSER PASS: "walk W-K2 green").
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. Each extended family is found by its
// role and words in the kitchen sink (tabs, the members list, the table, "Rename theme", "Theme actions", the chart,
// the avatars, the progress bars, the blockquote); the dialog is opened with a click on "Rename theme" and closed
// with Escape (e2e/helpers/person.ts).
//
// K2 owns "every family appears … light and dark" for its extended families and "Open a dialog:
// it is themed like its own mode, not the other". The hover sentence is K1's (foundry-7dg-walk),
// the Pages sentence K5's (foundry-a5w-walk).
// T0 readings: the extended families are K2's scope list (tabs, list, table, dialog, dropdown-menu,
// chart, avatar, progress, blockquote); "themed like its own mode" is the open dialog's background =
// its pane's var(--popover) (K2 AC 3), and "not the other" is checked whenever the two panes'
// popovers differ.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { expectColor, rgbaIn, rgbaOf, sameColor } from "../helpers/studio";
import { paneSection, previewPane, type Mode } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const MODES: Mode[] = ["light", "dark"];
const other = (m: Mode): Mode => (m === "light" ? "dark" : "light");
const group = (p: Page, m: Mode, section: string, name: string) => paneSection(p, m, section).getByRole("group", { name, exact: true });

/** K2's extended families, each as a person finds it in a pane. */
const EXTENDED: [string, (page: Page, m: Mode) => Locator][] = [
  ["tabs", (p, m) => group(p, m, "Navigation", "Tabs").getByRole("tablist").first()],
  ["list", (p, m) => group(p, m, "Navigation", "List").getByRole("list").first()],
  ["table", (p, m) => group(p, m, "Data", "Table").getByRole("table").first()],
  ["dialog", (p, m) => dialogTrigger(p, m)],
  ["dropdown-menu", (p, m) => group(p, m, "Overlays", "Dropdown menu").getByRole("button", { name: "Theme actions", exact: true })],
  ["chart", (p, m) => group(p, m, "Data", "Chart").locator("svg").first()],
  ["avatar", (p, m) => group(p, m, "Data", "Avatar").locator('[data-slot="avatar"]').first()],
  ["progress", (p, m) => group(p, m, "Data", "Progress").getByRole("progressbar").first()],
  ["blockquote", (p, m) => paneSection(p, m, "Type specimen").getByRole("blockquote").first()],
];
const dialogTrigger = (p: Page, m: Mode) => group(p, m, "Overlays", "Dialog").getByRole("button", { name: "Rename theme", exact: true });

async function openDialogIn(page: Page, mode: Mode) {
  const trigger = dialogTrigger(page, mode);
  await expect(trigger, `${mode} dialog trigger`).toBeAttached();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const dlg = previewPane(page, mode).getByRole("dialog").first();
  await expect(dlg, `${mode} dialog opens inside its own pane`).toBeVisible();
  return dlg;
}

test("W-K2 — extended catalog, played as a person", async ({ page }) => {
  await page.goto("/");

  await test.step('"Scroll the kitchen sink: every family appears in every state row for the active preset, light and dark."', async () => {
    for (const mode of MODES) {
      await expect(previewPane(page, mode)).toBeVisible();
      for (const [name, find] of EXTENDED) {
        const c = find(page, mode);
        await expect(c, `${mode} pane has ${name}`).toBeAttached();
        await c.scrollIntoViewIfNeeded();
        await expect(c, `${mode} pane shows ${name}`).toBeVisible();
      }
    }
  });

  await test.step('"Open a dialog: it is themed like its own mode, not the other."', async () => {
    for (const mode of MODES) {
      const dlg = await openDialogIn(page, mode);
      const own = await rgbaIn(previewPane(page, mode), "var(--popover)");
      const theirs = await rgbaIn(previewPane(page, other(mode)), "var(--popover)");
      const bg = await rgbaOf(dlg, "background-color");
      expectColor(bg, own, `${mode} dialog background vs its own pane's popover`);
      if (!sameColor(own, theirs)) expect(sameColor(bg, theirs), `${mode} dialog is not themed like the ${other(mode)} pane`).toBe(false);
      await page.keyboard.press("Escape");
      await expect(dlg, `${mode} dialog closes on Escape`).toBeHidden();
    }
  });
});
