// foundry-j35 — captions sit centred under their specimens; nothing in a frame runs into its rounded corner (BROWSER PASS).
// Codifies the acceptance criteria of foundry-j35:
//   BROWSER PASS — id-named spec: at radius 32px in each preset, in every states row each caption's centre is within
//   2px of its specimen's centre, and no frame label's box intersects the frame's corner arc.
//   1. Centred captions and specimens in every states row (both panes, all three presets).
// The person types 32 into Radius (Shape section). Then, in the kitchen sink (data-sink="complete" first), every states
// row (a group named "<Row>: default, hover, …"): each cell is a figure, its caption the state's name, its specimen the
// component above it; the caption's horizontal centre must be within 2 px of the specimen's. And every frame the preview
// rounds with the bundle's radius (preview.css: an .fks-… rule with border-radius: var(--radius)), in the sink and in
// the Registries gallery (decision 20): no line of text inside it (a frame's label, a caption, a cell's first row) may
// reach into a corner the curve cuts away (outside the arc of radius 32 at any of the four corners). Both panes, three
// presets. Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "../helpers/studio";
import { field, openSection, pickBundle, switcher, typeInto, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const css = readFileSync(join(repoRoot, "packages", "editor", "src", "preview", "preview.css"), "utf8");
const FRAMES = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter((m) => /border-radius:\s*var\(--radius\)\s*;/.test(m[2]!))
  .flatMap((m) => m[1]!.split(",").map((s) => s.trim()))
  .filter((s) => /^\.fks[\w-]*(?:__[\w-]+)?(?:--[\w-]+)?$/.test(s));

/** States rows: each cell's caption centre vs its specimen's centre (px apart), for cells that differ by more than 2. */
const offCentre = (page: Page, mode: Mode) => page.evaluate((m) => {
  const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)!;
  const out: string[] = [];
  for (const row of Array.from(pane.querySelectorAll('[role="group"]')).filter((g) => /^[^:]+: default\b/.test(g.getAttribute("aria-label") ?? ""))) {
    for (const fig of Array.from(row.querySelectorAll("figure"))) {
      const cap = fig.querySelector("figcaption");
      const spec = fig.firstElementChild?.firstElementChild ?? fig.firstElementChild;
      if (!cap || !spec || spec === cap) continue;
      const range = document.createRange();
      range.selectNodeContents(cap);
      const c = range.getBoundingClientRect(); // the caption's text, not its box
      const s = spec.getBoundingClientRect();
      const d = Math.abs((c.left + c.right) / 2 - (s.left + s.right) / 2);
      if (d > 2) out.push(`${m} ${row.getAttribute("aria-label")?.split(":")[0]} › ${cap.textContent?.trim()}: caption centre ${Math.round(d)} px from the specimen's`);
    }
  }
  return out;
}, mode);

/** Text inside a rounded frame that reaches into a corner the curve cuts away. */
const intoCorners = (page: Page, mode: Mode, sels: string[]) => page.evaluate(([m, ss]) => {
  const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)!;
  const out: string[] = [];
  for (const sel of ss as string[]) {
    for (const f of Array.from(pane.querySelectorAll(sel)).slice(0, 400)) {
      const cs = getComputedStyle(f);
      const r = parseFloat(cs.borderTopLeftRadius);
      if (!(r > 0) || cs.display === "none") continue;
      const F = f.getBoundingClientRect();
      const walker = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      let hit = "";
      while (!hit && (n = walker.nextNode())) {
        if (!(n.textContent ?? "").trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const R of Array.from(range.getClientRects())) {
          if (R.width === 0 || R.height === 0) continue;
          // the point of R nearest each corner, against that corner's arc
          for (const [cx, cy, x, y] of [
            [F.left + r, F.top + r, Math.max(R.left, F.left), Math.max(R.top, F.top)],
            [F.right - r, F.top + r, Math.min(R.right, F.right), Math.max(R.top, F.top)],
            [F.left + r, F.bottom - r, Math.max(R.left, F.left), Math.min(R.bottom, F.bottom)],
            [F.right - r, F.bottom - r, Math.min(R.right, F.right), Math.min(R.bottom, F.bottom)],
          ] as const) {
            const inSquare = Math.abs(x - cx) <= r && Math.abs(y - cy) <= r && (x < F.left + r || x > F.right - r) && (y < F.top + r || y > F.bottom - r);
            if (inSquare && Math.hypot(x - cx, y - cy) > r + 1) { hit = `"${(n.textContent ?? "").trim().slice(0, 30)}"`; break; }
          }
          if (hit) break;
        }
      }
      if (hit) out.push(`${m} ${sel}: ${hit} reaches into the frame's ${r}px corner`);
    }
  }
  return [...new Set(out)];
}, [mode, sels] as const);

for (const preset of ["Neutral", "RawBlock", "VoiceBox"]) {
  test(`BROWSER PASS: ${preset} at radius 32: states-row captions centred under their specimens; no text in a rounded frame's corner (sink and gallery)`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await page.goto("/");
    if (preset !== "Neutral") await pickBundle(page, preset);
    await expect(switcher(page)).toContainText(preset);
    await openSection(page, "Shape");
    await typeInto(field(page, "Radius radius"), "32");
    await waitForSink(page);
    await page.waitForTimeout(400);
    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) bad.push(...await offCentre(page, mode), ...await intoCorners(page, mode, FRAMES));
    await page.getByRole("navigation", { name: "Preview sections" }).getByRole("button", { name: "Registries", exact: true }).click();
    await waitForSink(page, 5 * 60_000);
    await page.waitForTimeout(400);
    for (const mode of ["light", "dark"] as const) bad.push(...await intoCorners(page, mode, FRAMES));
    expect(bad.slice(0, 40), `${bad.length} findings`).toEqual([]);
  });
}
