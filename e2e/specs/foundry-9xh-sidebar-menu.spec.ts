// foundry-9xh — the shadcn sidebar component draws the theme's menu style and accent like the Pages rail (BROWSER PASS).
// Codifies the acceptance criteria of foundry-9xh:
//   CODE PASS — id-named test: the sidebar component's menu items compute the same colours as the Pages rail for each
//               menu style and accent variant
//   BROWSER PASS — W-U8 played: MENU STYLE INVERTED and MENU ACCENT BOLD change the shadcn sidebar specimen and the
//                  Pages rail alike, all three presets
// The bead has both lines, so its gate runs this spec only (the close gate: BROWSER PASS → Playwright); both lines are here.
//
// 2026-10-06. The kitchen sink (`/?bundle=<preset>`, both panes data-sink="complete"); the
// person opens the Sidebar controls and picks a value in "Menu style" (solid / translucent / inverted) and "Menu accent"
// (subtle / bold), as W-U8 says. Read in both panes, never acted on: the shadcn sidebar specimen (the sink's Sidebar
// group, foundry-cmp-sidebar, CONTRACT § Studio) and the Pages dashboard's rail (foundry-page-sidebar). In each, the
// active menu item (aria-current="page", "Overview" in both) and the first item that is not active ("Traffic" in both);
// for each item: its text colour, its own background, and the surface it sits on (the first non-transparent background
// from the item up to its sidebar's root: the item's own fill, else the rail's). Colours compare as sRGB (read back
// through a canvas, alpha kept, ±2 per channel), so oklch() and rgb() compare alike.
//   1. CODE PASS: for each of the six style × accent pairs, three presets, both panes: specimen item = rail item.
//   2. BROWSER PASS (W-U8): from the preset's own values, choosing inverted then bold changes the specimen's items and
//      the rail's items (each differs from how it looked before), and they look alike after.
// Run on HEAD e1da1b6 at this batch: 5/6, then 12/12 (--repeat-each=2). The one failure was before any colour was read:
// RawBlock's sink had no foundry-cmp-sidebar in either pane right after data-sink="complete" (3 parallel workers); not
// seen again in 12 runs and 30 probe loads. Filed as foundry-cp4.
import { test, expect, type Page } from "@playwright/test";
import { choice, openSection } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const STYLES = ["solid", "translucent", "inverted"] as const;
const ACCENTS = ["subtle", "bold"] as const;

type Look = Record<string, number[]>; // "<pane> <which> <item> <prop>" → rgba

/** The specimen's and the rail's active and first inactive menu items, in both panes. */
async function looks(page: Page): Promise<{ specimen: Look; rail: Look; problems: string[] }> {
  return page.evaluate(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const rgba = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return Array.from(ctx.getImageData(0, 0, 1, 1).data); };
    const clear = (c: string) => c === "transparent" || /rgba\(0, 0, 0, 0\)$/.test(c);
    const surface = (el: Element, root: Element) => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const bg = getComputedStyle(e).backgroundColor;
        if (!clear(bg)) return bg;
        if (e === root) break;
      }
      return "transparent";
    };
    const specimen: Record<string, number[]> = {}, rail: Record<string, number[]> = {};
    const problems: string[] = [];
    for (const m of ["light", "dark"]) {
      const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
      const roots: [Record<string, number[]>, Element | null | undefined, string][] = [
        [specimen, pane?.querySelector('[data-testid="foundry-cmp-sidebar"]'), '[data-slot="sidebar-menu-button"]'],
        [rail, pane?.querySelector('[data-testid="foundry-page-sidebar"]'), "a"],
      ];
      for (const [out, root, sel] of roots) {
        if (!root) { problems.push(`${m}: no ${out === specimen ? "foundry-cmp-sidebar" : "foundry-page-sidebar"}`); continue; }
        const items = Array.from(root.querySelectorAll(sel));
        const active = items.find((e) => e.getAttribute("aria-current") === "page");
        const idle = items.find((e) => e.getAttribute("aria-current") !== "page");
        if (!active || !idle) { problems.push(`${m}: ${out === specimen ? "specimen" : "rail"}: no active or no inactive menu item`); continue; }
        for (const [which, el] of [["active", active], ["inactive", idle]] as const) {
          const cs = getComputedStyle(el);
          out[`${m} ${which} color`] = rgba(cs.color);
          out[`${m} ${which} background-color`] = clear(cs.backgroundColor) ? [0, 0, 0, 0] : rgba(cs.backgroundColor);
          const s = surface(el, root);
          out[`${m} ${which} surface`] = s === "transparent" ? [0, 0, 0, 0] : rgba(s);
        }
      }
    }
    return { specimen, rail, problems };
  });
}

const same = (a: number[] | undefined, b: number[] | undefined) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]!) <= 2);
const show = (c: number[] | undefined) => (c ? `rgba(${c.join(",")})` : "missing");
/** Keys where the specimen and the rail differ. */
const differences = (l: { specimen: Look; rail: Look }) =>
  Object.keys(l.rail).filter((k) => !same(l.specimen[k], l.rail[k])).map((k) => `${k}: specimen ${show(l.specimen[k])}, rail ${show(l.rail[k])}`);

async function pick(page: Page, style: string, accent: string) {
  await choice(page, "Menu style", style).click();
  await expect(choice(page, "Menu style", style)).toHaveAttribute("aria-pressed", "true");
  await choice(page, "Menu accent", accent).click();
  await expect(choice(page, "Menu accent", accent)).toHaveAttribute("aria-pressed", "true");
}

async function open(page: Page, preset: string) {
  await page.goto(`/?bundle=${preset}`);
  await waitForSink(page, 3 * 60_000);
  await openSection(page, "Sidebar");
}

for (const preset of PRESETS) {
  test(`CODE PASS: ${preset}: the sidebar component's menu items compute the same colours as the Pages rail, for each menu style and accent, both panes`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await open(page, preset);
    const bad: string[] = [];
    for (const style of STYLES) {
      for (const accent of ACCENTS) {
        await pick(page, style, accent);
        // The rail and the specimen settle on the new values (no transition is read mid-way): two equal reads.
        let l = await looks(page);
        await expect.poll(async () => { const n = await looks(page); const stable = JSON.stringify(n) === JSON.stringify(l); l = n; return stable; }, { timeout: 5_000, intervals: [150] }).toBe(true);
        bad.push(...l.problems.map((p) => `${style}/${accent}: ${p}`), ...differences(l).map((d) => `${style}/${accent}: ${d}`));
      }
    }
    expect(bad, `${preset}: specimen menu items unlike the Pages rail's`).toEqual([]);
  });

  test(`BROWSER PASS (W-U8): ${preset}: menu style inverted and accent bold change the shadcn sidebar specimen and the Pages rail alike, both panes`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await open(page, preset);
    const before = await looks(page);
    expect(before.problems).toEqual([]);
    await pick(page, "inverted", "bold");
    let after = await looks(page);
    await expect.poll(async () => { const n = await looks(page); const stable = JSON.stringify(n) === JSON.stringify(after); after = n; return stable; }, { timeout: 5_000, intervals: [150] }).toBe(true);
    const changed = (which: "specimen" | "rail") => Object.keys(after[which]).some((k) => !same(after[which][k], before[which][k]));
    expect(changed("specimen"), `${preset}: the specimen's menu items changed after inverted + bold`).toBe(true);
    expect(changed("rail"), `${preset}: the rail's menu items changed after inverted + bold`).toBe(true);
    expect(differences(after), `${preset}: after inverted + bold, specimen unlike rail`).toEqual([]);
  });
}
