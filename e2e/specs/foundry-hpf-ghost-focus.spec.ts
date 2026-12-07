// foundry-hpf — RawBlock's ghost button shows keyboard focus (BROWSER PASS).
// Codifies the acceptance criteria of foundry-hpf (filed from decision 10, 2026-10-03: "accept the derived
// cells; RawBlock ghost gets a visible focus later"; no bead carried it):
//   BROWSER PASS — id-named spec: RawBlock: Tab to the live Ghost button in each pane: its focus is visible.
// RawBlock's ghost is borderless (border-style none) and its focus is RawBlock's border-grow, so focus drew nothing
// (INTERACTION_TABLES derived cell, J10). The person clicks the Buttons group's name (plain text: it only sets where Tab
// starts) and presses Tab until the live Ghost button has focus (at most 8 presses). Its focused look must differ from
// its unfocused look by something drawn: an outline (style not none, width ≥ 1px, colour not transparent), a ring
// (box-shadow), or a border that is drawn (style not none, width ≥ 1px, colour not transparent). Both panes (the dark
// pane is RawBlock's undesigned copy of light). Neutral and VoiceBox, which show focus, are the control.
// Written 2026-10-04.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { focused, paneSection, pickBundle, switcher, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const buttons = (page: Page, mode: Mode) => paneSection(page, mode, "Actions").getByRole("group", { name: "Buttons", exact: true });
const ghost = (page: Page, mode: Mode) => buttons(page, mode).getByRole("button", { name: "Ghost", exact: true });

const LOOK = (e: Element) => {
  const cs = getComputedStyle(e);
  return { outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, shadow: cs.boxShadow, border: `${cs.borderTopStyle} ${cs.borderTopWidth} ${cs.borderTopColor}` };
};
const drawn = (l: { outline: string; shadow: string; border: string }) => {
  const visible = (s: string) => !/^none\b/.test(s) && !/\b0px\b/.test(s) && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(s);
  return { outline: visible(l.outline), shadow: l.shadow !== "none", border: visible(l.border) };
};

async function focusLook(page: Page, mode: Mode): Promise<{ reached: boolean; focusedLook: ReturnType<typeof LOOK> | null; restLook: ReturnType<typeof LOOK> }> {
  const g = ghost(page, mode);
  await g.scrollIntoViewIfNeeded();
  await page.mouse.move(1, 1);
  const restLook = await g.evaluate(LOOK);
  await buttons(page, mode).getByRole("heading", { name: "Buttons" }).click();
  let reached = false;
  for (let i = 0; i < 8 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await g.evaluate((e) => e === document.activeElement);
  }
  const focusedLook = reached ? await g.evaluate(LOOK) : null;
  return { reached, focusedLook, restLook };
}

for (const preset of ["RawBlock", "Neutral", "VoiceBox"]) {
  test(`BROWSER PASS: ${preset}: Tab to the live Ghost button in each pane: its focus is visible`, async ({ page }) => {
    await page.goto("/");
    if (preset !== "Neutral") await pickBundle(page, preset);
    await expect(switcher(page)).toContainText(preset);
    await waitForSink(page);
    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) {
      const r = await focusLook(page, mode);
      if (!r.reached) { bad.push(`${mode}: Tab from the Buttons heading never reached the Ghost button (focus: ${JSON.stringify(await focused(page))})`); continue; }
      const f = r.focusedLook!, rest = r.restLook;
      const d = drawn(f), dr = drawn(rest);
      const shows = (d.outline && f.outline !== rest.outline) || (d.shadow && f.shadow !== rest.shadow) || (d.border && (f.border !== rest.border || !dr.border));
      if (!shows) bad.push(`${mode}: focused Ghost draws no focus (focused ${JSON.stringify(f)}; at rest ${JSON.stringify(rest)})`);
    }
    expect(bad).toEqual([]);
  });
}
