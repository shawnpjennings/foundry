// U2 — controls panel (foundry-1i8): walk W-U2 — controls
// Codifies the walk script § W-U2 (named by the acceptance spec § U2 BROWSER PASS).
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. Sections are opened by clicking their
// headers, fields are found by the label and key written beside them ("Canvas background"), values are typed with
// key presses and the radius slider is dragged with the mouse (e2e/helpers/person.ts). A control is a row of the
// panel: its label, its key, its tier badge (TOKEN or VARIANT) and its reset ("Reset <Label> to the bundle's value").
//
// Walk text: "With Neutral loaded: every control section expands and collapses by its header. Each
// control has a visible tier badge. Type a hex into Canvas: preview changes, dirty flag shows. Drag
// radius: the primary button's corners follow live. Pick "Archivo Black" for heading: the type
// specimen's H1 is in it within two seconds. Switch icon library to none: decorative icons vanish,
// the checkbox's check and the select's chevron stay. Type `#12` into a hex field: the field shows
// invalid and nothing changes; finish it to `#123456` and it applies. Every control has a reset
// affordance. The Custom tokens section is empty for a preset. Block Google Fonts (dev tools
// offline) and pick a font: a warning appears beside the control and the specimen falls back. There
// is no undo control, and the walk expects none."
//
// The Archivo Black step needs Google Fonts. Offline, that step records a "network-skipped offline"
// annotation and asserts nothing, matching U2 AC 6.
import { test, expect, type Page } from "@playwright/test";
import { rgbaIn, lit, sameColor, styleProp, firstFamily } from "../helpers/studio";
import {
  choice, controlRow, controls, field, openSection, paneSection, paneVar, previewPane, primaryButton, resetButtons,
  sectionToggle, sectionToggles, switcher, typeInto, unsavedFlag,
} from "../helpers/person";

const SECTIONS = ["Color", "Type", "Shape", "Space", "Elevation", "Behavior", "Icons", "Sidebar", "Header"];

const visibleResets = (page: Page) => resetButtons(page).filter({ visible: true }).count();
/** The number a section's header says it holds ("Color 45 controls" → 45). */
const declared = async (page: Page, section: string) => Number(/(\d+)\s*$/.exec(await sectionToggle(page, section).innerText())?.[1] ?? NaN);
const specimenH1 = (page: Page) => paneSection(page, "light", "Type specimen").getByText("Themes you can take with you", { exact: true });

async function openAll(page: Page) {
  for (const s of SECTIONS) await openSection(page, s);
}

/**
 * Every control row, with what a person sees in it, read in one pass over the panel: a row is the element the studio
 * draws around one control (class fc-control, read only), found from its reset ("Reset <Label> to the bundle's
 * value"); its tier badge is the TOKEN or VARIANT word inside it. `orphanBadges` counts visible badges that sit in no
 * such row (a control without a reset).
 */
