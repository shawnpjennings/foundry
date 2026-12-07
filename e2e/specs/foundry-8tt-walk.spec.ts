// W-U6 — contrast (walk for U6, foundry-8tt)
// Codifies the acceptance spec § U6 — contrast panel and flags (BROWSER PASS: walk W-U6), walk
// text from the walk script § W-U6, one step per clause.
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. RawBlock is picked in the switcher, the
// panel opens from the footer's summary, the flag is the button beside Warning that says "Warning fails contrast",
// each pair is a row (list item) of the panel, and the fix is typed into Warning's hex field (e2e/helpers/person.ts).
//
// The walk says "footer says 3 failing" for RawBlock, so the walk asserts exactly 3 (U6 AC 1 says ≥3).
// "Within a blink" is read as U6 AC 4's 200 ms.
import { test, expect } from "@playwright/test";
import { rgbaOf, lit, expectColor } from "../helpers/studio";
import { contrastFlag, contrastSummary, field, footerFailing, msUntilGone, panel, pickBundle, switcher, typeInto } from "../helpers/person";

const ROW = /\b(light|dark)\b[\s\S]*?\b\d+\.\d{2}\b[\s\S]*?(?<![\d.])(4\.50?|3(?:\.00?)?)(?![\d.])[\s\S]*?\b(pass|fail)\b/i;

test("W-U6 contrast", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await test.step('"Load RawBlock: footer says 3 failing"', async () => {
    await pickBundle(page, "RawBlock");
    await expect(switcher(page)).toContainText("RawBlock");
    await expect(contrastSummary(page)).toBeVisible();
    await expect.poll(() => footerFailing(page), { message: "RawBlock failing count" }).toBe(3);
  });

  await test.step('"a saffron flag sits beside Warning."', async () => {
    const flag = contrastFlag(page, "Warning");
    await expect(flag).toBeVisible();
    expectColor(await rgbaOf(flag, "background-color"), lit("rgb(233,161,37)"), "flag fill");
    expectColor(await rgbaOf(flag, "color"), lit("rgb(0,0,0)"), "flag text");
  });

  await test.step('"Open the panel: each pair has mode, ratio to two decimals, threshold, pass/fail."', async () => {
    await contrastSummary(page).click();
    const contrast = panel(page, "Contrast");
    await expect(contrast).toBeVisible();
    const rows = contrast.getByRole("listitem");
    await expect(rows.first()).toBeVisible();
    const texts = (await rows.allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
    expect(texts.length, "pairs listed").toBeGreaterThan(0);
    expect(texts.filter((t) => !ROW.test(t)), "rows not in the form mode · pair · ratio · threshold · PASS/FAIL").toEqual([]);
    // RawBlock warning #FFA500 on #FFFFFF, 1.97 (PRD § Acceptance oracle).
    expect(texts.some((t) => t.includes("1.97") && /\bfail\b/i.test(t)), "the warning pair 1.97 FAIL").toBe(true);
  });

  await test.step('"Fix a pair: its flag clears within a blink."', async () => {
    const ms = await msUntilGone(contrastFlag(page, "Warning"), () => typeInto(field(page, "Warning warning"), "#854D0E"));
    expect(ms, `flag cleared after ${ms} ms`).toBeLessThanOrEqual(200);
    await expect(contrastFlag(page, "Warning")).toHaveCount(0);
  });
});
