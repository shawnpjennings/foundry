// foundry-mnp — Kibo UI, the whole set in the Registries gallery, name by name (BROWSER PASS).
// Codifies the acceptance criteria of foundry-mnp:
//   BROWSER PASS — spec for this bead: every added item visible under Kibo UI in both modes for all three presets.
// decisions 15 and 20: every name in packages/catalog/registries/kibo/items-2026-10-02.txt (read
// from the file) is checked by name in the Registries gallery (`?view=registries`), after both panes read
// data-sink="complete". Each item is found the way a person reads the gallery: the caption label `@kibo-ui/<name>`
// under the "Kibo UI items" group, never a test id (13 Kibo items have none, foundry-i7e), brought on screen and drawn
// there with its specimen (e2e/helpers/registries.ts).
// kanban (decision 19, 2026-10-03): it joins the catalog after this batch, so its own
// test below is EXPECTED RED until then; the other 39 are checked by the per-preset tests and pass now.
// Written 2026-10-04.
import { test, expect } from "@playwright/test";
import { approvedNames, galleryLabel } from "../helpers/snapshots";
import { compareByName, openGallery, readSource, type PaneMode } from "../helpers/registries";
import { waitForSink } from "../helpers/sink";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const MODES: PaneMode[] = ["light", "dark"];
const HELD = "kanban";
const all = approvedNames("kibo");
const expected = (ns: string[]) => ns.map((n) => ({ key: galleryLabel("kibo", n), matches: (f: { label: string }) => f.label === galleryLabel("kibo", n) }));

test.describe.configure({ mode: "parallel" });

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: every Kibo UI name but kanban is drawn under Kibo UI, light and dark`, async ({ page }) => {
    test.setTimeout(8 * 60_000);
    expect(all.length, "names in kibo/items-2026-10-02.txt").toBe(40);
    await openGallery(page, preset);
    await waitForSink(page, 5 * 60_000);
    const bad: string[] = [];
    for (const mode of MODES) bad.push(...compareByName(await readSource(page, mode, "kibo"), expected(all.filter((n) => n !== HELD)), `${preset} ${mode}`));
    expect(bad, "Kibo UI names missing or not drawn (offered 40, kanban checked below)").toEqual([]);
  });
}

test("kanban is drawn under Kibo UI, light and dark, three presets — EXPECTED RED until a later fix: decision 19, kanban joins the catalog after batch 7", async ({ page }) => {
  test.setTimeout(12 * 60_000);
  const bad: string[] = [];
  for (const preset of PRESETS) {
    await openGallery(page, preset);
    await waitForSink(page, 5 * 60_000);
    for (const mode of MODES) bad.push(...compareByName(await readSource(page, mode, "kibo"), expected([HELD]), `${preset} ${mode}`));
  }
  expect(bad, "kanban in the gallery").toEqual([]);
});
