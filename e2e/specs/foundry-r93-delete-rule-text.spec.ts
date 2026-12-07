// foundry-r93 — the Delete rule confirmation shows the rule as a person reads it, not its markdown (BROWSER PASS).
// Codifies the acceptance criteria of foundry-r93:
//   BROWSER PASS — id-named spec: Delete rule on a rule starting with **Do** shows the rule without markdown syntax
//   (rendered bold or plain).
//   1. Played by hand: W-U7 delete step.
// RawBlock's rules come from its DESIGN.md (fixtures/design-md/rawblock.DESIGN.md); rule 8 reads "**Do** use uppercase +
// tracking for buttons and labels …". The person opens Rules from the left rail, presses "Delete rule 8" and reads the
// question: its text has no `**`, and "Do use uppercase" reads as words. The prompt is then cancelled (nothing deleted).
// Written 2026-10-04.
import { test, expect } from "@playwright/test";
import { panel, pickBundle, switcher } from "../helpers/person";

test("BROWSER PASS: RawBlock rule 8 (\"**Do** use uppercase …\"): the Delete rule question shows the rule without markdown syntax", async ({ page }) => {
  await page.goto("/");
  await pickBundle(page, "RawBlock");
  await expect(switcher(page)).toContainText("RawBlock");
  await page.getByRole("navigation", { name: "Control sections" }).getByRole("button", { name: /^Rules\b/ }).click();
  const rules = panel(page, "Rules");
  await expect(rules).toBeVisible();
  const rule = rules.getByRole("listitem").filter({ hasText: /use uppercase \+ tracking/ });
  await expect(rule).toHaveCount(1);
  await rule.getByRole("button", { name: /^Delete rule \d+$/ }).click();
  const ask = page.getByRole("dialog");
  await expect(ask, "Delete rule asks first").toBeVisible();
  const text = (await ask.innerText()).replace(/\s+/g, " ");
  expect(text, "the question quotes the rule").toMatch(/use uppercase \+ tracking/);
  expect(text, "no markdown syntax in the question").not.toMatch(/\*\*|__/);
  expect(text, "the rule reads as words: Do use uppercase").toMatch(/\bDo use uppercase\b/);
  await ask.getByRole("button", { name: /^cancel$/i }).click();
  await expect(rules.getByRole("listitem").filter({ hasText: /use uppercase \+ tracking/ })).toHaveCount(1);
});
