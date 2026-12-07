// K3 (foundry-45t) — kitchen-sink preview.
// Codifies the acceptance spec § K3 (BROWSER PASS, AC 1–8), run at 1440 and at 1024 wide.
// Locked test: a wrong test is a question for the owner, not an edit.
//
// Not here: CODE PASS ("bun test for preview helpers") names no file or API, so it gets no locked
// unit file (CONTRACT.md); the builder writes it next to the code. The walk is foundry-45t-walk.
//
// T0 readings:
// - AC 2 "changing a light token": the spec sets token custom properties on the light pane element
//   (the theme scope) instead of going through U2's controls, so K3 does not wait on U2. The light
//   pane must follow (sanity), and nothing computed inside the dark pane may change.
// - AC 4: chip-filter and list-item rows have the five button states plus `selected`.
// - AC 7 "absent once designed": designing dark is U2's path (AC 9: select Dark on an unset bundle,
//   confirm, `unset` clears), so this AC drives foundry-mode-dark + foundry-confirm-ok. A preset
//   whose dark is designed (Neutral) shows no banner.
// 2026-10-04, decision 18 (foundry-6as): the sink mounts most specimens after its
// first paint; AC 2 now waits for both panes to read data-sink="complete" (e2e/helpers/sink.ts) before it snapshots the dark pane.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { cmp, expectColor, lit, openStudio, pane, rgbaIn, rgbaOf, sameColor, stateCell, tid, type RGBA } from "../helpers/studio";
import { waitForSink } from "../helpers/sink";

const BUTTON_VARIANTS = ["primary", "secondary", "ghost", "destructive"];
const FIVE = ["default", "hover", "active", "focus", "disabled"];
const SECTIONS = ["actions", "forms", "status", "surfaces", "navigation", "overlays", "data", "type", "registries", "pages"];
// The chrome's only colours (DESIGN.md, Chalk): burnt orange and saffron, flags only (K3 AC 5).
const CHROME_ACCENTS: Record<string, RGBA> = {
  orange: lit("#d0571f"), saffron: lit("#e9a125"),
};
const SNAP_PROPS = [
  "color", "background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
  "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-top-left-radius",
  "border-bottom-right-radius", "box-shadow", "outline-color", "outline-width", "font-family", "font-size",
  "letter-spacing", "opacity", "fill", "stroke", "padding-top", "padding-left",
];

async function snapshot(scope: Locator): Promise<string[]> {
  await expect(scope).toBeAttached();
  return scope.evaluate((root, props) => {
    const out: string[] = [];
    const els = [root, ...Array.from(root.querySelectorAll("*"))];
    els.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const id = el.getAttribute("data-testid") ?? `${el.tagName.toLowerCase()}#${i}`;
      out.push(`${id} ${props.map((p) => `${p}=${cs.getPropertyValue(p)}`).join(" ")}`);
    });
    return out;
  }, SNAP_PROPS);
}

/** Bring an element into view the way scrolling does, failing fast (5 s) when it does not exist. */
async function reveal(loc: Locator, what?: string) {
  await expect(loc, what).toBeAttached();
  await loc.scrollIntoViewIfNeeded();
}

async function wellBg(page: Page) {
  return rgbaOf(tid(page, "foundry-preview-well"), "background-color");
}

