// U5 — save, load, library (foundry-jx8)
// Codifies the acceptance spec § U5 — save, load, library (BROWSER PASS: this file +
// foundry-jx8-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CODE PASS ("bun test for the FoundryStorage local adapter") names an internal adapter whose API
// ACCEPTANCE does not fix, so it has no locked unit file (e2e/helpers/CONTRACT.md § Walks for GUI
// beads): the builder writes it next to the code.
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { openStudio, tid, pane, rgbaIn, lit, expectColor, sameColor, setHex, pickBundle, dropFile } from "../helpers/studio";

const PRESET_NAMES = ["Neutral", "RawBlock", "VoiceBox"];

/** Lines of the switcher list (items have the bundle names as their text); leaves the list closed. */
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

/** Click a switcher action (rename, delete, revert, export) — opening the switcher first if it lives there. */
async function switcherAction(page: Page, id: string) {
  const b = tid(page, id);
  if (!(await b.isVisible())) await tid(page, "foundry-switcher").click();
  await b.click();
}

/** Accept a confirmation if the app asks for one (ACCEPTANCE does not say whether it must). */
async function okIfAsked(page: Page) {
  const ok = tid(page, "foundry-confirm-ok");
  try { await ok.click({ timeout: 1_500 }); } catch { /* no confirmation asked */ }
}

const bg = (page: Page) => rgbaIn(pane(page, "light"), "var(--background)");

async function save(page: Page) {
  await tid(page, "foundry-save").click();
  await expect(tid(page, "foundry-dirty")).toBeHidden();
}

async function exportJson(page: Page): Promise<{ name: string; text: string }> {
  const [dl] = await Promise.all([page.waitForEvent("download"), switcherAction(page, "foundry-export-json")]);
  return { name: dl.suggestedFilename(), text: readFileSync(await dl.path(), "utf8") };
}

/** Drop a *.foundry.json on the import target, confirm a report if one opens, and wait for the name to be listed. */
async function dropBundle(page: Page, fileName: string, text: string, expectName: string) {
  await dropFile(tid(page, "foundry-import"), fileName, text, "application/json");
  try { await tid(page, "foundry-import-confirm").click({ timeout: 3_000 }); } catch { /* imported without a report */ }
  await expect.poll(async () => (await switcherLines(page)).includes(expectName), { message: `switcher lists ${expectName}` }).toBe(true);
}

