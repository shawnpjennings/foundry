// foundry-zf6 — two assistant-ui specimens claimed a fixed placeholder picture was in the theme's chart colours (BROWSER PASS).
// Codifies the acceptance criteria of foundry-zf6:
//   BROWSER PASS — in the Registries view, for each preset, the assistant-ui Image specimen's reply and the Image
//   Generation specimen's prompt make no claim about chart colours; the reply still shows the mood-board image.
// The mood board is one file for every preset (landscape-3.jpg, read as a blob: URL), so "in your chart colours" was
// false; the per-preset media is post-v1 (foundry-umo). Per preset, both panes: the two specimens' text has no "chart
// colour", the reply reads "Here it is.", the prompt still reads "A harbour at dawn", and the reply's picture decodes.
import { test, expect } from "@playwright/test";
import { previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

test.use({ viewport: { width: 1440, height: 900 } });

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: the Image and Image Generation specimens make no chart-colour claim; the mood board still shows, both panes`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await page.goto(`/?bundle=${preset}&view=registries`);
    await waitForSink(page, 5 * 60_000);
    for (const mode of ["light", "dark"] as const) {
      const pane = previewPane(page, mode);
      const image = pane.getByTestId("foundry-aui-image");
      const generation = pane.getByTestId("foundry-aui-image-generation");
      await image.scrollIntoViewIfNeeded();
      await expect(image, `${preset} ${mode}: the Image reply`).toContainText("Here it is.");
      await expect(image).not.toContainText(/chart colou?r/i);
      const picture = image.locator("img").first();
      await expect(picture, `${preset} ${mode}: the mood board`).toBeVisible();
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { message: `${preset} ${mode}: the mood board decodes` }).toBe(true);
      await generation.scrollIntoViewIfNeeded();
      await expect(generation, `${preset} ${mode}: the Image Generation prompt`).toContainText("A harbour at dawn");
      await expect(generation).not.toContainText(/chart colou?r/i);
    }
  });
}
