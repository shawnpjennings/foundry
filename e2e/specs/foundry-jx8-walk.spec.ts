// W-U5 — library (walk for U5, foundry-jx8)
// Codifies the acceptance spec § U5 — save, load, library (BROWSER PASS: walk W-U5), walk text
// from the walk script § W-U5, one step per sentence.
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. Bundles are picked in the switcher's
// "Bundles" list, the bundle actions are the switcher menu's words ("Export bundle JSON", "Delete…", "Revert to
// saved"), Save is the header's button, prompts are answered by their buttons, edits are typed into the Canvas field
// and a *.foundry.json is dropped on the header's Import (e2e/helpers/person.ts). Closing the tab is the page close
// a person's click on the tab's × makes (Playwright cannot reach the browser's own tab strip).
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { rgbaIn, lit, expectColor, sameColor } from "../helpers/studio";
import { bundleAction, bundleNames, dialog, dropFileOn, field, headerButton, panel, pickBundle, previewPane, switcher, typeInto, unsavedFlag } from "../helpers/person";

/** Type a hex into Canvas like a person. */
const typeCanvas = (page: Page, value: string) => typeInto(field(page, "Canvas background"), value);

async function exportJson(page: Page): Promise<{ name: string; text: string }> {
  const [dl] = await Promise.all([page.waitForEvent("download"), bundleAction(page, "Export bundle JSON")]);
  return { name: dl.suggestedFilename(), text: readFileSync(await dl.path(), "utf8") };
}
async function dropBundle(page: Page, fileName: string, text: string, expectName: string) {
  await dropFileOn(headerButton(page, "Import"), fileName, text, "application/json");
  const create = panel(page, "Import").getByRole("button", { name: "Create bundle", exact: true });
  if (await create.waitFor({ state: "visible", timeout: 3_000 }).then(() => true, () => false)) await create.click(); // imported with a report
  await expect.poll(async () => (await bundleNames(page)).includes(expectName), { message: `switcher lists ${expectName}` }).toBe(true);
}
/** Answer a confirmation if one is asked: its confirming button is the one that is not Cancel. */
async function confirmIfAsked(page: Page, timeout = 1_500) {
  const ask = page.getByRole("dialog");
  if (!(await ask.waitFor({ state: "visible", timeout }).then(() => true, () => false))) return;
  await ask.getByRole("button").filter({ hasNotText: /^cancel$/i }).last().click();
  await expect(ask).toBeHidden();
}
const bg = (page: Page) => rgbaIn(previewPane(page, "light"), "var(--background)");
const withoutName = (json: string) => { const b = JSON.parse(json); delete b.name; return b; };

