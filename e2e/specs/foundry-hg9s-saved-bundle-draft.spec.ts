// foundry-hg9s — unsaved edits on a saved bundle survive a reload; the address follows the open bundle
// Codifies the acceptance criteria of foundry-hg9s:
//   BROWSER PASS — on a saved library bundle, an unsaved edit followed by a reload comes back with its value and
//   the UNSAVED flag, for a bundle opened by Save-as-copy and for one picked from the switcher; and picking a
//   bundle that has a stored draft from the switcher opens the draft, flagged.
//   1. After Save or a switcher pick the address bar names the bundle that is shown, so a reload reopens it.
//   2. No path removes a stored draft without the person choosing Discard, Revert or Save.
// Found 2026-12-04 by a first-time-user pass: the address stayed on `?bundle=neutral`, so a reload opened the
// preset, and picking the saved bundle then showed its saved colour and deleted the stored draft.
// A library bundle has no address of its own: the `bundle` parameter goes, and a reload opens what was open last.
// Written 2026-12-04. A wrong test is a question for the owner, not an edit.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { openStudio, tid, pane, rgbaIn, lit, expectColor, setHex, pickBundle } from "../helpers/studio";

const SAVED = "#7C3AED";
const EDITED = "#0369A1";

const hex = async (page: Page) => (await tid(page, "foundry-hex-primary").inputValue()).toUpperCase();
const bundleParam = (page: Page) => new URL(page.url()).searchParams.get("bundle");
const draftKeys = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes(":draft:")));
/** The primary colour as the light pane draws it. */
const shown = (page: Page) => rgbaIn(pane(page, "light"), "var(--primary)");

/** Neutral, edited and saved as "Neutral copy" (primary SAVED), then edited again without saving (primary EDITED). */
async function savedCopyWithUnsavedEdit(page: Page) {
  page.on("dialog", (d) => void d.accept()); // the browser's own "leave site?" on a reload with unsaved edits
  await openStudio(page, { bundle: "neutral" });
  await expect(tid(page, "foundry-hex-primary")).toBeVisible();
  await setHex(page, "primary", SAVED);
  await tid(page, "foundry-save").click();
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy");
  await expect(tid(page, "foundry-dirty")).toBeHidden();
  await setHex(page, "primary", EDITED);
  await expect(tid(page, "foundry-dirty")).toBeVisible();
  await expect.poll(() => draftKeys(page)).toHaveLength(1);
}

test("BROWSER PASS: an unsaved edit on a bundle made by Save comes back after a reload, with its value and the UNSAVED flag", async ({ page }) => {
  await savedCopyWithUnsavedEdit(page);
  expect(bundleParam(page), "AC 1: after Save the address no longer names the preset").toBeNull();

  await page.reload();
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy");
  await expect(tid(page, "foundry-dirty")).toBeVisible();
  expect(await hex(page)).toBe(EDITED);
  expectColor(await shown(page), lit(EDITED), "the light pane's primary after the reload");
});

test("BROWSER PASS: a bundle picked from the switcher opens with its stored draft, flagged; the draft is not removed", async ({ page }) => {
  await savedCopyWithUnsavedEdit(page);

  // An address that names another bundle wins on load (U1 AC 9): the preset opens, clean.
  await openStudio(page, { bundle: "neutral" });
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral");
  await expect(tid(page, "foundry-switcher")).not.toContainText("copy");
  await expect(tid(page, "foundry-dirty")).toBeHidden();
  expect(await draftKeys(page), "AC 2: the copy's draft is still stored").toHaveLength(1);

  await pickBundle(page, "Neutral copy");
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy");
  await expect(tid(page, "foundry-dirty")).toBeVisible();
  expect(await hex(page)).toBe(EDITED);
  expectColor(await shown(page), lit(EDITED), "the light pane's primary after the pick");
  expect(await draftKeys(page), "AC 2: picking it did not remove the draft").toHaveLength(1);

  await page.reload();
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy");
  await expect(tid(page, "foundry-dirty")).toBeVisible();
  expect(await hex(page)).toBe(EDITED);
});

test("1. the address names the bundle that is shown: a preset by name, a library bundle by no name; a reload reopens it", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  await openStudio(page, { bundle: "neutral" });
  await expect(tid(page, "foundry-hex-primary")).toBeVisible();

  await pickBundle(page, "RawBlock");
  await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");
  expect(bundleParam(page)).toBe("rawblock");
  await page.reload();
  await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");

  await setHex(page, "primary", SAVED);
  await tid(page, "foundry-save").click();
  await expect(tid(page, "foundry-switcher")).toContainText("RawBlock copy");
  expect(bundleParam(page)).toBeNull();
  await page.reload();
  await expect(tid(page, "foundry-switcher")).toContainText("RawBlock copy");
  expect(await hex(page)).toBe(SAVED);
  await expect(tid(page, "foundry-dirty")).toBeHidden();

  await pickBundle(page, "VoiceBox");
  expect(bundleParam(page)).toBe("voicebox");
});

test("2. Discard is a choice: reopening the same bundle and choosing Discard shows the saved value, and it stays after a reload", async ({ page }) => {
  await savedCopyWithUnsavedEdit(page);

  await pickBundle(page, "Neutral copy"); // the open bundle again, with unsaved edits: the studio asks first
  await expect(tid(page, "foundry-dirty-prompt")).toBeVisible();
  await tid(page, "foundry-prompt-cancel").click();
  expect(await hex(page), "Cancel keeps the edit").toBe(EDITED);
  await expect(tid(page, "foundry-dirty")).toBeVisible();

  await pickBundle(page, "Neutral copy");
  await tid(page, "foundry-prompt-discard").click();
  await expect(tid(page, "foundry-dirty")).toBeHidden();
  expect(await hex(page)).toBe(SAVED);
  await expect.poll(() => draftKeys(page)).toHaveLength(0);

  await page.reload();
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral copy");
  expect(await hex(page)).toBe(SAVED);
  await expect(tid(page, "foundry-dirty")).toBeHidden();
});

test("1. (a file by address) picking another bundle stays picked: the rewritten address does not reopen the file", async ({ page }) => {
  // The first build of this fix failed here: rewriting the address made the studio fetch the address's file again
  // and reopen it over the bundle the person had just picked (W-DoD step 13).
  const dir = mkdtempSync(join(tmpdir(), "foundry-hg9s-"));
  try {
    await openStudio(page, { bundle: "voicebox" });
    await expect(tid(page, "foundry-hex-primary")).toBeVisible();
    const exportJson = tid(page, "foundry-export-json");
    if (!(await exportJson.isVisible())) await tid(page, "foundry-switcher").click();
    const [dl] = await Promise.all([page.waitForEvent("download"), exportJson.click()]);
    const file = join(dir, dl.suggestedFilename());
    await dl.saveAs(file);

    await page.goto(`/?bundle=${file}`);
    await expect(tid(page, "foundry-switcher")).toHaveAccessibleName(/^Bundle: VoiceBox \(File\)/);
    await pickBundle(page, "Neutral");
    await expect(tid(page, "foundry-switcher")).toHaveAccessibleName(/^Bundle: Neutral \(Preset\)/);
    expect(bundleParam(page)).toBe("neutral");
    await page.waitForTimeout(1500); // a second fetch of the file would have landed by now
    await expect(tid(page, "foundry-switcher")).toHaveAccessibleName(/^Bundle: Neutral \(Preset\)/);

    await pickBundle(page, "VoiceBox"); // the list has the preset first, then the opened file of the same name
    expect(bundleParam(page)).toBe("voicebox");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
