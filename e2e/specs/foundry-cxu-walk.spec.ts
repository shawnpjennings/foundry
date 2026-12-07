// W-U3 — import (walk for U3, foundry-cxu)
// Codifies the acceptance spec § U3 — import flow (BROWSER PASS: walk W-U3), walk text from
// the walk script § W-U3, one step per sentence part.
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The file is dropped on the header's
// Import button (found by its name; the drop is the one synthetic event, see e2e/helpers/person.ts), the role is
// picked in the report's select by its words ("Panel (card)"), the report's button is the UI's "Create bundle"
// (foundry-h3f), and the paste is typed into the "Or paste DESIGN.md text" box.
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { rgbaIn, lit, expectColor, sameColor, fixturePath } from "../helpers/studio";
import { bundleNames, dropFileOn, headerButton, panel, previewPane, switcher } from "../helpers/person";

const RAWBLOCK = readFileSync(fixturePath("rawblock.DESIGN.md"), "utf8");
const TWIN_COLORS = `# Twin Colors Walk

## Colors

- **Black** (#000000): Text
- **White** (#FFFFFF): Background

## Colors

- **Red** (#FF0000): Error
`;

test("W-U3 import", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const importPanel = panel(page, "Import");
  const report = importPanel.getByRole("region", { name: "Import report" });
  const light = previewPane(page, "light");

  await test.step('"Drop rawblock.DESIGN.md: report lists content-secondary and content-tertiary as undefined"', async () => {
    await expect(headerButton(page, "Import")).toBeVisible();
    await dropFileOn(headerButton(page, "Import"), "rawblock.DESIGN.md", RAWBLOCK);
    await expect(report).toBeVisible();
    const undef = report.getByRole("region", { name: /^Undefined references · \d+$/ });
    await expect(undef).toBeVisible();
    await expect(undef.getByRole("listitem").filter({ hasText: /^content-secondary$/ })).toHaveCount(1);
    await expect(undef.getByRole("listitem").filter({ hasText: /^content-tertiary$/ })).toHaveCount(1);
  });

  await test.step('"remap an unmapped value to Panel and see `--card` change in the preview"', async () => {
    const before = await rgbaIn(light, "var(--card)");
    const value = lit("#CCCCCC"); // E2 AC 3: disabled #CCCCCC → custom token disabled-border
    expect(sameColor(before, value), "--card already equals the remapped value; the walk could not see a change").toBe(false);
    const chooser = report.getByRole("combobox", { name: "Role for disabled-border" });
    await expect(chooser).toBeVisible();
    await chooser.selectOption({ label: "Panel (card)" });
    await expect.poll(async () => sameColor(await rgbaIn(light, "var(--card)"), value), { message: "--card changes to the remapped value" }).toBe(true);
  });

  await test.step('"confirm; the new bundle is named "RawBlock Design System" and selected"', async () => {
    await report.getByRole("button", { name: "Create bundle", exact: true }).click();
    await expect(report).toBeHidden();
    await expect(switcher(page)).toContainText("RawBlock Design System");
    expectColor(await rgbaIn(light, "var(--card)"), lit("#CCCCCC"), "--card of the confirmed bundle");
  });

  await test.step('"Paste text with two "## Colors" headings: an error banner, no bundle created, the previous bundle still selected."', async () => {
    await headerButton(page, "Import").click();
    const paste = importPanel.getByRole("textbox", { name: "Or paste DESIGN.md text" });
    await paste.click();
    await page.keyboard.insertText(TWIN_COLORS);
    await importPanel.getByRole("button", { name: "Import text", exact: true }).click();
    const banner = importPanel.getByRole("alert").filter({ hasText: /not imported/i });
    await expect(banner, "an error banner").toBeVisible();
    await expect(banner).toContainText(/## Colors/);
    await expect(importPanel.getByRole("button", { name: "Create bundle" })).toHaveCount(0);
    await expect(switcher(page)).toContainText("RawBlock Design System");
    expect(await bundleNames(page), "no bundle created").not.toContain("Twin Colors Walk");
  });
});
