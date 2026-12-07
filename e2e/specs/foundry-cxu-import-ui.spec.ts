// U3 — import flow (foundry-cxu)
// Codifies the acceptance spec § U3 — import flow (BROWSER PASS: this file + foundry-cxu-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CODE PASS ("passes") names neither a file nor an API, so it has no locked unit file here
// (e2e/helpers/CONTRACT.md § Walks for GUI beads): the builder writes those tests next to the code.
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import {
  openStudio, tid, pane, rgbaIn, lit, expectColor, sameColor, setHex, chooseRole, dropFile,
  fixturePath, styleProp, firstFamily,
} from "../helpers/studio";

const RAWBLOCK = readFileSync(fixturePath("rawblock.DESIGN.md"), "utf8");
const RAWBLOCK_NAME = "RawBlock Design System"; // the fixture's H1

/** A DESIGN.md with two "## Colors" headings (U3 AC 5, E2 AC 7). */
const TWIN_COLORS = `# Twin Colors Test

## Colors

- **Black** (#000000): Text
- **White** (#FFFFFF): Background

## Colors

- **Red** (#FF0000): Error
`;

/** A DESIGN.md naming a font that is not on Google Fonts (U3 AC 7). */
const BAD_FONT = "Zzyzx Grotesk Nonexistent";
const BAD_FONT_DOC = `# Zzyzx Font Test

## Colors

- **Black** (#000000): Text, borders, fills
- **White** (#FFFFFF): Background, inverse text

## Typography

- **Headline Font**: ${BAD_FONT}
- **Body Font**: ${BAD_FONT}

- **h1**: ${BAD_FONT} 64px regular, 1.0 line height
- **body**: ${BAD_FONT} 16px regular, 1.6 line height
`;

/** Lines of the open switcher list (items have the bundle names as their text), then close it. */
async function switcherLines(page: Page): Promise<string[]> {
  const list = tid(page, "foundry-switcher-list");
  if (!(await list.isVisible())) await tid(page, "foundry-switcher").click();
  await expect(list).toBeVisible();
  const text = await list.innerText();
  await page.keyboard.press("Escape");
  if (await list.isVisible()) await tid(page, "foundry-switcher").click();
  await expect(list).toBeHidden();
  return text.split("\n").map((l) => l.trim()).filter(Boolean);
}

const dropRawBlock = (page: Page) => dropFile(tid(page, "foundry-import"), "rawblock.DESIGN.md", RAWBLOCK);

