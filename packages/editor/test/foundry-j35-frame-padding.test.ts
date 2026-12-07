// foundry-j35 — the preview's frames pad by their corner: padding ≥ max(2u, 0.6 × radius) (CODE PASS).
// Codifies the acceptance criteria of foundry-j35:
//   CODE PASS — id-named test: every .fks frame with border-radius var(--radius) has padding >= max(2u, 0.6 × radius)
//   (computed, at radius 0, 12, 32 px).
//   2. Frame padding grows with radius; nothing near a corner is clipped or crowded at radius 0, 12 and 32.
// "Every .fks frame with border-radius var(--radius)": the rules of packages/editor/src/preview/preview.css whose
// selector is an .fks-… class and which declare `border-radius: var(--radius)`, read from the stylesheet when the test
// runs (so a frame added later is covered). u is the sink's unit, --fks-u (spacing base × density), read as a length in
// the frame. The studio is read in a headless Chromium (apps/studio on 5190, started if not up): the kitchen sink and the
// Registries gallery (`?view=registries`), both panes, after data-sink="complete", with --radius set on each pane to 0,
// 12 and 32 px; each frame's four paddings are compared, and its corner is checked to be the radius set (the frame really
// reads it). The browser is read first and closed; then the results are asserted. BROWSER half:
// e2e/specs/foundry-j35-frames.spec.ts. Written 2026-10-04.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { withPage } from "../../../e2e/helpers/browser.ts";
import { ensureStudio } from "../../../cli/test/helpers/cli.ts";

// Booted in beforeAll, not at module load: a run that loads this file but runs none of its tests (foundry-5jj's
// listing) must not start the studio and leave it on 5190 (foundry-txc).
let studio: { url: string; stop: () => void } = { url: "http://localhost:5190", stop: () => {} };
beforeAll(async () => { studio = await ensureStudio(90_000); }, 120_000);
afterAll(() => studio.stop());

const css = readFileSync(join(import.meta.dir, "..", "src", "preview", "preview.css"), "utf8");
/** The .fks-… selectors whose rule declares border-radius: var(--radius). */
const FRAMES = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter((m) => /border-radius:\s*var\(--radius\)\s*;/.test(m[2]!))
  .flatMap((m) => m[1]!.split(",").map((s) => s.trim()))
  .filter((s) => /^\.fks[\w-]*(?:__[\w-]+)?(?:--[\w-]+)?$/.test(s));

describe("foundry-j35 CODE PASS — frames pad by their corner", () => {
  test("the frames are read from preview.css", () => {
    expect(FRAMES.length, `frames: ${FRAMES.join(", ")}`).toBeGreaterThanOrEqual(6);
  });

  test("every .fks frame's padding is at least max(2u, 0.6 × radius) at radius 0, 12 and 32 px (sink and gallery, both panes)", async () => {
    const rows = await withPage(async (page) => {
      const out: { where: string; r: number; sel: string; n: number; bad: string[] }[] = [];
      for (const view of ["", "&view=registries"]) {
        await page.goto(`${studio.url}/?bundle=neutral${view}`);
        await page.waitForFunction(() => ["light", "dark"].every((m) => document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)?.getAttribute("data-sink") === "complete"), null, { timeout: 240_000 });
        for (const r of [0, 12, 32]) {
          out.push(...await page.evaluate(async ([radius, sels, where]) => {
            const res: { where: string; r: number; sel: string; n: number; bad: string[] }[] = [];
            for (const m of ["light", "dark"]) {
              const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`) as HTMLElement;
              pane.style.setProperty("--radius", `${radius}px`);
            }
            await new Promise((ok) => setTimeout(ok, 300));
            for (const sel of sels as string[]) {
              const bad: string[] = [];
              let n = 0;
              for (const m of ["light", "dark"]) {
                const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)!;
                for (const el of Array.from(pane.querySelectorAll(sel)).slice(0, 300)) {
                  const cs = getComputedStyle(el);
                  if (cs.display === "none") continue;
                  n++;
                  const probe = document.createElement("div");
                  probe.style.cssText = "position:absolute;visibility:hidden;width:var(--fks-u)";
                  el.appendChild(probe);
                  const u = probe.getBoundingClientRect().width;
                  probe.remove();
                  const want = Math.max(2 * u, 0.6 * (radius as number));
                  const corner = parseFloat(cs.borderTopLeftRadius);
                  if (Math.abs(corner - (radius as number)) > 0.5) { bad.push(`${m} ${sel}: corner ${cs.borderTopLeftRadius}, not the ${radius}px set`); continue; }
                  for (const side of ["top", "right", "bottom", "left"]) {
                    const pad = parseFloat(cs.getPropertyValue(`padding-${side}`));
                    if (pad + 0.5 < want) { bad.push(`${m} ${sel}: padding-${side} ${pad}px < max(2u = ${2 * u}, 0.6 × ${radius}) = ${want}px`); break; }
                  }
                }
              }
              res.push({ where: where as string, r: radius as number, sel, n, bad: [...new Set(bad)].slice(0, 4) });
            }
            return res;
          }, [r, FRAMES, view ? "gallery" : "sink"] as const));
        }
      }
      return out;
    });
    const bad = rows.filter((x) => x.bad.length).map((x) => `${x.where} r=${x.r} ${x.sel} (${x.n} frames): ${x.bad.join("; ")}`);
    expect(rows.reduce((a, x) => a + x.n, 0), "frames measured").toBeGreaterThan(100);
    expect(bad).toEqual([]);
  }, 600_000);
});