for (const width of [1440, 1024]) {
  test.describe(`K3 acceptance at ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });

    test(`1. light and dark previews ${width === 1440 ? "side by side" : "stacked"} at ${width}`, async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      const l = pane(page, "light");
      const d = pane(page, "dark");
      await expect(l).toBeVisible();
      await expect(d).toBeAttached();
      const a = (await l.boundingBox())!;
      const b = (await d.boundingBox())!;
      const hDisjoint = a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1;
      const vDisjoint = a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
      const box = (r: typeof a) => `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}×${Math.round(r.height)}`;
      if (width === 1440) {
        expect(hDisjoint && !vDisjoint, `side by side: light ${box(a)} dark ${box(b)}`).toBe(true);
      } else {
        expect(vDisjoint && !hDisjoint, `stacked: light ${box(a)} dark ${box(b)}`).toBe(true);
      }
    });

    test("2. changing a light token changes no computed style inside foundry-preview-dark", async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      await waitForSink(page);
      const light = pane(page, "light");
      const dark = pane(page, "dark");
      const lb = cmp(page, "light", "button-primary");
      await expect(lb).toBeVisible();
      await expect(dark).toBeVisible();
      // Two baseline reads: anything animating on its own (spinners, progress) is left out.
      const before = await snapshot(dark);
      await page.waitForTimeout(500);
      const again = await snapshot(dark);
      const idle = new Set(before.map((line, i) => (line === again[i] ? i : -1)).filter((i) => i >= 0));
      const lightBefore = await rgbaOf(lb, "background-color");
      await light.evaluate((el) => {
        const s = (el as HTMLElement).style;
        s.setProperty("--primary", "#12ab34");
        s.setProperty("--background", "#fedcba");
        s.setProperty("--foreground", "#3a0b5c");
        s.setProperty("--radius", "17px");
        s.setProperty("--bw-default", "7px");
      });
      await expect.poll(async () => sameColor(await rgbaOf(lb, "background-color"), lightBefore), { message: "the light pane follows its own token" }).toBe(false);
      await page.waitForTimeout(500);
      const after = await snapshot(dark);
      expect(after.length, "dark pane element count").toBe(before.length);
      const changed = after.filter((line, i) => idle.has(i) && line !== before[i]);
      expect(changed.slice(0, 5), `${changed.length} dark-pane elements changed`).toEqual([]);
    });

    test("3. backdrop switch sets the well to #ffffff / #000000 / #808080; default gray", async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      await expect(tid(page, "foundry-preview-well")).toBeVisible();
      expectColor(await wellBg(page), lit("#808080"), "default backdrop");
      for (const [btn, hex] of [["white", "#ffffff"], ["black", "#000000"], ["gray", "#808080"]] as const) {
        await tid(page, `foundry-backdrop-${btn}`).click();
        await expect.poll(async () => sameColor(await wellBg(page), lit(hex)), { message: `backdrop ${btn}` }).toBe(true);
      }
    });

    test("4. each button variant has a states row default · hover · active · focus · disabled, plus selected for chips and list items", async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      await expect(pane(page, "light")).toBeAttached();
      const rows: [string, string[]][] = [
        ...BUTTON_VARIANTS.map((v) => [v, FIVE] as [string, string[]]),
        ["chip-filter", [...FIVE, "selected"]],
        ["list-item", [...FIVE, "selected"]],
      ];
      for (const mode of ["light", "dark"] as const) {
        for (const [variant, states] of rows) {
          for (const state of states) {
            const cell = stateCell(page, mode, variant, state);
            await reveal(cell, `${mode} foundry-state-${variant}-${state}`);
            await expect(cell, `${mode} foundry-state-${variant}-${state}`).toBeVisible();
          }
        }
      }
    });

    test("5. no orange or saffron on the well's border or outline", async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      const well = tid(page, "foundry-preview-well");
      await expect(well).toBeVisible();
      const s = await well.evaluate((el) => {
        const cs = getComputedStyle(el);
        const out: { what: string; color: string }[] = [];
        for (const d of ["top", "right", "bottom", "left"]) {
          if (parseFloat(cs.getPropertyValue(`border-${d}-width`)) > 0) out.push({ what: `border-${d}`, color: cs.getPropertyValue(`border-${d}-color`) });
        }
        if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) out.push({ what: "outline", color: cs.outlineColor });
        return out;
      });
      for (const { what, color } of s) {
        const c = await rgbaIn(well, color);
        for (const [name, accent] of Object.entries(CHROME_ACCENTS)) {
          expect(sameColor(c, accent), `well ${what} is ${name} (${color})`).toBe(false);
        }
      }
    });

    test("6. sections Actions … Pages, with Surfaces showing Canvas, Panel, Surface Lift and the Rail ladder", async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      for (const mode of ["light", "dark"] as const) {
        await expect(pane(page, mode)).toBeAttached();
        for (const s of SECTIONS) {
          const sec = pane(page, mode).getByTestId(`foundry-section-${s}`).first();
          await reveal(sec, `${mode} foundry-section-${s}`);
          await expect(sec, `${mode} foundry-section-${s}`).toBeVisible();
        }
        const surfaces = pane(page, mode).getByTestId("foundry-section-surfaces").first();
        for (const label of [/Canvas/i, /Panel/i, /Surface Lift/i, /Rail/i]) {
          await expect(surfaces, `${mode} Surfaces shows ${label}`).toContainText(label);
        }
        await expect(pane(page, mode).getByTestId("foundry-section-type").first().getByTestId("foundry-specimen-h1")).toBeAttached();
      }
    });

    test("7. an unset dark mode shows foundry-unset-banner in the dark preview; gone once designed", async ({ page }) => {
      const text = "undesigned copy of light — edit to design it";
      for (const bundle of ["rawblock", "voicebox"]) {
        await openStudio(page, { bundle });
        const banner = pane(page, "dark").getByTestId("foundry-unset-banner");
        await expect(banner, `${bundle} dark is unset`).toBeVisible();
        await expect(banner).toContainText(text);
        await expect(pane(page, "light").getByTestId("foundry-unset-banner")).toHaveCount(0);
      }
      await openStudio(page, { bundle: "neutral" });
      await expect(pane(page, "dark")).toBeVisible();
      await expect(page.getByTestId("foundry-unset-banner"), "Neutral's dark is designed").toHaveCount(0);

      // Design RawBlock's dark (U2 AC 9: select Dark on an unset bundle, confirm, `unset` clears).
      await openStudio(page, { bundle: "rawblock" });
      await expect(pane(page, "dark").getByTestId("foundry-unset-banner")).toBeVisible();
      await tid(page, "foundry-mode-dark").click();
      await tid(page, "foundry-confirm-ok").click();
      await expect(page.getByTestId("foundry-unset-banner"), "banner absent once dark is designed").toHaveCount(0);
    });

    test("8. the backdrop choice persists across reload", async ({ page }) => {
      await openStudio(page, { bundle: "neutral" });
      await expect(tid(page, "foundry-preview-well")).toBeVisible();
      await expect(tid(page, "foundry-backdrop-black")).toBeVisible();
      await tid(page, "foundry-backdrop-black").click();
      await expect.poll(async () => sameColor(await wellBg(page), lit("#000000"))).toBe(true);
      await page.reload();
      await expect(tid(page, "foundry-preview-well")).toBeVisible();
      expectColor(await wellBg(page), lit("#000000"), "backdrop after reload");
      await tid(page, "foundry-backdrop-white").click();
      await page.reload();
      await expect(tid(page, "foundry-preview-well")).toBeVisible();
      expectColor(await wellBg(page), lit("#ffffff"), "backdrop after second reload");
    });
  });
}
