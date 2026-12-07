// foundry-d63 — a side panel opens without a jolt (BROWSER PASS).
// Codifies the acceptance criteria of foundry-d63:
//   BROWSER PASS — opening Import (from closed, and from an open Get Code drawer) shows one smooth transition or none:
//   no intermediate layout jump; verified by frame capture at 1440.
//   1. Same check for the contrast panel and Get Code, which share the column.
// Written 2026-10-02. The panel is opened with a real click (Import and Get code in
// the header, the footer's contrast summary). Every animation frame from the click until the layout rests is
// captured in the page: the panel's left edge, the preview's width and whether the page scrolls sideways.
// "One smooth transition or none" is read as: the panel's edge and the preview's width each move one way only
// (no step back), the page never scrolls sideways, and when they move over several frames no single frame carries
// more than 60% of the move (a column that snaps open and then slides is the jolt the bead describes). Opening one
// panel over another already open keeps the column: the preview's width does not change at all.
import { test, expect, type Page } from "@playwright/test";
import { contrastSummary, headerButton, panel } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

type Name = "Import" | "Contrast" | "Get Code";
type Frame = { t: number; left: number | null; width: number | null; previewW: number; sideways: boolean };

async function capture(page: Page, name: Name, act: () => Promise<void>): Promise<Frame[]> {
  await page.evaluate((label) => {
    const frames: Frame[] = [];
    const w = window as unknown as { __fdyD: { frames: Frame[]; stop: boolean } };
    w.__fdyD = { frames, stop: false };
    const t0 = performance.now();
    const tick = () => {
      const el = document.querySelector(`aside[aria-label="${label}"]`);
      const main = document.querySelector('main[aria-label="Preview"]')!;
      const r = el && el.getClientRects().length ? el.getBoundingClientRect() : null;
      frames.push({
        t: performance.now() - t0,
        left: r ? Math.round(r.left * 10) / 10 : null,
        width: r ? Math.round(r.width * 10) / 10 : null,
        previewW: Math.round(main.getBoundingClientRect().width * 10) / 10,
        sideways: document.scrollingElement!.scrollWidth > innerWidth,
      });
      if (!w.__fdyD.stop && performance.now() - t0 < 1500) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    type Frame = { t: number; left: number | null; width: number | null; previewW: number; sideways: boolean };
  }, name);
  await act();
  await page.waitForTimeout(1600);
  return page.evaluate(() => (window as unknown as { __fdyD: { frames: Frame[] } }).__fdyD.frames);
}

/** The faults in a captured opening: steps back, sideways scroll, a snap-then-slide. */
function jolts(frames: Frame[], what: string, opts: { columnStays?: boolean } = {}): string[] {
  const out: string[] = [];
  if (frames.some((f) => f.sideways)) out.push(`${what}: the page scrolls sideways during the opening`);
  const series = (vals: number[], label: string) => {
    const steps = vals.slice(1).map((v, i) => v - vals[i]!).filter((d) => Math.abs(d) > 0.5);
    if (!steps.length) return;
    const dir = Math.sign(steps[0]!);
    if (steps.some((d) => Math.sign(d) !== dir)) out.push(`${what}: ${label} moves back and forth (${vals.join(" → ")})`);
    const total = Math.abs(vals[vals.length - 1]! - vals[0]!);
    const biggest = Math.max(...steps.map(Math.abs));
    if (steps.length > 1 && total > 0 && biggest > 0.6 * total) out.push(`${what}: ${label} jumps ${Math.round(biggest)}px of ${Math.round(total)}px in one frame, then animates the rest (${vals.join(" → ")})`);
  };
  const lefts = frames.map((f) => f.left).filter((v): v is number => v !== null);
  series(lefts, "the panel's left edge");
  const widths = frames.map((f) => f.previewW);
  if (opts.columnStays) {
    const moved = widths.filter((w) => Math.abs(w - widths[0]!) > 1);
    if (moved.length) out.push(`${what}: the preview's width changes although the column was open (${[...new Set(widths)].join(" → ")})`);
  } else {
    series(widths, "the preview's width");
  }
  return out;
}

async function openFromClosed(page: Page, name: Name) {
  if (name === "Import") await headerButton(page, "Import").click();
  else if (name === "Get Code") await headerButton(page, "Get code").click();
  else await contrastSummary(page).click();
}

test.describe("foundry-d63 — the side column opens smoothly", () => {
  for (const name of ["Import", "Contrast", "Get Code"] as const) {
    test(`${name === "Import" ? "BROWSER PASS" : "AC 1"}: ${name} from a closed column: one smooth transition or none`, async ({ page }) => {
      await page.goto("/");
      await page.waitForTimeout(500);
      const frames = await capture(page, name, () => openFromClosed(page, name));
      await expect(panel(page, name)).toBeVisible();
      expect(frames.length, "frames captured").toBeGreaterThan(10);
      expect(jolts(frames, `${name} from closed`)).toEqual([]);
    });
  }

  for (const name of ["Import", "Contrast"] as const) {
    test(`${name === "Import" ? "BROWSER PASS" : "AC 1"}: ${name} over an open Get Code drawer: the column stays, no jump`, async ({ page }) => {
      await page.goto("/");
      await headerButton(page, "Get code").click();
      await expect(panel(page, "Get Code")).toBeVisible();
      await page.waitForTimeout(800);
      const frames = await capture(page, name, () => openFromClosed(page, name));
      await expect(panel(page, name)).toBeVisible();
      expect(jolts(frames, `${name} over Get Code`, { columnStays: true })).toEqual([]);
    });
  }
});
