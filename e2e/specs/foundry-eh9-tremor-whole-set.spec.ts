// foundry-eh9 — Tremor, the whole set in the Registries gallery, name by name (BROWSER PASS).
// Codifies the acceptance criteria of foundry-eh9:
//   BROWSER PASS — spec for this bead: each added piece visible under Tremor in both modes for all three presets, series
//   on chart-1..5.
// decisions 15 and 20: every component in packages/catalog/registries/tremor/components-ca4d588.txt
// (read from the file; PascalCase directories, shown kebab-case) is checked by name in the Registries gallery
// (`?view=registries`), after both panes read data-sink="complete". Each item is found by its caption label
// `tremor/<name>` under the "Tremor items" group, brought on screen and drawn there with its specimen
// (e2e/helpers/registries.ts).
// "Series on chart-1..5": in each of Tremor's Recharts charts (area, bar, combo, donut, line, spark), every
// series mark (a bar rectangle's or a donut sector's fill, a line or area curve's stroke) is painted one of the pane's
// --chart-1..5, and the chart paints at least one. Read in both panes, all three presets.
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { approvedNames, galleryLabel } from "../helpers/snapshots";
import { compareByName, openGallery, readSource, type PaneMode } from "../helpers/registries";
import { waitForSink } from "../helpers/sink";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const MODES: PaneMode[] = ["light", "dark"];
const all = approvedNames("tremor");
const CHARTS = ["area-chart", "bar-chart", "combo-chart", "donut-chart", "line-chart", "spark-chart"];

/** For each chart figure in the pane: its series paints that are not one of --chart-1..5, and how many are. */
async function seriesOffChart(page: Page, mode: PaneMode, labels: string[]) {
  return page.evaluate(async ([m, ls]) => {
    const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)!;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const rgb = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(","); };
    const resolve = (v: string) => { const s = document.createElement("span"); s.style.color = v; pane.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return rgb(c); };
    const chart = [1, 2, 3, 4, 5].map((i) => resolve(`var(--chart-${i})`));
    const group = Array.from(pane.querySelectorAll('[role="group"]')).find((g) => g.getAttribute("aria-label") === "Tremor items");
    const out: Record<string, { on: number; off: string[] }> = {};
    for (const label of ls as string[]) {
      const fig = Array.from(group?.querySelectorAll("figure") ?? []).find((f) => f.querySelector("figcaption code")?.textContent?.trim() === label);
      if (!fig) { out[label] = { on: 0, off: ["no figure"] }; continue; }
      fig.scrollIntoView({ block: "center" });
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      let on = 0;
      const off: string[] = [];
      const marks: [Element, "fill" | "stroke"][] = [
        ...Array.from(fig.querySelectorAll(".recharts-bar-rectangle path, .recharts-bar-rectangle rect, .recharts-rectangle, path.recharts-sector")).map((e) => [e, "fill"] as [Element, "fill"]),
        ...Array.from(fig.querySelectorAll(".recharts-line-curve, .recharts-area-curve, .recharts-curve")).filter((e) => !e.closest(".recharts-cartesian-grid")).map((e) => [e, "stroke"] as [Element, "stroke"]),
      ];
      for (const [el, prop] of marks) {
        const v = getComputedStyle(el)[prop];
        if (!v || v === "none" || v.startsWith("url(")) continue;
        const k = rgb(v);
        if (k.endsWith(",0")) continue;
        if (chart.includes(k)) on++;
        else off.push(`${(el.getAttribute("class") ?? el.tagName).split(" ").find((c) => c.startsWith("recharts-")) ?? el.tagName} ${prop} rgba(${k})`);
      }
      out[label] = { on, off: [...new Set(off)] };
    }
    return out;
  }, [mode, labels] as const);
}

test.describe.configure({ mode: "parallel" });

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: all 39 Tremor components are drawn under Tremor, light and dark; chart series on chart-1..5`, async ({ page }) => {
    test.setTimeout(8 * 60_000);
    expect(all.length, "names in tremor/components-ca4d588.txt").toBe(39);
    await openGallery(page, preset);
    await waitForSink(page, 5 * 60_000);
    const bad: string[] = [];
    for (const mode of MODES) {
      bad.push(...compareByName(await readSource(page, mode, "tremor"), all.map((n) => ({ key: galleryLabel("tremor", n), matches: (f) => f.label === galleryLabel("tremor", n) })), `${preset} ${mode}`));
      const series = await seriesOffChart(page, mode, CHARTS.map((c) => galleryLabel("tremor", c)));
      for (const [label, s] of Object.entries(series)) {
        if (s.on === 0) bad.push(`${preset} ${mode}: ${label} paints no series in --chart-1..5`);
        for (const o of s.off) bad.push(`${preset} ${mode}: ${label} series off chart-1..5: ${o}`);
      }
    }
    expect(bad, "Tremor names missing or not drawn, or series off chart-1..5 (offered 39)").toEqual([]);
  });
}
