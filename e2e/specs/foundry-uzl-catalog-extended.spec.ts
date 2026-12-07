// K2 (foundry-uzl) — catalog extended components.
// Codifies the acceptance spec § K2 (BROWSER PASS, AC 1–4).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// Not here: CODE PASS (discipline) is the discipline spec's. The walk is foundry-uzl-walk.
//
// T0 readings (names the contract leaves open):
// - Family ids are K2's scope list in kebab case: tabs, list, table, dialog, dropdown-menu, chart,
//   avatar, progress, blockquote → foundry-cmp-<name>.
// - Overlays follow the tooltip pattern of CONTRACT.md: foundry-cmp-dialog and
//   foundry-cmp-dropdown-menu are the triggers; the open overlays are foundry-cmp-dialog-popup and
//   foundry-cmp-dropdown-menu-popup, portalled inside their own pane.
// - AC 2: each of var(--chart-1..5) is the computed fill of some SVG shape in foundry-cmp-chart.
// - AC 4 "circular": border-radius ≥ half the avatar's shorter side (or ≥ 50%); "square": 0 on
//   all corners. "5px black" is rgb(0,0,0).
import { test, expect, type Locator, type Page } from "@playwright/test";
import { cmp, expectColor, lit, openStudio, pane, px, rgbaIn, rgbaOf, sameColor, styleProp, type ModeName, type Preset, type RGBA } from "../helpers/studio";

const MODES: ModeName[] = ["light", "dark"];
const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];
const EXTENDED = ["tabs", "list", "table", "dialog", "dropdown-menu", "chart", "avatar", "progress", "blockquote"];

async function chartFills(chart: Locator): Promise<RGBA[]> {
  await expect(chart).toBeVisible();
  return chart.evaluate((root) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const seen = new Map<string, [number, number, number, number]>();
    for (const el of Array.from(root.querySelectorAll("rect, path, circle, ellipse, polygon"))) {
      const f = getComputedStyle(el).fill;
      if (!f || f === "none" || f.startsWith("url(")) continue;
      const r = (el as SVGGraphicsElement).getBoundingClientRect();
      if (r.width * r.height <= 0) continue;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = f;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      seen.set(f, [d[0], d[1], d[2], d[3]]);
    }
    return [...seen.values()];
  });
}

/** Radii of the four corners (px, or % of the shorter side) and the element's size. */
async function corners(loc: Locator) {
  return loc.evaluate((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const side = Math.min(r.width, r.height);
    return ["top-left", "top-right", "bottom-right", "bottom-left"].map((c) => {
      const v = cs.getPropertyValue(`border-${c}-radius`).trim().split(/\s+/)[0];
      return v.endsWith("%") ? (parseFloat(v) / 100) * side : parseFloat(v) || 0;
    }).concat([side]);
  });
}

async function openOverlay(page: Page, mode: ModeName, name: string): Promise<Locator> {
  const trigger = cmp(page, mode, name);
  await expect(trigger, `${mode} foundry-cmp-${name}`).toBeAttached();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const popup = pane(page, mode).getByTestId(`foundry-cmp-${name}-popup`).first();
  await expect(popup, `${mode} ${name} opens inside its own pane`).toBeVisible();
  return popup;
}

test.describe("K2 acceptance", () => {
  test("1. each extended family has foundry-cmp-<name> visible in both previews", async ({ page }) => {
    await openStudio(page, { bundle: "neutral" });
    for (const mode of MODES) {
      for (const name of EXTENDED) {
        const c = cmp(page, mode, name);
        await expect(c, `${mode} foundry-cmp-${name}`).toBeAttached();
        await c.scrollIntoViewIfNeeded();
        await expect(c, `${mode} foundry-cmp-${name}`).toBeVisible();
      }
    }
  });

  test("2. the chart's five series fills resolve to chart-1..5", async ({ page }) => {
    for (const bundle of PRESETS) {
      await openStudio(page, { bundle });
      for (const mode of MODES) {
        const chart = cmp(page, mode, "chart");
        await expect(chart, `${bundle} ${mode} foundry-cmp-chart`).toBeAttached();
        await chart.scrollIntoViewIfNeeded();
        const fills = await chartFills(chart);
        for (let i = 1; i <= 5; i++) {
          const want = await rgbaIn(pane(page, mode), `var(--chart-${i})`);
          expect(fills.some((f) => sameColor(f, want)), `${bundle} ${mode}: a series is filled with --chart-${i} rgba(${want.join(",")}); fills ${JSON.stringify(fills)}`).toBe(true);
        }
      }
    }
  });

  test("3. an open dialog and an open dropdown render inside their mode's scope (background = that mode's popover)", async ({ page }) => {
    await openStudio(page, { bundle: "neutral" });
    for (const mode of MODES) {
      for (const name of ["dialog", "dropdown-menu"]) {
        const popup = await openOverlay(page, mode, name);
        const want = await rgbaIn(pane(page, mode), "var(--popover)");
        expectColor(await rgbaOf(popup, "background-color"), want, `${mode} open ${name} background vs its pane's --popover`);
        await page.keyboard.press("Escape");
        await expect(popup, `${mode} ${name} closes on Escape`).toBeHidden();
      }
    }
  });

  test("4. Avatar circular in VoiceBox, square in RawBlock; Blockquote left border 4px rgb(239,68,68) in VoiceBox, 5px black in RawBlock", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    for (const mode of MODES) {
      const av = cmp(page, mode, "avatar");
      await expect(av, `${mode} VoiceBox avatar`).toBeVisible();
      const c = await corners(av);
      const side = c[4];
      expect(c.slice(0, 4).every((r) => r >= side / 2 - 0.5), `${mode} VoiceBox avatar is circular (radii ${c.slice(0, 4).join("/")} for side ${side})`).toBe(true);
      const q = cmp(page, mode, "blockquote");
      await expect(q).toBeVisible();
      expect(px(await styleProp(q, "border-left-width")), `${mode} VoiceBox blockquote border-left-width`).toBe(4);
      expectColor(await rgbaOf(q, "border-left-color"), lit("rgb(239,68,68)"), `${mode} VoiceBox blockquote border-left-color`);
    }
    await openStudio(page, { bundle: "rawblock" });
    for (const mode of MODES) {
      const av = cmp(page, mode, "avatar");
      await expect(av, `${mode} RawBlock avatar`).toBeVisible();
      const c = await corners(av);
      expect(c.slice(0, 4), `${mode} RawBlock avatar is square`).toEqual([0, 0, 0, 0]);
      const q = cmp(page, mode, "blockquote");
      await expect(q).toBeVisible();
      expect(px(await styleProp(q, "border-left-width")), `${mode} RawBlock blockquote border-left-width`).toBe(5);
      expectColor(await rgbaOf(q, "border-left-color"), lit("rgb(0,0,0)"), `${mode} RawBlock blockquote border-left-color`);
    }
  });
});
