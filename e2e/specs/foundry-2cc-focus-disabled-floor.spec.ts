// foundry-2cc — every States row in the kitchen sink shows a visible focus and a visible disabled look (BROWSER PASS).
// Codifies the acceptance criteria of foundry-2cc:
//   BROWSER PASS — for each preset, in both panes, every States row's focus cell and disabled cell differ in computed
//                  look from its default cell (every family, the sink's whole set of rows), and the list item and sidebar
//                  item focus cells show a visible indicator
//   1. Table rows added in packages/engine/src/interaction.ts (derived, decision 34) and the interaction tables.
//   2. Hover / active cells equal to default are the presets' own tables: listed in the log, not failed.
// Found by foundry-8pq's sweep (2026-10-13): List item disabled = default in every preset; RawBlock List item and
// Sidebar menu button focus = default.
// "Look": background, text colour, border width / colour, opacity, outline, box-shadow, text decoration of the element
// carrying data-family inside the cell. "Visible indicator": an outline, a box-shadow, or a border width other than the
// default cell's.
import { test, expect, type Page } from "@playwright/test";
import { waitForSink } from "../helpers/sink";
import { openStudio, type Preset } from "../helpers/studio";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];

async function rows(page: Page) {
  return page.evaluate(() => {
    const look = (el: Element) => {
      const cs = getComputedStyle(el);
      return {
        all: [cs.backgroundColor, cs.color, cs.borderTopWidth, cs.borderTopColor, cs.opacity, `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, cs.boxShadow, cs.textDecorationLine].join(" | "),
        indicator: cs.outlineStyle !== "none" || cs.boxShadow !== "none",
        border: cs.borderTopWidth,
      };
    };
    return [...document.querySelectorAll(".fks-states")].map((row) => {
      const looks: Record<string, ReturnType<typeof look>> = {};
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
  test(`${preset}: every States row's focus and disabled cells differ from default; list and sidebar focus is visible`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    const all = await rows(page);
    expect(all.length, "the sink has States rows").toBeGreaterThan(0);
    const same: string[] = [];
    for (const r of all) {
      for (const s of ["focus", "disabled"])
        if (r.looks[s]) expect(r.looks[s]!.all, `${preset} ${r.mode} ${r.label} (${r.family}): ${s} differs from default`).not.toBe(r.looks.default!.all);
      for (const s of ["hover", "active"]) if (r.looks[s] && r.looks[s]!.all === r.looks.default!.all) same.push(`${r.mode} ${r.label} ${s}`);
    }
    console.log(`foundry-2cc ${preset}: ${all.length} rows; hover/active equal to default by the preset's table: ${same.join("; ") || "none"}`);
    for (const fam of ["list-item", "nav-item"]) {
      const famRows = all.filter((r) => r.family.split(/\s+/).includes(fam) && r.looks.focus);
      expect(famRows.length, `${preset}: a ${fam} row with a focus cell in both panes`).toBeGreaterThanOrEqual(2);
      for (const r of famRows) {
        const f = r.looks.focus!;
        expect(f.indicator || f.border !== r.looks.default!.border, `${preset} ${r.mode} ${r.label}: focus shows an outline, a shadow or a grown border`).toBe(true);
      }
    }
  });
}
