// foundry-qwt — Origin UI (coss ui), the whole set in the Registries gallery, name by name (BROWSER PASS).
// Codifies the acceptance criteria of foundry-qwt:
//   BROWSER PASS — id-named spec: the Origin gallery renders all 510 particles, grouped by family, in both modes for all
//   three presets (each family opened, every particle mounted, zero console errors).
//   2. All 54 coss primitives … shown under Origin.
// decisions 15 and 20: the set is checked name by name against the dated snapshots
// (packages/catalog/registries/coss/ui-2026-10-02.txt, particles-2026-10-02.txt, read from the files), in the
// Registries gallery (`?view=registries`) after both panes read data-sink="complete" (every item mounted). Each item is
// found the way a person reads the gallery: the caption label `@coss/<name>` under the "Origin UI items" group; never a
// test id (50 of the primitives have none, foundry-i7e). Each caption is brought on screen and must be drawn there, with
// its specimen (e2e/helpers/registries.ts). A particle sits in its family's group ("Origin UI: <Family> particles");
// "each family opened" is read as each family group drawn on screen with its particles, as the walk reaches it.
// Written 2026-10-04.
import { test, expect } from "@playwright/test";
import { approvedNames, galleryLabel, kebab } from "../helpers/snapshots";
import { compareByName, openGallery, readSource, type PaneMode } from "../helpers/registries";
import { waitForSink } from "../helpers/sink";
import { consoleErrors } from "../helpers/studio";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const MODES: PaneMode[] = ["light", "dark"];
const primitives = approvedNames("coss-ui");
const particles = approvedNames("coss-particles");
/** "p-input-group-3" → "input-group". */
const family = (p: string) => p.replace(/^p-/, "").replace(/-\d+$/, "");

test.describe.configure({ mode: "parallel" });

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: all 54 primitives and all 510 particles are drawn in the Origin UI group, light and dark, particles by family; no console error`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    const errors = consoleErrors(page);
    await openGallery(page, preset);
    const waited = await waitForSink(page, 5 * 60_000);
    test.info().annotations.push({ type: "data-sink complete after", description: `${waited} ms` });
    const bad: string[] = [];
    for (const mode of MODES) {
      const figs = await readSource(page, mode, "origin");
      bad.push(...compareByName(figs, primitives.map((n) => ({ key: galleryLabel("coss-ui", n), matches: (f) => f.label === galleryLabel("coss-ui", n) })), `${preset} ${mode}`));
      bad.push(...compareByName(figs, particles.map((n) => ({ key: galleryLabel("coss-particles", n), matches: (f) => f.label === galleryLabel("coss-particles", n) })), `${preset} ${mode}`));
      // grouped by family: each particle's figure sits in the group named for its family
      for (const n of particles) {
        const f = figs.find((x) => x.label === galleryLabel("coss-particles", n));
        if (!f) continue; // reported above
        const g = f.group.replace(/^Origin UI: /, "").replace(/ particles$/, "");
        if (kebab(g.replace(/\s+/g, "-")).replace(/-+/g, "-") !== family(n)) bad.push(`${preset} ${mode}: @coss/${n} sits in "${f.group}", not its family ${family(n)}`);
      }
    }
    expect(bad, `Origin UI names missing or not drawn (offered 54 + 510)`).toEqual([]);
    expect(errors, `${preset}: console errors while the gallery loaded and was read`).toEqual([]);
  });
}
