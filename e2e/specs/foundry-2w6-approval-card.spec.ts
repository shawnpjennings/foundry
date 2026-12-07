// foundry-2w6 — the assistant-ui approval card follows the theme (BROWSER PASS).
// Codifies the acceptance criteria of foundry-2w6:
//   BROWSER PASS — spec for this bead: in each preset the approval card's buttons have the bundle's radius, label
//   case and label font, and Allow once has the bundle's primary fill.
//   1. The approval card's actions are the catalog's buttons (primary and ghost), or read the same tokens and variants.
//   2. A sweep of every installed registry item for hardcoded radius, case and font; findings listed in
//      docs/registries.md (packages/catalog/test/foundry-2w6-shape-discipline.test.ts).
//   3. Played by hand in RawBlock and VoiceBox.
// The bead's description adds: after Accent (primary) changes, Allow once follows (it stayed black in RawBlock).
// Written 2026-10-02. The card is the Thread item of the Registries section's
// assistant-ui group; its buttons are found by their words.
// 2026-10-04, decision 20: the registries live in the Registries gallery beside the
// kitchen sink. Each test opens it from the preview's Go to bar ("Registries") and waits for both panes to read
// data-sink="complete"; the thread is the Thread figure of the gallery's "assistant-ui items" group.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { lit, rgbaIn, rgbaOf, sameColor } from "../helpers/studio";
import { field, openSection, pickBundle, previewPane, switcher, typeInto, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

test.use({ viewport: { width: 1440, height: 900 } });
test.describe.configure({ timeout: 6 * 60_000 });

const thread = (page: Page, mode: Mode) => previewPane(page, mode).getByRole("group", { name: "assistant-ui items", exact: true }).getByRole("figure", { name: /^Thread\b/ });
/** Open the Registries gallery from the Go to bar and wait until it is whole. */
async function openGallery(page: Page) {
  await page.getByRole("navigation", { name: "Preview sections" }).getByRole("button", { name: "Registries", exact: true }).click();
  await waitForSink(page, 5 * 60_000);
}
const card = (page: Page, mode: Mode, name: "Deny" | "Allow once") => thread(page, mode).getByRole("button", { name, exact: true });
const first = (ff: string) => ff.split(",")[0]!.trim().replace(/^["']|["']$/g, "").toLowerCase();

/** What the bundle says a label looks like in this pane: radius, case, font (read from the pane's tokens and variants). */
async function bundleLook(page: Page, mode: Mode) {
  return previewPane(page, mode).evaluate((pane) => {
    const probe = document.createElement("div");
    probe.style.borderTopLeftRadius = "var(--radius)";
    pane.appendChild(probe);
    const radius = getComputedStyle(probe).borderTopLeftRadius;
    probe.remove();
    const cs = getComputedStyle(pane);
    const labelCase = pane.getAttribute("data-label-case") ?? "none";
    const labelFont = pane.getAttribute("data-label-font") ?? "body";
    return { radius, labelCase, font: cs.getPropertyValue(labelFont === "heading" ? "--font-heading" : "--font-body").trim() };
  });
}

async function check(page: Page, mode: Mode, what: string) {
  const want = await bundleLook(page, mode);
  const faults: string[] = [];
  for (const name of ["Deny", "Allow once"] as const) {
    const b: Locator = card(page, mode, name);
    await b.scrollIntoViewIfNeeded();
    await expect(b, `${what}: ${name}`).toBeVisible();
    const got = await b.evaluate((e) => { const cs = getComputedStyle(e); return { radius: cs.borderTopLeftRadius, transform: cs.textTransform, font: cs.fontFamily }; });
    if (got.radius !== want.radius) faults.push(`${what}: ${name} radius ${got.radius}, the bundle's ${want.radius}`);
    const wantCase = want.labelCase === "uppercase" ? "uppercase" : "none";
    if (got.transform !== wantCase) faults.push(`${what}: ${name} text-transform ${got.transform}, label case ${want.labelCase}`);
    if (first(got.font) !== first(want.font)) faults.push(`${what}: ${name} font ${first(got.font)}, label font ${first(want.font)}`);
  }
  const fill = await rgbaOf(card(page, mode, "Allow once"), "background-color");
  if (!sameColor(fill, await rgbaIn(previewPane(page, mode), "var(--primary)"))) faults.push(`${what}: Allow once fill rgba(${fill.join(",")}) is not the bundle's primary`);
  return faults;
}

for (const preset of ["Neutral", "RawBlock", "VoiceBox"]) {
  test(`BROWSER PASS: ${preset}: Deny and Allow once take the bundle's radius, label case and label font; Allow once is filled with primary`, async ({ page }) => {
    await page.goto("/");
    await openGallery(page);
    if (preset !== "Neutral") await pickBundle(page, preset);
    await expect(switcher(page)).toContainText(preset);
    const faults = [...await check(page, "light", `${preset} light`), ...await check(page, "dark", `${preset} dark`)];
    expect(faults).toEqual([]);
  });
}

test("Allow once follows Accent: RawBlock, Accent #D00000", async ({ page }) => {
  await page.goto("/");
  await openGallery(page);
  await pickBundle(page, "RawBlock");
  await openSection(page, "Color");
  await typeInto(field(page, "Accent primary"), "#D00000");
  await card(page, "light", "Allow once").scrollIntoViewIfNeeded();
  await expect.poll(async () => sameColor(await rgbaOf(card(page, "light", "Allow once"), "background-color"), lit("#D00000")), { message: "Allow once turns #D00000" }).toBe(true);
  expect(await check(page, "light", "RawBlock edited")).toEqual([]);
});
