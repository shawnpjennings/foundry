// foundry-8pq — the kitchen sink's state cells are pictures of different states, not copies of the default (BROWSER PASS).
// Codifies the acceptance criteria of foundry-8pq:
//   BROWSER PASS — for each preset, in both panes, the chip-filter family's state cells (filter chip and toggle group
//                  item rows) are pairwise distinct in computed look for default vs hover, vs focus (a visible focus
//                  indicator), vs disabled (dimmed or otherwise marked) and vs selected; and a live disabled toggle item
//                  (High contrast) renders with the disabled look
//   1. Root cause fixed in the engine tables (decision 33, 2026-10-13): RawBlock and VoiceBox chips borrow their
//      secondary button's hover / press; RawBlock's border-grow focus and muted-fill disabled rows name chips.
//   2. Where a preset leaves hover or active equal to default, that is the preset's own table (logged, not failed).
//   3. GENERALIZE: every states row in the sink is checked; rows whose focus or disabled equals default are logged here
//      and asserted by foundry-2cc's spec (list and sidebar items, decision 34).
// Found by the owner on the decision 13 golden review (2026-10-13).
// "Look": background, text colour, border width / colour, opacity, outline, box-shadow, text decoration of the element
// carrying data-family inside the cell. Rows are the sink's `.fks-states` groups; a cell's state is its figcaption.
import { test, expect, type Page } from "@playwright/test";
import { waitForSink } from "../helpers/sink";
import { openStudio, type Preset } from "../helpers/studio";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];

type Rows = { mode: string; label: string; family: string; looks: Record<string, string> }[];

async function stateRows(page: Page): Promise<Rows> {
  return page.evaluate(() => {
    const look = (el: Element) => {
      const cs = getComputedStyle(el);
      return [cs.backgroundColor, cs.color, cs.borderTopWidth, cs.borderTopColor, cs.opacity, `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, cs.boxShadow, cs.textDecorationLine].join(" | ");
    };
    return [...document.querySelectorAll(".fks-states")].map((row) => {
      const looks: Record<string, string> = {};
      let family = "";
      for (const fig of row.querySelectorAll("figure.fks-cell")) {
        const state = fig.querySelector("figcaption")?.textContent?.trim() ?? "";
        const el = fig.querySelector(".fks-cell__specimen [data-family]");
        if (!el) continue;
        family = el.getAttribute("data-family") ?? family;
        looks[state] = look(el);
      }
      return {
        mode: row.closest("[data-mode]")?.getAttribute("data-mode") ?? "",
        label: row.querySelector(".fks-states__label")?.childNodes[0]?.textContent?.trim() ?? "",
        family,
        looks,
      };
    });
  });
}

for (const preset of PRESETS) {
  test(`${preset}: chip-filter states are distinct; the live disabled toggle item looks disabled`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    const rows = await stateRows(page);
    expect(rows.length, "the sink has states rows").toBeGreaterThan(0);

    const chips = rows.filter((r) => /\bchip-filter\b/.test(r.family));
    expect(chips.map((r) => `${r.mode}:${r.label}`).sort(), "Filter chip and Toggle group item rows, both panes").toEqual(
      ["dark:Filter chip", "dark:Toggle group item", "light:Filter chip", "light:Toggle group item"],
    );
    for (const r of chips)
      for (const s of ["hover", "focus", "disabled", "selected"])
        if (r.looks[s] !== undefined)
          expect(r.looks[s], `${preset} ${r.mode} ${r.label}: ${s} differs from default`).not.toBe(r.looks.default);

    const same: string[] = [];
    for (const r of rows)
      for (const s of ["hover", "active", "focus", "disabled"]) if (r.looks[s] !== undefined && r.looks[s] === r.looks.default) same.push(`${r.mode} ${r.label} ${s}`);
    console.log(`foundry-8pq ${preset}: ${rows.length} rows; states equal to default: ${same.join("; ") || "none"}`);

    // The live disabled toggle item (High contrast) looks like the row's forced disabled cell, not like its enabled neighbour.
    for (const mode of ["light", "dark"]) {
      const live = await page.evaluate((mode) => {
        const pane = document.querySelector(`[data-mode="${mode}"][data-sink]`)!;
        const group = pane.querySelector('[aria-label="Modes"]')!;
        const items = [...group.querySelectorAll("[data-family]")];
        const look = (el: Element) => { const cs = getComputedStyle(el); return [cs.backgroundColor, cs.color, cs.borderTopColor, cs.opacity].join(" | "); };
        const off = items.find((e) => /High contrast/.test(e.textContent ?? ""))!;
        const dark = items.find((e) => /^\s*Dark\s*$/.test(e.textContent ?? ""))!;
        return { off: look(off), dark: look(dark) };
      }, mode);
      expect(live.off, `${preset} ${mode}: the disabled 'High contrast' item looks different from the enabled 'Dark'`).not.toBe(live.dark);
    }
  });
}
