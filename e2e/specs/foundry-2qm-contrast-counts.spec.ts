// foundry-2qm — contrast numbers on one screen agree, or say what they count (BROWSER PASS).
// Codifies the acceptance criteria of foundry-2qm:
//   BROWSER PASS — spec for this bead reads the three numbers for each preset and for an edited bundle and finds
//   them equal, or labelled with what each counts.
//   1. One headline number, the same in the footer and the panel header.
//   2. A section badge says what it counts (for example '6 in this mode').
//   3. Played by hand: W-U6 as written.
// The three numbers: the footer's summary, the panel header's headline, and the section badges. The footer and the
// panel header must be equal; a badge must be labelled (its visible words and its accessible name say what it
// counts), and what it says must be true: a colour section's badge equals the flags shown in that section, the
// Behavior badge equals the panel's failing state rows.
// Written 2026-10-02.
import { test, expect, type Page } from "@playwright/test";
import { contrastSummary, controls, field, footerFailing, openSection, panel, pickBundle, sectionToggle, typeInto } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

/** A section's badge: the button in its header that is not the toggle. */
const badge = (page: Page, section: string) =>
  controls(page).getByRole("heading", { level: 3 })
    .filter({ has: page.getByRole("button", { name: new RegExp(`^${section} \\d+ controls?$`) }) })
    .getByRole("button", { name: /fails? contrast/i });

/** Flags shown inside a section (its body is the region its header controls). */
async function flagsIn(page: Page, section: string): Promise<number> {
  await openSection(page, section);
  const id = await sectionToggle(page, section).getAttribute("aria-controls");
  expect(id, `${section}'s header names the part it opens`).toBeTruthy();
  return page.locator(`[id="${id}"]`).getByRole("button", { name: / fails contrast( in [^:]+)?: / }).count();
}

async function threeNumbers(page: Page, what: string) {
  const footer = await footerFailing(page);
  await contrastSummary(page).click();
  const p = panel(page, "Contrast");
  await expect(p).toBeVisible();
  const headline = p.getByText(/^\d+\s*pairs? failing/).first();
  await expect(headline).toBeVisible();
  const head = Number(/^(\d+)/.exec((await headline.innerText()).trim())![1]);
  expect(head, `${what}: the panel's headline = the footer`).toBe(footer);
  await expect(contrastSummary(page)).toHaveAccessibleName(new RegExp(`^${footer} colour pairs? failing contrast`));
  const statesHead = p.getByRole("region", { name: /^States/ }).getByRole("heading").first();
  const statesFailing = Number(/(\d+) failing/i.exec(await statesHead.innerText())?.[1] ?? "NaN");
  await p.getByRole("button", { name: "Close the contrast panel" }).click();

  for (const section of ["Color", "Sidebar", "Header"]) {
    const b = badge(page, section);
    const flags = await flagsIn(page, section);
    if (!(await b.count())) { expect(flags, `${what}: ${section} has no badge, so no flags`).toBe(0); continue; }
    const shown = (await b.innerText()).replace(/\s+/g, " ").trim();
    expect(shown, `${what}: ${section}'s badge says what it counts ("N in light/dark")`).toMatch(/^\d+ in (light|dark)$/i);
    await expect(b, `${what}: ${section}'s badge's name says what it counts`).toHaveAccessibleName(/colours? in this section fails? contrast in (light|dark)/i);
    expect(Number(/^(\d+)/.exec(shown)![1]), `${what}: ${section}'s badge = the flags it points at`).toBe(flags);
  }
  const behavior = badge(page, "Behavior");
  if (await behavior.count()) {
    const shown = (await behavior.innerText()).replace(/\s+/g, " ").trim();
    expect(shown, `${what}: Behavior's badge says it counts states`).toMatch(/^\d+ states?$/i);
    await expect(behavior, `${what}: Behavior's badge's name`).toHaveAccessibleName(/state rows? fails? contrast/i);
    expect(Number(/^(\d+)/.exec(shown)![1]), `${what}: Behavior's badge = the panel's failing state rows`).toBe(statesFailing);
  } else {
    expect(statesFailing, `${what}: no Behavior badge, so no failing state rows`).toBe(0);
  }
}

test.describe("foundry-2qm — one headline, labelled badges", () => {
  for (const preset of ["Neutral", "RawBlock", "VoiceBox"]) {
    test(`BROWSER PASS: ${preset}: footer = panel header; every badge labelled and true`, async ({ page }) => {
      await page.goto("/");
      if (preset !== "Neutral") await pickBundle(page, preset);
      await threeNumbers(page, preset);
    });
  }

  test("BROWSER PASS: an edited bundle (VoiceBox, Canvas #123456, dark designed): footer = panel header; badges labelled and true", async ({ page }) => {
    await page.goto("/?bundle=voicebox");
    await typeInto(field(page, "Canvas background"), "#123456");
    await threeNumbers(page, "VoiceBox edited (light)");
    await controls(page).getByRole("group", { name: "Editing mode" }).getByRole("button", { name: "Dark", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: /^Design dark$/ }).click();
    await threeNumbers(page, "VoiceBox edited (dark designed)");
  });
});
