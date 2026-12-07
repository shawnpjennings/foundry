// foundry-o9z — a choice card's description keeps sentence case (BROWSER PASS).
// Codifies the acceptance criteria of foundry-o9z:
//   BROWSER PASS — RawBlock: choicebox titles follow label case, descriptions stay sentence case.
// Kibo UI's choicebox, in the Registries gallery (decision 20; both panes read data-sink="complete" first): its
// item titles ("Preview pane", "Export") are labels and take the bundle's label case (RawBlock: uppercase); its
// descriptions ("Edits land in the light and dark panes.") are sentences and are not transformed. Found by the figure's
// caption (Choicebox, @kibo-ui/choicebox) and the words on the card. RawBlock (the AC) and VoiceBox (label case
// uppercase too, named in the bead), both panes.
// Written 2026-10-04.
// 2026-10-06: Kibo's choicebox nests each item's subtitle inside its title
// (`Preview pane<span>Both modes</span>`), so the title element's text is "Preview paneBoth modes" and an exact match on
// "Preview pane" never resolves (2026-10-06: the product fix is b55a571). The
// title lookups drop `exact` (the innermost element whose text holds the title: the title itself); the description
// lookups stay exact.
import { test, expect, type Page } from "@playwright/test";
import { previewPane, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const card = (page: Page, mode: Mode) => previewPane(page, mode).getByRole("group", { name: "Kibo UI items", exact: true }).getByRole("figure", { name: /^Choicebox\b/ });
const transform = (page: Page, mode: Mode, words: string, exact = true) => card(page, mode).getByText(words, { exact }).first().evaluate((e) => getComputedStyle(e).textTransform);

for (const preset of ["rawblock", "voicebox"] as const) {
  test(`BROWSER PASS: ${preset}: choicebox titles follow label case (uppercase), descriptions stay sentence case, both panes`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await page.goto(`/?bundle=${preset}&view=registries`);
    await waitForSink(page, 5 * 60_000);
    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) {
      await card(page, mode).scrollIntoViewIfNeeded();
      await expect(card(page, mode)).toBeVisible();
      for (const title of ["Preview pane", "Export"]) {
        const t = await transform(page, mode, title, false); // the title holds its subtitle: not an exact match
        if (t !== "uppercase") bad.push(`${mode}: title "${title}" text-transform ${t}, label case uppercase`);
      }
      for (const d of ["Edits land in the light and dark panes.", "Writes the registry and DESIGN.md beside the project."]) {
        const t = await transform(page, mode, d);
        if (t !== "none") bad.push(`${mode}: description "${d}" text-transform ${t}, sentence case (none)`);
      }
    }
    expect(bad).toEqual([]);
  });
}
