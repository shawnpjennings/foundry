// foundry-clx — a person can Tab to the preview (BROWSER PASS).
// Codifies the acceptance criteria of foundry-clx:
//   BROWSER PASS — from a fresh page, a person reaches the first preview input in <= 5 Tab presses (skip link +
//   landmark), with a visible focus indicator at every stop; W-DoD step 2 doable as written.
//   1. Controls panel: one tab stop per control row (arrow keys within), or a documented equivalent.
//   2. Locked specs stay green (foundry-qmm, -1i8, -45t, -dmk): those specs' own runs.
// Written 2026-10-02. Everything is found by role and name and driven with real keys
// (e2e/helpers/person.ts). "Visible focus indicator" is read as: when the stop takes focus it is inside the window and
// something a person can see changes on it (outline, box-shadow ring, border, fill or text colour) against how it
// looked before it had focus.
import { test, expect, type Locator, type Page } from "@playwright/test";
import {
  controls, emailInput, field, findField, focused, hasFocus, paneRegion, paneSection, paneVar, pickBundle, previewMain, switcher,
} from "../helpers/person";
import { styleProp } from "../helpers/studio";

test.use({ viewport: { width: 1440, height: 900 } });

const LOOK = ["outline-style", "outline-width", "outline-color", "box-shadow", "border-top-width", "border-top-color", "background-color", "color"];
type Look = { css: string; inView: boolean };
const lookOf = (el: Locator): Promise<Look> => el.evaluate((e, props) => {
  const cs = getComputedStyle(e);
  const r = e.getBoundingClientRect();
  return {
    css: props.map((p) => `${p}=${cs.getPropertyValue(p)}`).join("; "),
    inView: r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight,
  };
}, LOOK);

/** The five stops of the path, as a person names them. */
const stops = (page: Page) => {
  const goTo = previewMain(page).getByRole("navigation", { name: "Preview sections" });
  return [
    { key: "Tab", what: 'the "Skip to preview" link', el: page.getByRole("link", { name: "Skip to preview" }) },
    { key: "Enter", what: 'the Go to bar ("Actions")', el: goTo.getByRole("button", { name: "Actions", exact: true }) },
    { key: "Tab", what: 'Go to "Forms"', el: goTo.getByRole("button", { name: "Forms", exact: true }) },
    { key: "Enter", what: "the light pane's Forms heading", el: paneSection(page, "light", "Forms").getByRole("heading", { name: "Forms", level: 2 }) },
    { key: "Tab", what: "the light pane's Email input", el: emailInput(page, "light") },
  ] as const;
};

/** Walk the path from wherever focus starts; returns the Tab count. Asserts each stop and its visible indicator. */
async function walkPath(page: Page) {
  const path = stops(page);
  const before: Look[] = [];
  for (const s of path) before.push(await lookOf(s.el));
  let tabs = 0;
  for (const [i, s] of path.entries()) {
    await page.keyboard.press(s.key);
    if (s.key === "Tab") tabs++;
    await expect.poll(() => hasFocus(s.el), { message: `${s.key} → ${s.what} (focus: ${JSON.stringify(await focused(page))})`, timeout: 2_000 }).toBe(true);
    await page.waitForTimeout(150); // a transition on the ring settles
    const now = await lookOf(s.el);
    expect(now.inView, `${s.what} is on screen when it has focus`).toBe(true);
    expect(now.css, `${s.what}: a visible focus indicator (focused vs before)`).not.toBe(before[i]!.css);
  }
  return tabs;
}

test.describe("foundry-clx — the keyboard path to the preview", () => {
  test("BROWSER PASS: from a fresh page, the first preview input in ≤ 5 Tab presses, a visible focus indicator at every stop", async ({ page }) => {
    await page.goto("/");
    await expect(paneRegion(page, "light"), "the light pane is a landmark").toBeVisible();
    await expect(paneRegion(page, "dark"), "the dark pane is a landmark").toBeVisible();
    const tabs = await walkPath(page);
    expect(tabs, "Tab presses").toBeLessThanOrEqual(5);
    expect(await focused(page), "the first preview input").toMatchObject({ tag: "input", pane: "light" });
  });

  test("BROWSER PASS: W-DoD step 2 as written — pick RawBlock with the mouse, then Tab to an input: its border grows", async ({ page }) => {
    await page.goto("/");
    await pickBundle(page, "RawBlock");
    await expect(switcher(page)).toContainText("RawBlock");
    const email = emailInput(page, "light");
    const resting = parseFloat(await styleProp(email, "border-top-width"));
    const tabs = await walkPath(page);
    expect(tabs).toBeLessThanOrEqual(5);
    const heavy = parseFloat(await paneVar(page, "light", "--bw-heavy"));
    expect(heavy).toBeGreaterThan(resting);
    await expect.poll(async () => parseFloat(await styleProp(email, "border-top-width")), { message: "the border grows" }).toBe(heavy);
  });

  test('"Skip to controls" is the second stop and lands in the controls panel', async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect.poll(() => hasFocus(page.getByRole("link", { name: "Skip to controls" }))).toBe(true);
    await page.keyboard.press("Enter");
    await expect.poll(() => hasFocus(controls(page)), { message: "focus is in the controls" }).toBe(true);
    await expect.poll(() => hasFocus(findField(page)), { message: "on the Find field, the panel's first stop" }).toBe(true);
  });

  test("AC 1: a control row's own parts are one tab stop; arrow keys move within it (hex ↔ oklch)", async ({ page }) => {
    await page.goto("/");
    // Tab through the first colour rows from the Canvas field: each Tab lands on a different row's hex field (a
    // contrast flag, a button that opens the panel, may be a stop of its own: it is not one of the row's fields).
    const canvas = field(page, "Canvas background");
    await canvas.click();
    const rowsSeen: string[] = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const f = await focused(page);
      if (f.tag === "button" && /fails contrast/.test(f.label)) continue;
      expect(f.tag, `Tab ${i + 1} lands on a row's field (${JSON.stringify(f)})`).toBe("input");
      const name = await page.evaluate(() => {
        const a = document.activeElement as HTMLInputElement;
        return a.getAttribute("aria-label") ?? Array.from(a.labels ?? []).map((l) => l.textContent?.trim()).join(" ");
      });
      expect(rowsSeen, `Tab ${i + 1} reaches a new row, not a second field of the same one (${name})`).not.toContain(name);
      rowsSeen.push(name);
    }
    // Within the row: Down arrow goes to the oklch field, Up comes back to the hex field.
    await canvas.click();
    await page.keyboard.press("ArrowDown");
    const oklch = await focused(page);
    expect(oklch.tag).toBe("input");
    expect(await hasFocus(canvas), "Down arrow leaves the hex field for the row's oklch field").toBe(false);
    await page.keyboard.press("ArrowUp");
    expect(await hasFocus(canvas), "Up arrow comes back to the hex field").toBe(true);
  });
});
