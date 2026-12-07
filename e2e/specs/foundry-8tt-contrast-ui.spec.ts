// U6 — contrast panel and flags (foundry-8tt)
// Codifies the acceptance spec § U6 — contrast panel and flags (BROWSER PASS: this file +
// foundry-8tt-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CODE PASS ("passes") names neither a file nor an API, so it has no locked unit file here
// (e2e/helpers/CONTRACT.md § Walks for GUI beads).
import { test, expect, type Page } from "@playwright/test";
import { openStudio, tid, rgbaOf, lit, expectColor, setHex, failingCount } from "../helpers/studio";

/** A contrast row: mode, pair, ratio (2 decimals), threshold (4.5 or 3), PASS/FAIL — in that order. */
const ROW = /\b(light|dark)\b[\s\S]*?\b\d+\.\d{2}\b[\s\S]*?(?<![\d.])(4\.50?|3(?:\.00?)?)(?![\d.])[\s\S]*?\b(pass|fail)\b/i;

const WARNING_FLAG = '[data-testid="foundry-control-warning"] [data-testid="foundry-contrast-flag"]';

async function openPanel(page: Page) {
  const panel = tid(page, "foundry-contrast-panel");
  await expect(tid(page, "foundry-contrast-summary")).toBeVisible();
  if (!(await panel.isVisible())) await tid(page, "foundry-contrast-summary").click();
  await expect(panel).toBeVisible();
  return panel;
}

/**
 * Milliseconds from the last user input to the first frame where no element matching `selector`
 * is rendered (absent, or with no layout box).
 */
async function msUntilGone(page: Page, selector: string, action: () => Promise<void>, timeoutMs = 5_000): Promise<number> {
  await page.evaluate((sel) => {
    const w = window as any;
    const gone = () => Array.from(document.querySelectorAll(sel)).every((el) => el.getClientRects().length === 0);
    w.__fdyG = { start: 0, hit: 0 };
    const mark = () => { if (!w.__fdyG.hit) w.__fdyG.start = performance.now(); };
    for (const ev of ["input", "keydown", "pointerdown", "change"]) window.addEventListener(ev, mark, true);
    const tick = () => { if (gone()) { w.__fdyG.hit = performance.now(); return; } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, selector);
  await action();
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const t = await page.evaluate(() => (window as any).__fdyG as { start: number; hit: number });
    if (t.hit) return t.hit - t.start;
    await page.waitForTimeout(25);
  }
  return Infinity;
}

test.describe("U6 contrast panel and flags (foundry-8tt)", () => {
  test("1. foundry-contrast-summary shows the failing count: RawBlock ≥3, VoiceBox ≥6", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-footer").getByTestId("foundry-contrast-summary")).toBeVisible();
    await expect.poll(() => failingCount(page), { message: "RawBlock failing count" }).toBeGreaterThanOrEqual(3);
    await openStudio(page, { bundle: "voicebox" });
    await expect(tid(page, "foundry-contrast-summary")).toBeVisible();
    await expect.poll(() => failingCount(page), { message: "VoiceBox failing count" }).toBeGreaterThanOrEqual(6);
  });

  test("2. a failing pair shows a saffron flag (rgb(233,161,37), black text) beside its control", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    const flag = page.locator(WARNING_FLAG).first();
    await expect(flag).toBeVisible();
    expectColor(await rgbaOf(flag, "background-color"), lit("rgb(233,161,37)"), "flag fill");
    expectColor(await rgbaOf(flag, "color"), lit("rgb(0,0,0)"), "flag text");
  });

  test("3. the panel lists each pair with mode, ratio to two decimals, threshold and pass/fail", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    const panel = await openPanel(page);
    const rows = panel.getByTestId("foundry-contrast-row");
    await expect(rows.first()).toBeVisible();
    const texts = (await rows.allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
    const bad = texts.filter((t) => !ROW.test(t));
    expect(bad, "rows not in the form mode · pair · ratio · threshold · PASS/FAIL").toEqual([]);
    // The oracle's VoiceBox warning pair (#CA8A04 on #FEFCE8, PRD § Acceptance): 2.84, failing.
    expect(texts.some((t) => /\blight\b/i.test(t) && t.includes("2.84") && /\bfail\b/i.test(t)), "a light row with 2.84 FAIL").toBe(true);
  });

  test("4. fixing VoiceBox warning to #854D0E removes its flag within 200 ms", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    await expect(page.locator(WARNING_FLAG).first()).toBeVisible();
    const ms = await msUntilGone(page, WARNING_FLAG, () => setHex(page, "warning", "#854D0E"));
    expect(ms, `flag cleared after ${ms} ms`).toBeLessThanOrEqual(200);
    for (const f of await page.locator(WARNING_FLAG).all()) await expect(f).toBeHidden();
  });

  test('5. state-derived pairs sit under a "States" group and flag the Behavior section', async ({ page }) => {
    // VoiceBox (interaction = accent): primary hover is #FAFAFA text on the #EF4444 fill, 3.61 — a failing state pair.
    await openStudio(page, { bundle: "voicebox" });
    const panel = await openPanel(page);
    const states = panel.getByTestId("foundry-contrast-group-states");
    await expect(states).toBeVisible();
    await expect(states).toContainText(/states/i);
    const rows = states.getByTestId("foundry-contrast-row");
    await expect(rows.first()).toBeVisible();
    const texts = (await rows.allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
    expect(texts.some((t) => /\bfail\b/i.test(t)), `a failing state row in ${JSON.stringify(texts)}`).toBe(true);
    await expect(tid(page, "foundry-ctl-behavior").getByTestId("foundry-contrast-flag").first()).toBeAttached();
  });
});
