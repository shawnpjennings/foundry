// foundry-ie4 — the Rules panel's new-rule row lines up (BROWSER PASS).
// Codifies the acceptance criteria of foundry-ie4:
//   BROWSER PASS — in the Rules panel the field and ADD RULE share height and top edge (measured), in light and dark
//   chrome; the placeholder has no markdown syntax; no other sheet has a field+button height mismatch.
//   1. Locked foundry-ldf specs stay green: those specs' own runs.
// Written 2026-10-02. The panels are opened as a person opens them (Rules from the
// rail, Import and Get code from the header, Contrast from the footer); a "field+button" pair is a text field and a
// button side by side on one row of a sheet.
import { test, expect, type Page } from "@playwright/test";
import { chromeToggle, contrastSummary, headerButton, panel } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

type Sheet = "Rules" | "Import" | "Contrast" | "Get Code";
async function open(page: Page, s: Sheet) {
  if (s === "Rules") await page.getByRole("navigation", { name: "Control sections" }).getByRole("button", { name: /^Rules\b/ }).click();
  else if (s === "Import") await headerButton(page, "Import").click();
  else if (s === "Get Code") await headerButton(page, "Get code").click();
  else await contrastSummary(page).click();
  await expect(panel(page, s)).toBeVisible();
  await page.waitForTimeout(400); // the slide settles
}

/** Text fields and the buttons beside them on one row of a sheet whose height or top edge differ. */
const mismatches = (page: Page, s: Sheet) => panel(page, s).evaluate((sheet) => {
  const shown = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const fields = Array.from(sheet.querySelectorAll("input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), textarea, select")).filter(shown);
  const buttons = Array.from(sheet.querySelectorAll("button")).filter(shown);
  const out: string[] = [];
  let pairs = 0;
  for (const f of fields) {
    const a = f.getBoundingClientRect();
    for (const b of buttons) {
      const r = b.getBoundingClientRect();
      const overlapY = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
      const gapX = Math.max(r.left - a.right, a.left - r.right);
      if (overlapY < Math.min(a.height, r.height) / 2 || gapX > 24) continue; // not side by side
      pairs++;
      const name = (f.getAttribute("aria-label") ?? (f as HTMLInputElement).labels?.[0]?.textContent ?? f.tagName).trim();
      const bname = (b.getAttribute("aria-label") ?? b.textContent ?? "").trim();
      if (Math.abs(a.height - r.height) > 1 || Math.abs(a.top - r.top) > 1) {
        out.push(`"${name}" (${Math.round(a.top)}px, ${Math.round(a.height)}px tall) beside "${bname}" (${Math.round(r.top)}px, ${Math.round(r.height)}px tall)`);
      }
    }
  }
  return { out, pairs };
});

test.describe("foundry-ie4 — field and button rows", () => {
  for (const chrome of ["light", "dark"] as const) {
    test(`BROWSER PASS: Rules, ${chrome} chrome: the new-rule field and ADD RULE share height and top edge; the placeholder is plain words`, async ({ page }) => {
      await page.goto("/?bundle=rawblock");
      if (chrome === "dark") await chromeToggle(page).click();
      await open(page, "Rules");
      const rules = panel(page, "Rules");
      const fieldBox = (await rules.getByRole("textbox", { name: "New rule" }).boundingBox())!;
      const addBox = (await rules.getByRole("button", { name: "Add rule", exact: true }).boundingBox())!;
      expect(Math.abs(fieldBox.height - addBox.height), `heights: field ${fieldBox.height}, ADD RULE ${addBox.height}`).toBeLessThanOrEqual(1);
      expect(Math.abs(fieldBox.y - addBox.y), `top edges: field ${fieldBox.y}, ADD RULE ${addBox.y}`).toBeLessThanOrEqual(1);
      const placeholder = (await rules.getByRole("textbox", { name: "New rule" }).getAttribute("placeholder")) ?? "";
      expect(placeholder.length, "there is a placeholder").toBeGreaterThan(0);
      expect(placeholder, "no markdown syntax in the placeholder").not.toMatch(/\*\*|__|`|^#|\[[^\]]*\]\(|(^|\s)[*_][^*_\s][^*_]*[*_](\s|$)/);
    });
  }

  test("BROWSER PASS: no other sheet (Import, Contrast, Get Code) has a field beside a button at a different height or top", async ({ page }) => {
    const faults: string[] = [];
    for (const chrome of ["light", "dark"] as const) {
      await page.goto("/?bundle=rawblock");
      if (chrome === "dark") await chromeToggle(page).click();
      for (const s of ["Rules", "Import", "Contrast", "Get Code"] as const) {
        await open(page, s);
        const { out, pairs } = await mismatches(page, s);
        if (s === "Rules") expect(pairs, "the sweep finds the Rules panel's field + ADD RULE pair").toBeGreaterThanOrEqual(1);
        faults.push(...out.map((m) => `${chrome} ${s}: ${m}`));
        await page.keyboard.press("Escape");
        if (await panel(page, s).isVisible()) await panel(page, s).getByRole("button", { name: /^Close/ }).first().click();
        await expect(panel(page, s)).toBeHidden();
      }
    }
    expect(faults).toEqual([]);
  });
});
