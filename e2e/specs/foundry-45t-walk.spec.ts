// K3 (foundry-45t) — walk W-K3 (the walk script § W-K3, kitchen sink layout).
// Codifies the acceptance spec § K3 (BROWSER PASS: "walk W-K3 green at 1440 and 1024").
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The panes are the preview's light and
// dark surfaces, the backdrop is the "Preview backdrop" buttons (white, black, gray), and the well is what a person
// sees behind the panes: their nearest painted ancestor (e2e/helpers/person.ts). The window is resized like a
// person dragging it; the pointer rests over the well.
//
// T0 reading of "No chrome color touches the preview well's border": the chrome's accents
// (DESIGN.md, Chalk, Do's and Don'ts #2: "Orange and saffron are the only colours") never colour
// the well's border or outline, while the pointer is over the well. Plum, crimson and oxblood are
// dropped: they were Scoville colours and are no longer in the chrome (C2 re-tag). Black and white
// are the chrome's neutrals, but they are backdrop values too (K3 AC 3), so they are not treated as
// accents here.
import { test, expect, type Page } from "@playwright/test";
import { expectColor, lit, rgbaIn, sameColor, type RGBA } from "../helpers/studio";
import { previewMain, previewPane, wellBackground } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const ACCENTS: Record<string, RGBA> = {
  orange: lit("#d0571f"), saffron: lit("#e9a125"),
};

async function arrangement(page: Page) {
  const l = previewPane(page, "light");
  const d = previewPane(page, "dark");
  await expect(l).toBeVisible();
  await expect(d).toBeAttached();
  const a = (await l.boundingBox())!;
  const b = (await d.boundingBox())!;
  const h = a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1;
  const v = a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
  const desc = `light ${Math.round(a.x)},${Math.round(a.y)} ${Math.round(a.width)}×${Math.round(a.height)}; dark ${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}×${Math.round(b.height)}`;
  return { sideBySide: h && !v, stacked: v && !h, desc };
}

const well = async (page: Page) => rgbaIn(previewMain(page), await wellBackground(page));
const backdrop = (page: Page, name: string) => previewMain(page).getByRole("group", { name: "Preview backdrop" }).getByRole("button", { name, exact: true });

/** The well's drawn edges (borders and outline): the nearest painted ancestor of the light pane. */
const wellEdges = (page: Page) => previewPane(page, "light").evaluate((pane) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const ctx = cv.getContext("2d")!;
  const alpha = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return ctx.getImageData(0, 0, 1, 1).data[3]; };
  let el: Element | null = pane.parentElement;
  while (el && alpha(getComputedStyle(el).backgroundColor) === 0) el = el.parentElement;
  if (!el) return [];
  const cs = getComputedStyle(el);
  const out: { what: string; color: string }[] = [];
  for (const d of ["top", "right", "bottom", "left"]) {
    if (parseFloat(cs.getPropertyValue(`border-${d}-width`)) > 0) out.push({ what: `border-${d}`, color: cs.getPropertyValue(`border-${d}-color`) });
  }
  if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) out.push({ what: "outline", color: cs.outlineColor });
  const r = el.getBoundingClientRect();
  return [{ what: "box", color: `${r.x},${r.y},${r.width},${r.height}` }, ...out];
});

test("W-K3 — kitchen sink layout, played as a person", async ({ page }) => {
  await page.goto("/");

  await test.step('"At 1440: light and dark side by side."', async () => {
    const r = await arrangement(page);
    expect(r.sideBySide, `side by side at 1440: ${r.desc}`).toBe(true);
  });

  await test.step('"Resize to 1024: stacked."', async () => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect.poll(async () => (await arrangement(page)).stacked, { message: "stacked at 1024" }).toBe(true);
  });

  await test.step('"Backdrop switch: white, black, gray; default gray."', async () => {
    expectColor(await well(page), lit("#808080"), "default backdrop");
    await expect(backdrop(page, "gray"), "gray is the chosen backdrop").toHaveAttribute("aria-pressed", "true");
    for (const [btn, hex] of [["white", "#ffffff"], ["black", "#000000"], ["gray", "#808080"]] as const) {
      await backdrop(page, btn).click();
      await expect.poll(async () => sameColor(await well(page), lit(hex)), { message: `backdrop ${btn} → ${hex}` }).toBe(true);
      await expect(backdrop(page, btn)).toHaveAttribute("aria-pressed", "true");
    }
  });

  await test.step('"No chrome color touches the preview well\'s border."', async () => {
    for (const w of [1440, 1024]) {
      await page.setViewportSize({ width: w, height: 900 });
      const [box, ...edges] = await wellEdges(page);
      const [x, y, bw, bh] = box.color.split(",").map(Number);
      await page.mouse.move(x + Math.min(bw / 2, 40), y + Math.min(bh / 2, 40)); // the pointer over the well
      for (const { what, color } of edges) {
        const c = await rgbaIn(previewMain(page), color);
        for (const [name, accent] of Object.entries(ACCENTS)) {
          expect(sameColor(c, accent), `at ${w}: well ${what} is chrome ${name} (${color})`).toBe(false);
        }
      }
      // re-read with the pointer over it (a hover style would show now)
      for (const { what, color } of (await wellEdges(page)).slice(1)) {
        const c = await rgbaIn(previewMain(page), color);
        for (const [name, accent] of Object.entries(ACCENTS)) expect(sameColor(c, accent), `at ${w}, hovered: well ${what} is chrome ${name} (${color})`).toBe(false);
      }
    }
  });
});
