// U1 — editor shell and Chalk chrome (foundry-qmm): walk W-U1 — the shell
// Codifies the walk script § W-U1 (named by the acceptance spec § U1 BROWSER PASS).
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The header, the panels and the drawer
// are found by their roles and names (e2e/helpers/person.ts); every action is a real click or key press.
//
// Walk text: "Open the studio. Three panes visible: controls left, preview center, no drawer. Header:
// wordmark, switcher, Import, Save, Get Code, chrome light/dark. Click Get Code: the drawer slides in
// from the right; click it again: it closes. Toggle chrome dark: canvas black, panels black with
// soft gray hairlines; preview unchanged. Footer shows a contrast summary. Zero console errors. Press Escape with the drawer open:
// it closes."
import { test, expect, type Locator, type Page } from "@playwright/test";
import { consoleErrors, rgbaIn, lit, expectColor, sameColor, type RGBA } from "../helpers/studio";
import { banner, chromeCanvas, chromeToggle, contrastSummary, controls, footer, headerButton, panel, paneLook, previewMain, previewPane, switcher } from "../helpers/person";

const SOFT_DARK = lit("rgb(58, 58, 58)"); // DESIGN.md: dark soft hairline #3a3a3a (U1 AC 5)
const BLACK = lit("rgb(0, 0, 0)");
const LOOK = ["color", "background-color", "border-top-color", "border-bottom-color", "border-top-width", "border-radius", "box-shadow", "font-family", "font-size", "font-weight"];

/** "Open" = rendered with a non-empty box inside the viewport. Closed = absent, hidden, collapsed or off-screen. */
async function drawerOpen(page: Page): Promise<boolean> {
  const d = panel(page, "Get Code");
  if ((await d.count()) === 0 || !(await d.first().isVisible())) return false;
  const box = await d.first().boundingBox();
  const vp = page.viewportSize()!;
  return !!box && box.width > 1 && box.height > 1 && box.x < vp.width - 1 && box.x + box.width > 1 && box.y < vp.height && box.y + box.height > 0;
}

/** The first non-transparent background at or above an element, as sRGB. */
async function effectiveBg(loc: Locator): Promise<RGBA> {
  await expect(loc).toBeAttached();
  const css = await loc.evaluate((el) => {
    for (let e: Element | null = el; e; e = e.parentElement) {
      const c = getComputedStyle(e).backgroundColor;
      if (c && c !== "transparent" && !/^rgba\([^)]*,\s*0\s*\)$/.test(c)) return c;
    }
    return "rgb(255, 255, 255)";
  });
  return rgbaIn(loc.page().locator("body"), css);
}
async function bgSettles(loc: Locator, want: RGBA, what: string) {
  await expect(loc).toBeVisible();
  let got: RGBA = [0, 0, 0, 0];
  await expect.poll(async () => { got = await effectiveBg(loc); return sameColor(got, want); }, { message: what }).toBe(true).catch(() => {});
  expectColor(got, want, what);
}

/** Computed styles of both preview panes (each themed surface and its first 300 elements). */
const previewSnapshot = async (page: Page) => (await paneLook(page, "light", LOOK, 300)) + "\n=====\n" + (await paneLook(page, "dark", LOOK, 300));

test("W-U1 — the shell", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = consoleErrors(page);

  await test.step("Open the studio.", async () => {
    await page.goto("/");
    await expect(banner(page)).toBeVisible();
    await expect(chromeCanvas(page)).toBeVisible();
  });

  await test.step("Three panes visible: controls left, preview center, no drawer.", async () => {
    await expect(controls(page)).toBeVisible();
    await expect(previewMain(page)).toBeVisible();
    await expect(previewPane(page, "light")).toBeVisible();
    const c = (await controls(page).boundingBox())!;
    const w = (await previewMain(page).boundingBox())!;
    expect(c.x + c.width, "controls sit left of the preview").toBeLessThanOrEqual(w.x + 2);
    expect(w.x < 720 && w.x + w.width > 720, "preview spans the center of the window").toBe(true);
    expect(await drawerOpen(page), "no drawer on load").toBe(false);
  });

  await test.step("Header: wordmark, switcher, Import, Save, Get Code, chrome light/dark.", async () => {
    const header = banner(page);
    await expect(header.getByText("Foundry", { exact: true }), "wordmark").toBeVisible();
    await expect(switcher(page), "switcher").toBeVisible();
    for (const name of ["Import", "Save", "Get code"]) await expect(headerButton(page, name), name).toBeVisible();
    await expect(chromeToggle(page), "chrome light/dark").toBeVisible();
  });

  await test.step("Click Get Code: the drawer slides in from the right; click it again: it closes.", async () => {
    await headerButton(page, "Get code").click();
    await expect.poll(() => drawerOpen(page), { message: "drawer open after Get Code" }).toBe(true);
    const d = (await panel(page, "Get Code").boundingBox())!;
    const w = (await previewMain(page).boundingBox())!;
    expect(d.x + d.width, "drawer reaches the right edge").toBeGreaterThanOrEqual(1440 - 20);
    expect(d.x, "drawer is on the right of the preview's left edge").toBeGreaterThan(w.x);
    await headerButton(page, "Get code").click();
    await expect.poll(() => drawerOpen(page), { message: "drawer closed after second click" }).toBe(false);
  });

  await test.step("Toggle chrome dark: canvas black, panels black with soft gray hairlines; preview unchanged.", async () => {
    const before = await previewSnapshot(page);
    await chromeToggle(page).click();
    await expect(chromeToggle(page)).toHaveAccessibleName(/^Chrome: dark\b/);
    await bgSettles(chromeCanvas(page), BLACK, "dark canvas");
    await bgSettles(controls(page), BLACK, "dark controls panel");
    // "with soft gray hairlines": the controls panel draws at least one border side, and every drawn
    // side is 1px rgb(58, 58, 58) (U1 AC 5).
    const lines = await controls(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      return (["top", "right", "bottom", "left"] as const)
        .filter((s) => !["none", "hidden"].includes(cs.getPropertyValue(`border-${s}-style`)) && parseFloat(cs.getPropertyValue(`border-${s}-width`)) > 0)
        .map((s) => ({ width: parseFloat(cs.getPropertyValue(`border-${s}-width`)), color: cs.getPropertyValue(`border-${s}-color`) }));
    });
    expect(lines.length, "dark controls panel has a drawn line").toBeGreaterThan(0);
    for (const l of lines) {
      expect(Math.round(l.width), "dark controls panel line width").toBe(1);
      expectColor(await rgbaIn(controls(page), l.color), SOFT_DARK, "dark controls panel line colour");
    }
    await page.waitForTimeout(300);
    expect(await previewSnapshot(page), "preview after the chrome toggle").toEqual(before);
  });

  await test.step("Footer shows a contrast summary.", async () => {
    await expect(footer(page)).toBeVisible();
    await expect(contrastSummary(page)).toBeVisible();
    await expect(contrastSummary(page)).toContainText(/\d/);
  });

  await test.step("Zero console errors.", async () => {
    expect(errors, "console errors").toEqual([]);
  });

  await test.step("Press Escape with the drawer open: it closes.", async () => {
    await headerButton(page, "Get code").click();
    await expect.poll(() => drawerOpen(page), { message: "drawer open" }).toBe(true);
    await page.keyboard.press("Escape");
    await expect.poll(() => drawerOpen(page), { message: "drawer closed on Escape" }).toBe(false);
  });
});