test("W-U5 library", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const sw = switcher(page);
  const dirty = unsavedFlag(page);

  await test.step('"Edit, Save, reload: preserved."', async () => {
    await pickBundle(page, "RawBlock");
    await typeCanvas(page, "#123456");
    await expect(dirty).toBeVisible();
    await headerButton(page, "Save").click();
    await expect(dirty).toBeHidden();
    await page.reload();
    await expect(sw).toContainText("RawBlock copy");
    await expect(dirty).toBeHidden();
    await expect.poll(async () => sameColor(await bg(page), lit("#123456")), { message: "saved Canvas after reload" }).toBe(true);
  });

  await test.step('"Save on a preset: a "<Preset> copy" appears, the preset itself unchanged."', async () => {
    await pickBundle(page, "VoiceBox");
    const original = await bg(page);
    await headerButton(page, "Save").click();
    await expect(sw).toContainText("VoiceBox copy");
    expect(await bundleNames(page)).toContain("VoiceBox copy");
    await pickBundle(page, "VoiceBox");
    await expect(sw).not.toContainText("copy");
    expectColor(await bg(page), original, "VoiceBox preset Canvas");
    await pickBundle(page, "VoiceBox copy");
    await expect(sw).toContainText("VoiceBox copy");
  });

  await test.step('"Export bundle JSON, import it back: identical bundle, no dirty flag."', async () => {
    const first = await exportJson(page);
    expect(first.name).toMatch(/\.foundry\.json$/);
    // The name collides with the bundle it came from, so it comes back as "(2)" (U5 AC 9); the
    // rest of the bundle must be identical.
    await dropBundle(page, first.name, first.text, "VoiceBox copy (2)");
    await pickBundle(page, "VoiceBox copy (2)");
    await expect(sw).toContainText("VoiceBox copy (2)");
    await expect(dirty).toBeHidden();
    const second = await exportJson(page);
    expect(withoutName(second.text)).toEqual(withoutName(first.text));
  });

  await test.step('"Delete a saved bundle: confirmation, then gone from the switcher, and the switcher lands on a preset."', async () => {
    await bundleAction(page, "Delete…");
    const ask = page.getByRole("dialog");
    await expect(ask, "a confirmation").toBeVisible();
    await expect(ask).toContainText("VoiceBox copy (2)");
    await ask.getByRole("button").filter({ hasNotText: /^cancel$/i }).last().click();
    await expect(ask).toBeHidden();
    await expect(sw).not.toContainText("copy");
    await expect(sw).toHaveText(/\b(Neutral|RawBlock|VoiceBox)\b/);
    expect(await bundleNames(page)).not.toContain("VoiceBox copy (2)");
  });

  await test.step('"Edit, then reload without saving: the edits are back with the dirty flag."', async () => {
    const name = (await sw.innerText()).trim();
    await typeCanvas(page, "#345678");
    await expect(dirty).toBeVisible();
    await page.reload();
    await expect(dirty).toBeVisible();
    await expect(sw).toContainText(name);
    await expect.poll(async () => sameColor(await bg(page), lit("#345678")), { message: "draft Canvas after reload" }).toBe(true);
  });

  await test.step('"Edit, then try to close the tab: the browser warns."', async () => {
    await typeCanvas(page, "#456789");
    await expect(dirty).toBeVisible();
    const warned = page.waitForEvent("dialog");
    await page.close({ runBeforeUnload: true });
    const d = await warned;
    expect(d.type()).toBe("beforeunload");
    await d.dismiss(); // the person stays on the page
    expect(page.isClosed()).toBe(false);
  });

  await test.step('"Save on Neutral twice: "Neutral copy" and "Neutral copy (2)"."', async () => {
    await pickBundle(page, "Neutral");
    // Leaving the dirty draft asks first (U5 AC 5); the person discards it.
    const prompt = dialog(page, /save your edits/i);
    await expect(prompt).toBeVisible();
    await prompt.getByRole("button", { name: "Discard", exact: true }).click();
    await expect(sw).toContainText("Neutral");
    await headerButton(page, "Save").click();
    await expect(sw).toContainText("Neutral copy");
    await pickBundle(page, "Neutral");
    await headerButton(page, "Save").click();
    await expect(sw).toContainText("Neutral copy (2)");
    const lines = await bundleNames(page);
    expect(lines).toContain("Neutral copy");
    expect(lines).toContain("Neutral copy (2)");
  });

  await test.step('"Revert to saved clears an edit."', async () => {
    const saved = await bg(page);
    await typeCanvas(page, "#56789a");
    await expect(dirty).toBeVisible();
    await bundleAction(page, "Revert to saved");
    await confirmIfAsked(page);
    await expect(dirty).toBeHidden();
    await expect.poll(async () => sameColor(await bg(page), saved), { message: "reverted Canvas" }).toBe(true);
  });

  await test.step('"Drop a `*.foundry.json` on the import target: it appears, renamed with "(2)" if the name exists."', async () => {
    await pickBundle(page, "RawBlock");
    const preset = await exportJson(page);
    await dropBundle(page, preset.name, preset.text, "RawBlock (2)");
    expect(await bundleNames(page)).toContain("RawBlock");
  });
});
