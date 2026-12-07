// foundry-d16 — assistant-ui, the owner's 149 elements in the Registries gallery, name by name (BROWSER PASS).
// Codifies the acceptance criteria of foundry-d16:
//   BROWSER PASS — spec for this bead green: every added item renders in the Registries section in both modes for all
//   three presets, and follows a token edit.
//   3. The thread shown is assistant-ui's own thread item on the static local runtime (K4's thread specs read it).
// decisions 15 and 20: every element of the owner's list (packages/catalog/registries/assistant-ui/
// chosen-elements-2026-10-02.txt, read from the file) is checked by name in the Registries gallery (`?view=registries`),
// after both panes read data-sink="complete". An element is found the way a person reads the gallery: under the
// "assistant-ui items" group, a figure whose caption names the owner's title and, under it, a registry item the element's
// page installs (chosen-elements-map.md: the six composer modes read `elements-composer`, the orb `voice · elements-voice`,
// the generative specs `generative-ui`), brought on screen and drawn there with its specimen (e2e/helpers/registries.ts).
// "Follows a token edit": with every element read, the person types new Text, Border and Accent colours and a new
// Radius into the controls (editing Light); each element's specimen in the light pane then shows one of the typed values
// somewhere in it (a colour, fill, stroke, border colour or outline equal to a typed colour, or a 13px corner), or, for a
// specimen that holds still on its own (two reads 500 ms apart agree), computes a different look than before the edit.
// A specimen that moves on its own (a spinner, streaming text) must show a typed value. Read in all three presets.
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { auiElements, type AuiElement } from "../helpers/snapshots";
import { compareByName, openGallery, readSource, type Figure, type PaneMode } from "../helpers/registries";
import { waitForSink } from "../helpers/sink";
import { field, openSection, typeInto } from "../helpers/person";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const MODES: PaneMode[] = ["light", "dark"];
const els = auiElements();
const matches = (e: AuiElement) => (f: Figure) => f.name === e.title && e.items.some((i) => f.label.split(" · ").map((s) => s.trim()).includes(i));

const TYPED = ["rgb(122, 31, 92)", "rgb(31, 122, 92)", "rgb(92, 31, 122)", "13px"];

/** Each element's specimen look in the light pane, by "<title> | <label>". */
async function looks(page: Page): Promise<Record<string, string>> {
  return page.evaluate(() => {
    const pane = document.querySelector('[data-foundry-theme][data-mode="light"][data-sink]')!;
    const group = Array.from(pane.querySelectorAll('[role="group"]')).find((g) => g.getAttribute("aria-label") === "assistant-ui items");
    const props = ["color", "background-color", "border-top-color", "border-top-left-radius", "fill", "stroke", "box-shadow", "outline-color"];
    const out: Record<string, string> = {};
    for (const fig of Array.from(group?.querySelectorAll("figure") ?? [])) {
      const cap = fig.querySelector("figcaption");
      const key = `${cap?.querySelector(".fks-swatch__label")?.textContent?.trim()} | ${cap?.querySelector("code")?.textContent?.trim()}`;
      const spec = fig.querySelector(".fks-reg-item__specimen");
      if (!spec) continue;
      const els = [spec, ...Array.from(spec.querySelectorAll("*")).slice(0, 600)];
      out[key] = els.map((e) => { const cs = getComputedStyle(e); return props.map((p) => cs.getPropertyValue(p)).join("|"); }).join("\n");
    }
    return out;
  });
}

/** The person's edit: Text, Border and Accent colours, then Radius, typed into the controls (editing Light). */
async function editTokens(page: Page) {
  await openSection(page, "Color");
  await typeInto(field(page, "Text foreground"), "#7a1f5c");
  await typeInto(field(page, "Border border"), "#1f7a5c");
  await typeInto(field(page, "Accent primary"), "#5c1f7a");
  await openSection(page, "Shape");
  await typeInto(field(page, "Radius radius"), "13");
}

test.describe.configure({ mode: "parallel" });

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: the owner's 149 assistant-ui elements are drawn under assistant-ui, light and dark, and follow a token edit`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    expect(els.length, "elements in chosen-elements-2026-10-02.txt").toBe(149);
    await openGallery(page, preset);
    await waitForSink(page, 5 * 60_000);
    const bad: string[] = [];
    const seen = new Map<string, string>(); // slug → the figure's key, light pane
    for (const mode of MODES) {
      const figs = await readSource(page, mode, "assistant");
      bad.push(...compareByName(figs, els.map((e) => ({ key: `${e.slug} ("${e.title}", ${e.items.join(" or ")})`, matches: matches(e) })), `${preset} ${mode}`));
      if (mode === "light") for (const e of els) { const f = figs.find(matches(e)); if (f) seen.set(e.slug, `${f.name} | ${f.label}`); }
    }
    expect(bad, "assistant-ui elements missing or not drawn (offered 149)").toEqual([]);

    const before = await looks(page);
    await page.waitForTimeout(500);
    const again = await looks(page);
    await editTokens(page);
    const still: string[] = [];
    await expect.poll(async () => {
      const after = await looks(page);
      still.length = 0;
      for (const [slug, key] of seen) {
        const a = after[key] ?? "";
        const shows = TYPED.some((v) => a.includes(v));
        const steady = before[key] === again[key];
        if (!shows && !(steady && a !== before[key])) still.push(`${slug} (${key}${steady ? "" : ", moves on its own"})`);
      }
      return still.length;
    }, { message: "every element's specimen follows the token edit", timeout: 15_000 }).toBe(0).catch(() => {});
    expect(still, `${preset}: elements whose light specimen did not change after the Text, Border, Accent and Radius edit`).toEqual([]);
  });
}