async function rows(page: Page) {
  return controls(page).evaluate((panelEl) => {
    const shown = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const resets = Array.from(panelEl.querySelectorAll("button")).filter((b) => /^Reset .+ to the bundle's value$/.test(b.getAttribute("aria-label") ?? ""));
    const rowOf = (r: Element) => r.closest(".fc-control") ?? r;
    const isBadge = (e: Element) => e.children.length === 0 && /^(token|variant)$/i.test((e.textContent ?? "").trim());
    const rowsOut = resets.map((r) => {
      const row = rowOf(r);
      const badges = Array.from(row.querySelectorAll("*")).filter(isBadge);
      return { reset: r.getAttribute("aria-label") ?? "", badges: badges.length, badgeVisible: badges.length > 0 && shown(badges[0]), resetVisible: shown(r) };
    });
    const rowEls = resets.map(rowOf);
    const orphanBadges = Array.from(panelEl.querySelectorAll("*")).filter((e) => isBadge(e) && shown(e) && !rowEls.some((row) => row.contains(e))).length;
    const visibleBadges = Array.from(panelEl.querySelectorAll("*")).filter((e) => isBadge(e) && shown(e)).length;
    return { rows: rowsOut, orphanBadges, visibleBadges };
  });
}

async function googleFontsReachable(): Promise<boolean> {
  try { return (await fetch("https://fonts.googleapis.com/css2?family=Archivo+Black", { signal: AbortSignal.timeout(5_000) })).ok; } catch { return false; }
}

test("W-U2 — controls", async ({ page }) => {
  // 2026-10-11 (foundry-apt): the walk takes ~33 s on an idle host and timed out at 32 s under load ~4
  // against Playwright's 30 s default; sized to about four times the idle run.
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const online = await googleFontsReachable();
  await page.goto("/");
  await expect(controls(page)).toBeVisible();

  await test.step("With Neutral loaded: every control section expands and collapses by its header.", async () => {
    await expect(switcher(page)).toContainText("Neutral");
    const toggles = sectionToggles(page);
    expect(await toggles.count(), "a header per section").toBeGreaterThanOrEqual(SECTIONS.length);
    for (const s of [...SECTIONS, "Custom tokens"]) {
      const t = sectionToggle(page, s);
      await t.scrollIntoViewIfNeeded();
      const start = (await t.getAttribute("aria-expanded")) === "true";
      const n = await declared(page, s);
      const shown0 = await visibleResets(page);
      await t.click();
      await expect(t, `${s} ${start ? "collapses" : "expands"} by its header`).toHaveAttribute("aria-expanded", String(!start));
      await expect.poll(() => visibleResets(page), { message: `${s}: its ${n} controls ${start ? "hide" : "show"}` }).toBe(shown0 + (start ? -n : n));
      await t.click();
      await expect(t, `${s} ${start ? "expands" : "collapses"} again`).toHaveAttribute("aria-expanded", String(start));
      await expect.poll(() => visibleResets(page), { message: `${s}: back as it was` }).toBe(shown0);
    }
  });

  await test.step("Each control has a visible tier badge.", async () => {
    await openAll(page);
    const { rows: all, visibleBadges } = await rows(page);
    expect(all.length, "controls seen").toBeGreaterThanOrEqual(20);
    expect(all.filter((r) => r.badges !== 1 || !r.badgeVisible).map((r) => r.reset), "controls without exactly one visible tier badge").toEqual([]);
    expect(visibleBadges, "one badge per control").toBe(all.length);
  });

  await test.step("Type a hex into Canvas: preview changes, dirty flag shows.", async () => {
    const before = await paneVar(page, "light", "--background");
    await typeInto(field(page, "Canvas background"), "#123456");
    await expect.poll(async () => sameColor(await rgbaIn(previewPane(page, "light"), "var(--background)"), lit("#123456")), { message: "preview canvas is #123456" }).toBe(true);
    expect(await paneVar(page, "light", "--background")).not.toBe(before);
    await expect(unsavedFlag(page)).toBeVisible();
  });

  await test.step("Drag radius: the primary button's corners follow live.", async () => {
    await openSection(page, "Shape");
    const slider = controls(page).getByRole("slider", { name: /^Radius\b/ });
    await slider.scrollIntoViewIfNeeded();
    await expect(slider).toBeVisible();
    const btn = primaryButton(page, "light");
    const before = await styleProp(btn, "border-radius");
    const track = (await slider.boundingBox())!;
    const [value, min, max] = await slider.evaluate((e) => {
      const s = e as HTMLInputElement;
      return [Number(s.value ?? e.getAttribute("aria-valuenow")), Number(s.min || e.getAttribute("aria-valuemin") || 0), Number(s.max || e.getAttribute("aria-valuemax") || 100)];
    });
    // The thumb sits at the value's place along the track; the person grabs it there.
    const x0 = track.x + 8 + ((value - min) / (max - min || 1)) * (track.width - 16), y0 = track.y + track.height / 2;
    // Drag toward the far side of the track so the value surely changes.
    const x1 = x0 < track.x + track.width / 2 ? track.x + track.width * 0.9 : track.x + track.width * 0.1;
    await page.mouse.move(x0, y0);
    await page.mouse.down();
    await page.mouse.move(x1, y0, { steps: 12 });
    // Live: the corners have followed while the button is still held.
    await expect.poll(() => styleProp(btn, "border-radius"), { message: "primary button radius follows the drag", timeout: 2_000 }).not.toBe(before);
    await page.mouse.up();
  });

  await test.step('Pick "Archivo Black" for heading: the type specimen\'s H1 is in it within two seconds.', async () => {
    if (!online) { test.info().annotations.push({ type: "skip-step", description: "network-skipped offline" }); return; }
    await openSection(page, "Type");
    await typeInto(field(page, "Heading font font-heading"), "Archivo Black", { enter: true });
    await expect.poll(async () => {
      const first = firstFamily(await styleProp(specimenH1(page), "font-family"));
      const loaded = await page.evaluate(() => Array.from(document.fonts as unknown as Iterable<FontFace>).some((f) => f.family.replace(/["']/g, "") === "Archivo Black" && f.status === "loaded"));
      return first === "Archivo Black" && loaded;
    }, { message: "specimen H1 renders in Archivo Black", timeout: 2_000 }).toBe(true);
  });

  await test.step("Switch icon library to none: decorative icons vanish, the checkbox's check and the select's chevron stay.", async () => {
    const p = previewPane(page, "light");
    const decorative = p.locator('[data-foundry-icon="decorative"]').filter({ visible: true });
    const forms = paneSection(page, "light", "Forms");
    const check = forms.getByRole("checkbox", { name: "Subscribed", exact: true }).locator('[data-foundry-icon="functional"]').filter({ visible: true });
    const chevron = forms.getByRole("combobox").first().locator('[data-foundry-icon="functional"]').filter({ visible: true });
    expect(await decorative.count(), "decorative icons before").toBeGreaterThan(0);
    await expect(check.first(), "checkbox check before").toBeVisible();
    await expect(chevron.first(), "select chevron before").toBeVisible();
    await openSection(page, "Icons");
    await choice(page, "Icon library", "None").click();
    await expect.poll(() => decorative.count(), { message: "decorative icons vanish" }).toBe(0);
    await expect(check.first(), "checkbox check stays").toBeVisible();
    await expect(chevron.first(), "select chevron stays").toBeVisible();
  });

  await test.step("Type `#12` into a hex field: the field shows invalid and nothing changes; finish it to `#123456` and it applies.", async () => {
    const panelHex = field(page, "Panel card");
    const row = controlRow(panelHex);
    const before = await paneVar(page, "light", "--card");
    await typeInto(panelHex, "#12");
    await expect(panelHex, "the field is marked invalid").toHaveAttribute("aria-invalid", "true");
    await expect(row.getByText(/^Invalid$/i), "and says so").toBeVisible();
    expect(await paneVar(page, "light", "--card"), "nothing changes").toBe(before);
    await panelHex.click();
    await page.keyboard.press("End");
    await page.keyboard.type("3456");
    await expect.poll(async () => sameColor(await rgbaIn(previewPane(page, "light"), "var(--card)"), lit("#123456")), { message: "#123456 applies" }).toBe(true);
    await expect(row.getByText(/^Invalid$/i)).toBeHidden();
  });

  await test.step("Every control has a reset affordance.", async () => {
    await openAll(page);
    const { rows: all, orphanBadges } = await rows(page);
    expect(all.length).toBeGreaterThanOrEqual(20);
    expect(all.filter((r) => !r.resetVisible).map((r) => r.reset), "resets not visible").toEqual([]);
    expect(orphanBadges, "controls (tier badges) with no reset in their row").toBe(0);
    let total = 0;
    for (const s of SECTIONS) total += await declared(page, s);
    expect(all.length, "one reset per control the section headers count").toBe(total);
  });

  await test.step("The Custom tokens section is empty for a preset.", async () => {
    await openSection(page, "Custom tokens");
    expect(await declared(page, "Custom tokens")).toBe(0);
    await expect(controls(page).getByText(/^No custom tokens\./)).toBeVisible();
  });

  await test.step("Block Google Fonts (dev tools offline) and pick a font: a warning appears beside the control and the specimen falls back.", async () => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await openSection(page, "Type");
    const heading = field(page, "Heading font font-heading");
    await typeInto(heading, "Space Grotesk", { enter: true });
    await expect(controlRow(heading).getByText(/did not load/i), "warning beside the font control").toBeVisible({ timeout: 10_000 });
    const ff = (await styleProp(specimenH1(page), "font-family")).toLowerCase();
    expect(ff, "specimen falls back").not.toContain("space grotesk");
    expect(ff.trim()).not.toBe("");
    await page.unroute(/fonts\.(googleapis|gstatic)\.com/);
  });

  await test.step("There is no undo control, and the walk expects none.", async () => {
    await expect(page.getByRole("button", { name: /undo/i })).toHaveCount(0);
    await expect(page.getByText(/^undo$/i)).toHaveCount(0);
  });
});
