// foundry-4ot — a typed value applies as it is typed (BROWSER PASS).
// Codifies the acceptance criteria of foundry-4ot:
//   BROWSER PASS — spec for this bead types with real key presses (pressSequentially, no fill, no Enter) and sees the
//   preview change within 100 ms of the last key.
//   1. Typing a complete valid hex applies it at once; a partial value (#12) applies nothing and shows the invalid
//      mark, as U2 AC 10 already says.
//   2. The oklch field, the swatch and the dirty flag follow in the same frame.
//   3. Same behaviour for every text field in the controls (radius, borders, spacing, opacity, tracking).
//   4. Played by hand: W-DoD step 4 as written.
// The fix's rule for values that may still grow: a
// short hex (#123) and a family Google Fonts lists apply when the typing pauses (450 ms); a partial value shows
// INVALID after the same pause; a family Google Fonts does not list applies only on Enter. Codified below.
// Written 2026-10-02. Fields are found by the label and key beside them.
// 2026-10-04, decision 18 (foundry-6as): the sink mounts most specimens after its
// first paint; AC 3 (both tests: at 8ee87da they passed only because their own typing held the sink back) now waits for both panes to read data-sink="complete" (e2e/helpers/sink.ts) before it types.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { lit, rgbaIn, sameColor } from "../helpers/studio";
import { banner, controlRow, field, openSection, paneVar, previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

test.use({ viewport: { width: 1440, height: 900 } });

/** Click into the field, select what is there and type `text` key by key: no fill, no Enter. */
async function keys(f: Locator, text: string) {
  await f.click();
  await f.press("ControlOrMeta+a");
  await f.pressSequentially(text);
}

/** Milliseconds from the last key press to the first frame where the light pane's `name` reads `want` (0 if it already did). */
async function msFromLastKey(page: Page, name: string, want: string, act: () => Promise<void>, timeoutMs = 3_000): Promise<number> {
  await previewPane(page, "light").evaluate((el, [n, w]) => {
    const g = window as unknown as { __fdyK: { last: number; hit: number; off: () => void } };
    g.__fdyK?.off?.();
    const state = { last: 0, hit: 0, off: () => {} };
    const mark = () => { state.last = performance.now(); };
    for (const ev of ["keydown", "input"]) window.addEventListener(ev, mark, true);
    state.off = () => { for (const ev of ["keydown", "input"]) window.removeEventListener(ev, mark, true); };
    g.__fdyK = state;
    const tick = () => {
      if (state.last && getComputedStyle(el).getPropertyValue(n!).trim() === w) { state.hit = performance.now(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [name, want] as const);
  await act();
  const t0 = Date.now();
  for (;;) {
    const s = await page.evaluate(() => { const g = (window as any).__fdyK; return { last: g.last as number, hit: g.hit as number }; });
    if (s.hit) { await page.evaluate(() => (window as any).__fdyK.off()); return Math.max(0, s.hit - s.last); }
    if (Date.now() - t0 > timeoutMs) return Infinity;
    await page.waitForTimeout(25);
  }
}

test.describe("foundry-4ot — values apply as they are typed", () => {
  // One after another in one worker: these are latency measurements, and tests in parallel share the CPU.
  test.describe.configure({ mode: "default" });
  test("BROWSER PASS: #123456 typed into Canvas, key by key, no Enter: the light canvas changes within 100 ms of the last key", async ({ page }) => {
    await page.goto("/");
    const ms = await msFromLastKey(page, "--background", "#123456", () => keys(field(page, "Canvas background"), "#123456"));
    expect(ms, `light canvas ${ms} ms after the last key`).toBeLessThanOrEqual(100);
    expect(sameColor(await rgbaIn(previewPane(page, "light"), "var(--background)"), lit("#123456"))).toBe(true);
  });

  test("AC 2: the oklch field, the swatch and the dirty flag follow in the same frame as the preview", async ({ page }) => {
    await page.goto("/");
    const hex = field(page, "Canvas background");
    const row = controlRow(hex);
    const handles = [
      await previewPane(page, "light").elementHandle(),
      await row.getByRole("textbox", { name: "oklch" }).elementHandle(),
      await row.getByRole("textbox", { name: "Canvas: pick a colour" }).elementHandle(),
      await banner(page).elementHandle(),
    ];
    await page.evaluate((els) => {
      const [pane, ok, swatch, header] = els as [HTMLElement, HTMLInputElement, HTMLInputElement, HTMLElement];
      const read = () => [getComputedStyle(pane).getPropertyValue("--background").trim(), ok.value, swatch.value, /\bUnsaved\b/i.test(header.innerText) ? "dirty" : "clean"];
      const start = read();
      const g = window as unknown as { __fdyF: { frames: (number | null)[]; n: number; last: number } };
      g.__fdyF = { frames: [null, null, null, null], n: 0, last: 0 };
      window.addEventListener("keydown", () => { g.__fdyF.last = g.__fdyF.n; }, true);
      const tick = () => {
        g.__fdyF.n++;
        const now = read();
        now.forEach((v, i) => { if (g.__fdyF.frames[i] === null && v !== start[i]) g.__fdyF.frames[i] = g.__fdyF.n; });
        if (g.__fdyF.frames.every((f) => f !== null) || g.__fdyF.n > 600) return;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, handles);
    await keys(hex, "#123456");
    await expect.poll(() => page.evaluate(() => (window as any).__fdyF.frames.every((f: number | null) => f !== null)), { message: "all four changed" }).toBe(true);
    const f = await page.evaluate(() => (window as any).__fdyF as { frames: number[]; last: number });
    expect(new Set(f.frames).size, `frames: preview ${f.frames[0]}, oklch ${f.frames[1]}, swatch ${f.frames[2]}, dirty flag ${f.frames[3]}`).toBe(1);
  });

  test("AC 1: a partial #12 applies nothing and is marked invalid after the pause; finishing it applies at once", async ({ page }) => {
    await page.goto("/");
    const hex = field(page, "Panel card");
    const before = await paneVar(page, "light", "--card");
    await keys(hex, "#12");
    await page.waitForTimeout(700); // past the 450 ms pause
    expect(await paneVar(page, "light", "--card"), "nothing applied").toBe(before);
    await expect(hex).toHaveAttribute("aria-invalid", "true");
    await expect(controlRow(hex).getByText(/^Invalid$/i)).toBeVisible();
    await hex.press("End");
    const ms = await msFromLastKey(page, "--card", "#123456", () => hex.pressSequentially("3456"));
    expect(ms, `#123456 ${ms} ms after the last key`).toBeLessThanOrEqual(100);
    await expect(controlRow(hex).getByText(/^Invalid$/i)).toBeHidden();
  });

  test("the rule for values that may still grow: #123 applies on the pause, not before", async ({ page }) => {
    await page.goto("/");
    const hex = field(page, "Panel card");
    const before = await paneVar(page, "light", "--card");
    await keys(hex, "#123");
    await page.waitForTimeout(150);
    expect(await paneVar(page, "light", "--card"), "not yet: #123 may become #123456").toBe(before);
    await expect.poll(() => paneVar(page, "light", "--card"), { message: "applies when the typing pauses", timeout: 2_000 }).toBe("#112233");
  });

  // AC 3: every text field in the controls. Bare numbers are px for lengths (CONTRACT.md: "12", not "12px").
  const SCALARS: [section: string, name: string, typed: string, cssVar: string, want: string][] = [
    ["Shape", "Radius radius", "12", "--radius", "12px"],
    ["Shape", "Border thin bw-thin", "2", "--bw-thin", "2px"],
    ["Shape", "Border default bw-default", "4", "--bw-default", "4px"],
    ["Shape", "Border heavy bw-heavy", "6", "--bw-heavy", "6px"],
    ["Space", "Spacing base spacing-base", "10", "--spacing-base", "10px"],
    ["Space", "Density density", "1.5", "--density", "1.5"],
    ["Behavior", "Disabled opacity disabled-opacity", "0.4", "--disabled-opacity", "0.4"],
    ["Type", "Label tracking tracking-label", "2", "--tracking-label", "2px"],
    ["Type", "Button tracking tracking-button", "3", "--tracking-button", "3px"],
    ["Type", "Base size font-size-base", "18", "--font-size-base", "18px"],
    ["Type", "Scale ratio type-ratio", "1.5", "--type-ratio", "1.5"],
    ["Sidebar", "Rail width sidebar-width", "300", "--sidebar-width", "300px"],
    ["Header", "Header height header-height", "80", "--header-height", "80px"],
  ];
  test("AC 3: every scalar text field applies as typed, within 100 ms of the last key", async ({ page }) => {
    await page.goto("/");
    await waitForSink(page);
    const slow: string[] = [];
    for (const [section, name, typed, cssVar, want] of SCALARS) {
      await openSection(page, section);
      const ms = await msFromLastKey(page, cssVar, want, () => keys(field(page, name), typed));
      if (!(ms <= 100)) slow.push(`${name}: "${typed}" → ${cssVar} ${want} after ${ms} ms`);
    }
    expect(slow, "fields that did not apply within 100 ms of the last key").toEqual([]);
  });

  test("AC 3: a colour field in every colour section applies as typed (Color, Sidebar, Header)", async ({ page }) => {
    await page.goto("/");
    await waitForSink(page);
    for (const [section, name, cssVar] of [["Color", "Accent primary", "--primary"], ["Sidebar", "Rail sidebar", "--sidebar"], ["Header", "Header header", "--header"]] as const) {
      await openSection(page, section);
      const ms = await msFromLastKey(page, cssVar, "#2468AC", () => keys(field(page, name), "#2468ac"));
      expect(ms, `${name}: ${ms} ms after the last key`).toBeLessThanOrEqual(100);
    }
  });

  test("fonts: a family Google Fonts lists applies on the pause; one it does not list waits for Enter", async ({ page }) => {
    await page.goto("/");
    await openSection(page, "Type");
    const heading = field(page, "Heading font font-heading");
    await keys(heading, "Archivo Black");
    await expect.poll(async () => (await paneVar(page, "light", "--font-heading")).toLowerCase(), { message: "a listed family applies without Enter", timeout: 3_000 }).toContain("archivo black");
    const before = await paneVar(page, "light", "--font-heading");
    await keys(heading, "Zzyzx Unlisted");
    await page.waitForTimeout(900);
    expect(await paneVar(page, "light", "--font-heading"), "an unlisted family does not apply on the pause").toBe(before);
    await heading.press("Enter");
    // Enter applies it: the heading stack changes (a family no one serves then fails to load, the studio says so and
    // the preview falls back, foundry-1i8 U2 AC 6).
    await expect.poll(() => paneVar(page, "light", "--font-heading"), { message: "Enter applies it" }).not.toBe(before);
    await expect(controlRow(heading).getByText(/Zzyzx Unlisted/).first()).toBeVisible();
  });
});
