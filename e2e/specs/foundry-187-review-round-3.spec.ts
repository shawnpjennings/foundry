// foundry-187 — golden review round 3: input hovers, Neutral's dark rail without blue, captions on stock-equal swatches.
// Codifies the acceptance criteria of foundry-187:
//   BROWSER PASS — for each preset, in both panes, the States rows for Input, Native select, Input group, Checkbox and
//                  Radio show a hover cell that differs from default; Neutral's dark Rail Primary swatch equals its dark
//                  primary (no blue); the Lines and Elevation swatches carry their stock-shadcn captions in Neutral
//   1. Derived cells in engine interaction.ts and the interaction tables; decisions 35-37.
//   2. Every preset's hover-equals-default list shrinks by exactly these families (logged by foundry-2cc's spec).
//   3. decisions 38-39 (2026-10-13): every state looks different from every other state, in every States row, preset
//      and pane (a press is one step stronger than hover; selected carries its own mark). A radio's selected dot is drawn
//      on a child element this look does not read, so the radio's selected cell is excepted.
// decisions 35-38 (2026-10-13).
// "Look": background, border colour and width of the element carrying data-family inside each States cell.
import { test, expect } from "@playwright/test";
import { waitForSink } from "../helpers/sink";
import { openStudio, type Preset } from "../helpers/studio";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];
const ROWS = ["Input", "Native select", "Input group", "Checkbox", "Radio"];

for (const preset of PRESETS) {
  test(`${preset}: input, select, input group, checkbox and radio hovers differ from default`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    const rows = await page.evaluate((labels) => {
      const look = (el: Element) => { const cs = getComputedStyle(el); return [cs.backgroundColor, cs.borderTopColor, cs.borderTopWidth].join(" | "); };
      return [...document.querySelectorAll(".fks-states")].flatMap((row) => {
        const label = row.querySelector(".fks-states__label")?.childNodes[0]?.textContent?.trim() ?? "";
        if (!labels.includes(label)) return [];
        const looks: Record<string, string> = {};
        for (const fig of row.querySelectorAll("figure.fks-cell")) {
          const el = fig.querySelector(".fks-cell__specimen [data-family]");
          if (el) looks[fig.querySelector("figcaption")?.textContent?.trim() ?? ""] = look(el);
        }
        return [{ mode: row.closest("[data-mode]")?.getAttribute("data-mode") ?? "", label, looks }];
      });
    }, ROWS);
    console.log(`foundry-187 ${preset}: ${JSON.stringify(rows.map((r) => [r.mode, r.label, r.looks.default, r.looks.hover]))}`);
    expect(rows.map((r) => `${r.mode}:${r.label}`).sort(), "each row in both panes").toEqual(
      ROWS.flatMap((l) => [`dark:${l}`, `light:${l}`]).sort(),
    );
    for (const r of rows) expect(r.looks.hover, `${preset} ${r.mode} ${r.label}: hover differs from default`).not.toBe(r.looks.default);
  });
}

test("neutral: the dark Rail Primary is the dark primary (no blue); Lines and Elevation carry their captions", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openStudio(page, { bundle: "neutral" });
  await waitForSink(page);
  const r = await page.evaluate(() => {
    const out: Record<string, unknown> = {};
    for (const mode of ["light", "dark"]) {
      const pane = document.querySelector(`[data-mode="${mode}"][data-sink]`)!;
      const cs = getComputedStyle(pane);
      const probe = document.createElement("span");
      pane.appendChild(probe);
      const rgb = (v: string) => { probe.style.color = v; return getComputedStyle(probe).color; };
      out[mode] = { sidebarPrimary: rgb("var(--sidebar-primary)"), primary: rgb("var(--primary)"), raw: cs.getPropertyValue("--sidebar-primary").trim() };
      probe.remove();
      const hints = [...pane.querySelectorAll(".fks-hint")].map((h) => h.textContent ?? "");
      out[`${mode}Hints`] = hints;
    }
    return out;
  });
  console.log(`foundry-187 neutral rail: ${JSON.stringify(r)}`);
  const dark = r.dark as { sidebarPrimary: string; primary: string; raw: string };
  expect(dark.sidebarPrimary, "dark sidebar-primary equals dark primary").toBe(dark.primary);
  expect(dark.raw, "no chroma in the dark sidebar-primary").toMatch(/^oklch\([0-9.]+ 0 0\)$/);
  for (const mode of ["light", "dark"]) {
    const hints = r[`${mode}Hints`] as string[];
    expect(hints.some((h) => /Input Border = Border/.test(h)), `${mode}: the Lines caption`).toBe(true);
    expect(hints.some((h) => /Shadows come from the bundle/.test(h)), `${mode}: the Elevation caption`).toBe(true);
  }
});

for (const preset of PRESETS) {
  test(`${preset}: every States row's states differ pairwise (decisions 38-39)`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    const same = await page.evaluate(() => {
      // What a person sees: a border the colour of its fill (or with no style) is invisible, so its width is left out
      // (2026-10-13: RawBlock's pressed primary only thickened a black border on a black fill).
      const look = (el: Element) => {
        const cs = getComputedStyle(el);
        const edge = (w: string, c: string, st: string) => (st === "none" || c === cs.backgroundColor ? "~" : `${w} ${c}`);
        return [
          cs.backgroundColor, cs.color, edge(cs.borderTopWidth, cs.borderTopColor, cs.borderTopStyle), edge(cs.borderBottomWidth, cs.borderBottomColor, cs.borderBottomStyle),
          cs.opacity, `${cs.outlineStyle} ${cs.outlineWidth}`, cs.boxShadow, cs.textDecorationLine,
        ].join(" | ");
      };
      const out: string[] = [];
      for (const row of document.querySelectorAll(".fks-states")) {
        const label = row.querySelector(".fks-states__label")?.childNodes[0]?.textContent?.trim() ?? "";
        const mode = row.closest("[data-mode]")?.getAttribute("data-mode") ?? "";
        const looks: Record<string, string> = {};
        let family = "";
        for (const fig of row.querySelectorAll("figure.fks-cell")) {
          const el = fig.querySelector(".fks-cell__specimen [data-family]");
          if (!el) continue;
          family = el.getAttribute("data-family") ?? family;
          looks[fig.querySelector("figcaption")?.textContent?.trim() ?? ""] = look(el);
        }
        const states = Object.keys(looks).filter((st) => !(/\bradio\b/.test(family) && st === "selected")); // the dot is a child element
        for (let i = 0; i < states.length; i++)
          for (let j = i + 1; j < states.length; j++)
            if (looks[states[i]!] === looks[states[j]!]) out.push(`${mode} ${label} ${states[i]}=${states[j]}`);
      }
      return out;
    });
    console.log(`foundry-187 ${preset} state pairs that look alike: ${same.join("; ") || "none"}`);
    expect(same, `${preset}: state pairs that look alike`).toEqual([]);
  });
}