test.describe("U5 library (foundry-jx8)", () => {
  test("1. Save clears the dirty flag; after reload the edited value is applied", async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    await setHex(page, "background", "#123456");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    await save(page);
    await page.reload();
    await expect(tid(page, "foundry-dirty")).toBeHidden();
    await expect.poll(async () => sameColor(await bg(page), lit("#123456")), { message: "saved --background after reload" }).toBe(true);
  });

  test('2. the switcher lists three presets plus saved bundles; Save on a preset creates "<Preset> copy"', async ({ page }) => {
    await openStudio(page);
    let lines = await switcherLines(page);
    for (const n of PRESET_NAMES) expect(lines, `switcher lists ${n}`).toContain(n);

    await pickBundle(page, "VoiceBox");
    const original = await bg(page);
    await setHex(page, "background", "#123456");
    await save(page);
    await expect(tid(page, "foundry-switcher")).toContainText("VoiceBox copy");
    lines = await switcherLines(page);
    for (const n of [...PRESET_NAMES, "VoiceBox copy"]) expect(lines, `switcher lists ${n}`).toContain(n);

    // The preset itself is unchanged.
    await pickBundle(page, "VoiceBox");
    await expect(tid(page, "foundry-switcher")).not.toContainText("copy");
    expectColor(await bg(page), original, "VoiceBox preset --background after saving a copy");
  });

  // Choice (T0): "identical" is checked by re-exporting and comparing the two *.foundry.json files
  // byte for byte. The original is deleted before the re-import so the name does not collide (a
  // collision would rename it with "(2)", AC 9, and the files would differ only by that name).
  test("3. Export bundle JSON downloads *.foundry.json; importing it recreates an identical bundle", async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    await setHex(page, "background", "#123456");
    await save(page);
    await expect(tid(page, "foundry-switcher")).toContainText("RawBlock copy");
    const first = await exportJson(page);
    expect(first.name).toMatch(/\.foundry\.json$/);

    await switcherAction(page, "foundry-switcher-delete");
    await expect(tid(page, "foundry-confirm")).toBeVisible();
    await tid(page, "foundry-confirm-ok").click();
    expect(await switcherLines(page)).not.toContain("RawBlock copy");

    await dropBundle(page, first.name, first.text, "RawBlock copy");
    await pickBundle(page, "RawBlock copy");
    await expect(tid(page, "foundry-dirty")).toBeHidden();
    const second = await exportJson(page);
    expect(second.text).toBe(first.text);
  });

  test("4. deleting a saved bundle asks for confirmation, removes it, and lands on a preset", async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    await setHex(page, "background", "#123456");
    await save(page);
    await expect(tid(page, "foundry-switcher")).toContainText("RawBlock copy");
    await switcherAction(page, "foundry-switcher-delete");
    await expect(tid(page, "foundry-confirm")).toBeVisible();
    await tid(page, "foundry-confirm-ok").click();
    await expect(tid(page, "foundry-confirm")).toBeHidden();
    const sw = tid(page, "foundry-switcher");
    await expect(sw).not.toContainText("copy");
    await expect(sw).toHaveText(/\b(Neutral|RawBlock|VoiceBox)\b/);
    expect(await switcherLines(page)).not.toContain("RawBlock copy");
  });

  test("5. switching bundles while dirty shows Save · Discard · Cancel; Cancel keeps the edits and the bundle", async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    await setHex(page, "background", "#123456");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    await pickBundle(page, "Neutral");
    await expect(tid(page, "foundry-dirty-prompt")).toBeVisible();
    await expect(tid(page, "foundry-prompt-save")).toBeVisible();
    await expect(tid(page, "foundry-prompt-discard")).toBeVisible();
    await tid(page, "foundry-prompt-cancel").click();
    await expect(tid(page, "foundry-dirty-prompt")).toBeHidden();
    await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    expectColor(await bg(page), lit("#123456"), "edited --background kept");
  });

  test("6. unsaved edits survive a reload as a draft; closing the tab while dirty warns (beforeunload)", async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    await setHex(page, "background", "#123456");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    await page.reload();
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");
    await expect.poll(async () => sameColor(await bg(page), lit("#123456")), { message: "draft --background after reload" }).toBe(true);

    // A real click gives the reloaded document the user activation Chrome needs for beforeunload.
    await tid(page, "foundry-hex-background").click();
    await setHex(page, "background", "#234567");
    const dialog = page.waitForEvent("dialog");
    await page.close({ runBeforeUnload: true });
    const d = await dialog;
    expect(d.type()).toBe("beforeunload");
    await d.accept();
  });

  test('7. rename from the switcher; collisions get "(2)"; Save on a preset always makes a unique copy', async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "Neutral");
    await save(page);
    await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy");
    await pickBundle(page, "Neutral");
    await save(page);
    await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy (2)");
    let lines = await switcherLines(page);
    expect(lines).toContain("Neutral copy");
    expect(lines).toContain("Neutral copy (2)");

    const rename = async (to: string) => {
      await switcherAction(page, "foundry-switcher-rename");
      const input = tid(page, "foundry-rename-input");
      await expect(input).toBeVisible();
      await input.fill(to);
      await input.press("Enter");
    };
    await rename("Velvet"); // current: "Neutral copy (2)"
    await expect(tid(page, "foundry-switcher")).toContainText("Velvet");
    await pickBundle(page, "Neutral copy");
    await rename("Velvet"); // collides with the first rename
    await expect(tid(page, "foundry-switcher")).toContainText("Velvet (2)");
    lines = await switcherLines(page);
    expect(lines).toContain("Velvet");
    expect(lines).toContain("Velvet (2)");
    expect(lines).not.toContain("Neutral copy");
  });

  test("8. foundry-revert restores the saved state and clears the dirty flag", async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    await setHex(page, "background", "#123456");
    await save(page);
    await setHex(page, "background", "#654321");
    await expect(tid(page, "foundry-dirty")).toBeVisible();
    expectColor(await bg(page), lit("#654321"), "edited --background");
    await switcherAction(page, "foundry-revert");
    await okIfAsked(page);
    await expect(tid(page, "foundry-dirty")).toBeHidden();
    await expect.poll(async () => sameColor(await bg(page), lit("#123456")), { message: "reverted --background" }).toBe(true);
  });

  test('9. dropping a *.foundry.json on the import target imports it; a name collision gets "(2)"', async ({ page }) => {
    await openStudio(page);
    await pickBundle(page, "RawBlock");
    const preset = await exportJson(page);
    expect(preset.name).toMatch(/\.foundry\.json$/);

    const renamed = JSON.stringify({ ...JSON.parse(preset.text), name: "Dropped Bundle" });
    await dropBundle(page, "dropped.foundry.json", renamed, "Dropped Bundle");
    expect(await switcherLines(page)).toContain("Dropped Bundle");

    await dropBundle(page, preset.name, preset.text, "RawBlock (2)");
    const lines = await switcherLines(page);
    expect(lines).toContain("RawBlock");
    expect(lines).toContain("RawBlock (2)");
  });
});
