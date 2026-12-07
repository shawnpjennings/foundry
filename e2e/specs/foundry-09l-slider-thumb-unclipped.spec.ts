// foundry-09l — the kitchen sink's Volume slider shows its whole thumb (BROWSER PASS).
// Codifies the acceptance criteria of foundry-09l:
//   BROWSER PASS — on the kitchen sink, for each preset, the Volume slider thumb's bounding box lies fully inside its
//                  visible (unclipped) area: no ancestor with overflow hidden/clip cuts it, top and bottom
//   1. Root cause named and fixed in source: the slider control was only as tall as its 6px track, the 16px thumb is
//      absolutely placed, and the sink part around it clips to its box (content-visibility: auto); the control now has
//      a min height (width, when vertical) of the thumb's size.
//   2. GENERALIZE: every slider thumb in the sink is checked the same way.
// Found by the owner on the decision 13 golden review (2026-10-13).
// "Clipped": the nearest ancestor that clips (overflow not visible, content-visibility auto, or paint containment);
// the thumb's rect must lie inside that ancestor's rect, within half a pixel. The thumb is scrolled into its pane first.
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { waitForSink } from "../helpers/sink";
import { openStudio, repoRoot, type Preset } from "../helpers/studio";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];

/** Per slider thumb in the sink: its slider's label, its pane, and how many px each side is cut by its clipping ancestor. */
async function thumbCuts(page: Page) {
  const n = await page.evaluate(() => document.querySelectorAll('[data-slot="slider-thumb"]').length);
  const out: { label: string; mode: string; cut: number[] }[] = [];
  for (let i = 0; i < n; i++) {
    out.push(
      await page.evaluate(async (i) => {
        const t = document.querySelectorAll('[data-slot="slider-thumb"]')[i] as HTMLElement;
        t.scrollIntoView({ block: "center" });
        await new Promise((r) => setTimeout(r, 150));
        const tr = t.getBoundingClientRect();
        let e = t.parentElement;
        let clip: Element | null = null;
        while (e) {
          const cs = getComputedStyle(e);
          if (cs.overflowX !== "visible" || cs.overflowY !== "visible" || cs.contentVisibility === "auto" || /paint|strict|content/.test(cs.contain)) {
            clip = e;
            break;
          }
          e = e.parentElement;
        }
        const cr = clip ? clip.getBoundingClientRect() : { top: -1e9, bottom: 1e9, left: -1e9, right: 1e9 };
        return {
          label: t.closest('[data-slot="slider"]')?.getAttribute("aria-label") ?? "",
          mode: t.closest("[data-mode]")?.getAttribute("data-mode") ?? "",
          cut: [cr.top - tr.top, tr.bottom - cr.bottom, cr.left - tr.left, tr.right - cr.right].map((v) => Math.max(0, Math.round(v * 10) / 10)),
        };
      }, i),
    );
  }
  return out;
}

test("AC 1: the slider control is at least the thumb's size (source)", () => {
  const src = readFileSync(join(repoRoot, "packages/catalog/src/components/ui/slider.tsx"), "utf8");
  const control = src.match(/data-slot="slider-control"\s+className="([^"]+)"/)?.[1] ?? "";
  const thumb = src.match(/data-slot="slider-thumb"[\s\S]*?className="([^"]+)"/)?.[1] ?? "";
  expect(thumb, "the thumb is size-4").toMatch(/\bsize-4\b/);
  expect(control, "horizontal: control min height = thumb size").toMatch(/\bdata-horizontal:min-h-4\b/);
  expect(control, "vertical: control min width = thumb size").toMatch(/\bdata-vertical:min-w-4\b/);
});

for (const preset of PRESETS) {
  test(`${preset}: the Volume thumb and every other sink slider thumb are whole, both panes`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    const cuts = await thumbCuts(page);
    console.log(`foundry-09l ${preset}: ${JSON.stringify(cuts)}`);
    const volume = cuts.filter((c) => c.label === "Volume");
    expect(volume.map((c) => c.mode).sort(), "a Volume thumb in each pane").toEqual(["dark", "light"]);
    for (const c of cuts) {
      expect(c.cut, `${preset} ${c.mode} '${c.label}' thumb cut [top, bottom, left, right] px`).toEqual([0, 0, 0, 0]);
    }
  });
}
