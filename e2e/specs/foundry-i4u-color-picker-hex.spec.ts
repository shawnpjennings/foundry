// foundry-i4u — the Registries gallery's Kibo color picker shows its Hex output whole, and its alpha number and % do not
// overlap (BROWSER PASS).
// Codifies the acceptance criteria of foundry-i4u:
//   BROWSER PASS — id-named spec: in the Registries gallery, for neutral, rawblock and voicebox and both panes, the
//               color picker's Hex output shows its whole value (#RRGGBB, scrollWidth <= clientWidth) and the alpha
//               box's number and % do not overlap
//   1. If the component changes, build-ports.ts --check passes and docs/registries.md's color-picker row says what
//      changed.
// Item 1: the build-ports.ts --check half is tested below (it holds now and must hold after a change). "The row says
// what changed" is not: it names a change that has not been made, so a person reads the row at the close.
//
// 2026-10-10. Per preset: the gallery (`?bundle=<preset>&view=registries`), both panes
// data-sink="complete" (decision 18). In each pane the person finds the "Kibo UI items" group, the figure whose caption
// names `@kibo-ui/color-picker`, and in it the text boxes "Hex" and "Alpha" (the format row's outputs,
// packages/catalog/src/components/kibo-ui/color-picker/index.tsx). The picker is read at its starting colour
// (#3B82F6, kibo-specimens.tsx PICKER_START): a #RRGGBB value like the bead's #301070; the selection field it was dragged
// on has no role or name to find it by, and the width a hex value needs does not depend on the hue picked. Hex: its value
// is #RRGGBB and scrollWidth <= clientWidth (the AC's measure; the text's own width, measured with the box's font, is
// logged beside it). Read at 1440 x 900 (the suite's window) and again at 1680 x 1050 (the bead's), the same page
// resized. Alpha: the number's right edge (the box's left border and padding plus the number's measured width)
// is at or left of the "%" sign's left edge. Read only: nothing is clicked or typed.
//
// EXPECTED RED until foundry-i4u's product fix. Observed on HEAD 8622fab at this batch, the same in both panes:
//   1440 x 900:  the Hex box shows "#3B82F6" whole in all three presets (text 59-63 px in a 189-193 px box); RawBlock's
//                alpha "100" ends 4 px past the "%" sign's left edge (Neutral clears it by 2 px, VoiceBox by 1 px).
//   1680 x 1050: the Hex box cuts "#3B82F6" off in all three presets: scrollWidth 75 > clientWidth 65 (Neutral; the text
//                needs 59 px, the box shows 49), 79 > 61 (RawBlock; 63 in 45), 77 > 63 (VoiceBox; 61 in 47); RawBlock's
//                alpha "100" again ends 4 px past the "%".
// build-ports.ts --check passes.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";
import { repoRoot } from "../helpers/studio";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const ITEM = "@kibo-ui/color-picker";
/**
 * The AC names no window size, so the picker is read at two: the suite's (1440 x 900, playwright.config.ts) and the one
 * the bead's observation was made at (1680 x 1050), where the gallery's grid gives each figure less room.
 */
const VIEWPORTS = [{ width: 1440, height: 900 }, { width: 1680, height: 1050 }] as const;

/** The color picker's figure in a pane's Kibo UI group: the figure whose caption names the item. */
const picker = (page: Page, m: "light" | "dark") =>
  previewPane(page, m).getByRole("group", { name: "Kibo UI items", exact: true }).locator("figure").filter({ has: page.locator("figcaption code", { hasText: ITEM }) });

interface Read { value: string; scrollWidth: number; clientWidth: number; textWidth: number; contentWidth: number }

/** A text box's value, its scroll and client widths, and the value's width in the box's own font. */
const readBox = (box: Locator) =>
  box.evaluate((el): Read => {
    const input = el as HTMLInputElement;
    const cs = getComputedStyle(input);
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = cs.font;
    (ctx as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    return {
      value: input.value,
      scrollWidth: input.scrollWidth,
      clientWidth: input.clientWidth,
      textWidth: Math.round(ctx.measureText(input.value).width * 10) / 10,
      contentWidth: input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    };
  });

/** The alpha number's right edge and the "%" sign's left edge (client px). */
const readAlpha = (alpha: Locator, percent: Locator) =>
  Promise.all([
    alpha.evaluate((el) => {
      const input = el as HTMLInputElement;
      const cs = getComputedStyle(input);
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = cs.font;
      (ctx as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const r = input.getBoundingClientRect();
      return { value: input.value, right: r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft) + ctx.measureText(input.value).width };
    }),
    percent.evaluate((el) => el.getBoundingClientRect().left),
  ]).then(([n, pctLeft]) => ({ value: n.value, numberRight: Math.round(n.right * 10) / 10, pctLeft: Math.round(pctLeft * 10) / 10 }));

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: the gallery's color picker shows its Hex value whole (scrollWidth <= clientWidth) and its alpha number clears the %, both panes, 1440x900 and 1680x1050`, async ({ page }) => {
    test.setTimeout(5 * 60_000);
    await page.goto(`/?bundle=${preset}&view=registries`);
    await waitForSink(page, 4 * 60_000);
    const bad: string[] = [];
    for (const vp of VIEWPORTS) {
      await page.setViewportSize(vp);
      // Let the gallery lay out again at this size (two frames and a beat).
      await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300)))));
      const at = `${vp.width}x${vp.height}`;
      for (const m of ["light", "dark"] as const) {
        const fig = picker(page, m);
        await expect(fig, `${at} ${m}: the ${ITEM} figure`).toHaveCount(1);
        await fig.scrollIntoViewIfNeeded();
        const hex = fig.getByRole("textbox", { name: "Hex", exact: true });
        const alpha = fig.getByRole("textbox", { name: "Alpha", exact: true });
        await expect(hex).toBeVisible();
        await expect(alpha).toBeVisible();
        const h = await readBox(hex);
        const a = await readAlpha(alpha, alpha.locator("xpath=..").getByText("%", { exact: true }));
        console.log(`foundry-i4u: ${preset} ${at} ${m}: Hex "${h.value}" scrollWidth ${h.scrollWidth} clientWidth ${h.clientWidth} (text ${h.textWidth} px in ${h.contentWidth} px); Alpha "${a.value}" number ends ${a.numberRight}, % starts ${a.pctLeft}`);
        if (!/^#[0-9a-f]{6}$/i.test(h.value)) bad.push(`${at} ${m}: Hex value "${h.value}" is not #RRGGBB`);
        if (h.scrollWidth > h.clientWidth) bad.push(`${at} ${m}: Hex "${h.value}" is cut off: scrollWidth ${h.scrollWidth} > clientWidth ${h.clientWidth} (the text needs ${h.textWidth} px, the box shows ${h.contentWidth} px)`);
        if (a.numberRight > a.pctLeft + 0.5) bad.push(`${at} ${m}: Alpha "${a.value}" runs under the %: the number ends at ${a.numberRight}, the % starts at ${a.pctLeft}`);
      }
    }
    expect(bad, `${preset}: the color picker's format row`).toEqual([]);
  });
}

test("1. build-ports.ts --check passes (the color-picker port is current with the catalog's component)", () => {
  const bun = [join(homedir(), ".bun", "bin", "bun"), "bun"].find((b) => b === "bun" || existsSync(b))!;
  const r = spawnSync(bun, [join(repoRoot, "packages", "catalog", "registries", "build-ports.ts"), "--check"], { cwd: repoRoot, encoding: "utf8", timeout: 120_000 });
  expect(r.status, `${r.stdout}\n${r.stderr}`.slice(-3000)).toBe(0);
});