test.describe("U3 import flow (foundry-cxu)", () => {
  test("1. foundry-import accepts a dropped file, a picked file, or pasted text", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    const report = tid(page, "foundry-import-report");

    // Dropped file.
    await expect(tid(page, "foundry-import")).toBeVisible();
    await dropRawBlock(page);
    await expect(report).toBeVisible();
    await expect(tid(page, "foundry-report-undefined")).toContainText("content-secondary");
    await tid(page, "foundry-import-cancel").click();
    await expect(report).toBeHidden();

    // Picked file.
    await tid(page, "foundry-import").click();
    await tid(page, "foundry-import-file").setInputFiles(fixturePath("rawblock.DESIGN.md"));
    await expect(report).toBeVisible();
    await expect(tid(page, "foundry-report-undefined")).toContainText("content-secondary");
    await tid(page, "foundry-import-cancel").click();
    await expect(report).toBeHidden();

    // Pasted text.
    await tid(page, "foundry-import").click();
    await tid(page, "foundry-import-paste").fill(RAWBLOCK);
    await tid(page, "foundry-import-submit").click();
    await expect(report).toBeVisible();
    await expect(tid(page, "foundry-report-undefined")).toContainText("content-secondary");
  });

  test("2. rawblock.DESIGN.md opens the report with the two undefined references and the warnings section", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-import")).toBeVisible();
    await dropRawBlock(page);
    await expect(tid(page, "foundry-import-report")).toBeVisible();
    const undef = tid(page, "foundry-report-undefined");
    const items = (await undef.locator("li").allInnerTexts()).map((t) => t.trim());
    expect(items.some((t) => t.includes("content-secondary")), `undefined refs: ${JSON.stringify(items)}`).toBe(true);
    expect(items.some((t) => t.includes("content-tertiary")), `undefined refs: ${JSON.stringify(items)}`).toBe(true);
    // The prose-vs-token warnings section exists (RawBlock has no front matter, so it may be empty).
    await expect(tid(page, "foundry-report-warnings")).toBeAttached();
  });

  test("3. an unmapped value remapped to Panel updates --card", async ({ page }) => {
    await openStudio(page);
    await expect(tid(page, "foundry-import")).toBeVisible();
    await dropRawBlock(page);
    await expect(tid(page, "foundry-import-report")).toBeVisible();
    // E2 AC 3: RawBlock's disabled #CCCCCC lands as the unmapped custom token `disabled-border`.
    const value = lit("#CCCCCC");
    const light = pane(page, "light");
    await chooseRole(tid(page, "foundry-remap-disabled-border"), "card", "Panel");
    // W-U3: the change shows in the preview while the report is open…
    await expect.poll(async () => sameColor(await rgbaIn(light, "var(--card)"), value), { message: "--card follows the remap" }).toBe(true);
    // …and the confirmed bundle carries it.
    await tid(page, "foundry-import-confirm").click();
    await expect(tid(page, "foundry-import-report")).toBeHidden();
    expectColor(await rgbaIn(light, "var(--card)"), value, "--card after confirm");
  });

  test("4. confirm creates a bundle named from the H1 and selects it", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-import")).toBeVisible();
    await dropRawBlock(page);
    await expect(tid(page, "foundry-import-report")).toBeVisible();
    await tid(page, "foundry-import-confirm").click();
    await expect(tid(page, "foundry-import-report")).toBeHidden();
    await expect(tid(page, "foundry-switcher")).toContainText(RAWBLOCK_NAME);
    expect(await switcherLines(page)).toContain(RAWBLOCK_NAME);
  });

  test('5. duplicate "## Colors" is an error and creates no bundle', async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-import")).toBeVisible();
    await tid(page, "foundry-import").click();
    await tid(page, "foundry-import-paste").fill(TWIN_COLORS);
    await tid(page, "foundry-import-submit").click();
    await expect(tid(page, "foundry-import-error")).toBeVisible();
    await expect(tid(page, "foundry-import-confirm")).toBeHidden();
    await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");
    const lines = await switcherLines(page);
    expect(lines.some((l) => l.includes("Twin Colors Test")), `switcher: ${JSON.stringify(lines)}`).toBe(false);
  });

  test("6. Cancel creates nothing and leaves the previous bundle selected", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-import")).toBeVisible();
    await dropRawBlock(page);
    await expect(tid(page, "foundry-import-report")).toBeVisible();
    await tid(page, "foundry-import-cancel").click();
    await expect(tid(page, "foundry-import-report")).toBeHidden();
    const sw = tid(page, "foundry-switcher");
    await expect(sw).toContainText("RawBlock");
    await expect(sw).not.toContainText("Design System");
    const lines = await switcherLines(page);
    expect(lines.some((l) => l.includes(RAWBLOCK_NAME)), `switcher: ${JSON.stringify(lines)}`).toBe(false);
  });

  test("7. a font not on Google Fonts warns in the report and the preview uses the fallback", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-import")).toBeVisible();
    await tid(page, "foundry-import").click();
    await tid(page, "foundry-import-paste").fill(BAD_FONT_DOC);
    await tid(page, "foundry-import-submit").click();
    await expect(tid(page, "foundry-import-report")).toBeVisible();
    await expect(tid(page, "foundry-report-warnings")).toContainText("Zzyzx");
    await tid(page, "foundry-import-confirm").click();
    await expect(tid(page, "foundry-switcher")).toContainText("Zzyzx Font Test");
    const h1 = pane(page, "light").getByTestId("foundry-specimen-h1").first();
    await expect.poll(async () => firstFamily(await styleProp(h1, "font-family")), { message: "specimen H1 first family" }).not.toBe(BAD_FONT);
  });

  test("8. confirming while the current bundle is dirty shows Save · Discard · Cancel first", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-import")).toBeVisible();
    await setHex(page, "background", "#123456");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    await dropRawBlock(page);
    await expect(tid(page, "foundry-import-report")).toBeVisible();
    await tid(page, "foundry-import-confirm").click();
    const prompt = tid(page, "foundry-dirty-prompt");
    await expect(prompt).toBeVisible();
    await expect(tid(page, "foundry-prompt-save")).toBeVisible();
    await expect(tid(page, "foundry-prompt-discard")).toBeVisible();
    await expect(tid(page, "foundry-prompt-cancel")).toBeVisible();
    // Nothing was created yet: the edited bundle is still the selected one.
    await expect(tid(page, "foundry-switcher")).not.toContainText("Design System");
  });

  test('9. the created bundle is saved, suffixed "(imported)" on a name collision, and Save saves in place', async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    const sw = tid(page, "foundry-switcher");
    const importOnce = async () => {
      await dropRawBlock(page);
      await expect(tid(page, "foundry-import-report")).toBeVisible();
      await tid(page, "foundry-import-confirm").click();
      await expect(tid(page, "foundry-import-report")).toBeHidden();
    };
    await expect(tid(page, "foundry-import")).toBeVisible();
    await importOnce();
    await expect(sw).toContainText(RAWBLOCK_NAME);
    await expect(tid(page, "foundry-dirty")).toBeHidden();

    await importOnce();
    await expect(sw).toContainText(`${RAWBLOCK_NAME} (imported)`);
    await expect(tid(page, "foundry-dirty")).toBeHidden();
    const lines = await switcherLines(page);
    expect(lines.filter((l) => l === RAWBLOCK_NAME).length, JSON.stringify(lines)).toBe(1);
    expect(lines.filter((l) => l === `${RAWBLOCK_NAME} (imported)`).length, JSON.stringify(lines)).toBe(1);

    // Save on the imported bundle saves in place: no new switcher entry.
    await setHex(page, "background", "#123456");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    await tid(page, "foundry-save").click();
    await expect(tid(page, "foundry-dirty")).toBeHidden();
    await expect(sw).toContainText(`${RAWBLOCK_NAME} (imported)`);
    const after = await switcherLines(page);
    expect(after.length, `before ${JSON.stringify(lines)} after ${JSON.stringify(after)}`).toBe(lines.length);
    expect(after.some((l) => /copy|\(2\)/.test(l)), JSON.stringify(after)).toBe(false);
  });
});
