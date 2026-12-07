// W-U7 — rules and icons (walk for U7, foundry-ldf)
// Codifies the acceptance spec § U7 — rules panel and icon library switch (BROWSER PASS: walk
// W-U7), walk text from the walk script § W-U7, one step per sentence.
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The Rules panel opens from the left
// rail's "Rules" item, a rule is typed into "New rule" and added with "Add rule", edited with its "Edit rule N"
// button and deleted with "Delete rule N"; the icon library is the Icons section's "Icon library" buttons
// (e2e/helpers/person.ts).
//
// "Add, edit, delete one" is read as: add a rule, edit the added rule, delete an original rule, so
// the added (edited) rule is still there for the DESIGN.md step. Editing: clicking the rule's Edit
// puts its text in an editable field with the caret in it; the person selects all, types the new
// text and presses Enter.
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { fixturePath } from "../helpers/studio";
import { choice, headerButton, openSection, panel, pickBundle, previewMain, switcher, typeInto } from "../helpers/person";

function fixtureRules(): string[] {
  const md = readFileSync(fixturePath("rawblock.DESIGN.md"), "utf8");
  const section = md.split(/^## Do's and Don'ts\s*$/m)[1].split(/^## /m)[0];
  return section.split("\n").map((l) => /^\d+\.\s+(.*)$/.exec(l.trim())?.[1]).filter((x): x is string => !!x)
    .map((r) => r.replace(/\*\*/g, "").replace(/^(Do|Don't)\s+/, "").trim());
}
const squash = (s: string) => s.replace(/\s+/g, " ").trim();
function dosAndDonts(md: string): string {
  const m = /^##\s+Do['’]s and Don['’]ts\s*$/m.exec(md);
  if (!m) throw new Error("DESIGN.md tab has no \"## Do's and Don'ts\" section");
  const rest = md.slice(m.index + m[0].length);
  const next = /^## /m.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}
const iconClasses = (page: Page) =>
  previewMain(page).locator("[data-foundry-icon]").evaluateAll((els) =>
    els.map((el) => {
      const svg = el.tagName.toLowerCase() === "svg" ? el : el.querySelector("svg");
      return svg ? svg.getAttribute("class") ?? "" : "(no svg)";
    }));

test.describe("W-U7 [network]", () => {
  test("W-U7 rules and icons", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const rulesPanel = panel(page, "Rules");
    const rules = rulesPanel.getByRole("list").first().getByRole("listitem");
    const expected = fixtureRules();
    const added = "Never center body text.";
    const edited = "Never center body text, ever.";

    await test.step('"Load RawBlock: ten rules in order with RULE badges."', async () => {
      await pickBundle(page, "RawBlock");
      await expect(switcher(page)).toContainText("RawBlock");
      await page.getByRole("navigation", { name: "Control sections" }).getByRole("button", { name: /^Rules\b/ }).click();
      await expect(rulesPanel).toBeVisible();
      await expect(rules).toHaveCount(10);
      const texts = (await rules.allTextContents()).map(squash);
      expected.forEach((r, i) => expect(texts[i], `rule ${i + 1}`).toContain(squash(r)));
      for (let i = 0; i < 10; i++) await expect(rules.nth(i).getByText("RULE", { exact: true }), `rule ${i + 1} badge`).toBeVisible();
    });

    await test.step('"Add, edit, delete one."', async () => {
      await typeInto(rulesPanel.getByRole("textbox", { name: "New rule" }), added);
      await rulesPanel.getByRole("button", { name: "Add rule", exact: true }).click();
      await expect(rules).toHaveCount(11);
      const mine = rules.filter({ hasText: added });
      await expect(mine).toHaveCount(1);
      await expect(mine.getByText("RULE", { exact: true })).toBeVisible();

      await mine.getByRole("button", { name: /^Edit rule \d+$/ }).click();
      await page.keyboard.press("ControlOrMeta+A");
      await page.keyboard.type(edited);
      await page.keyboard.press("Enter");
      await expect(rules.filter({ hasText: edited })).toHaveCount(1);

      const last = squash(expected[9]);
      const original = rules.filter({ hasText: last });
      await expect(original).toHaveCount(1);
      await original.getByRole("button", { name: /^Delete rule \d+$/ }).click();
      const ask = page.getByRole("dialog");
      if (await ask.waitFor({ state: "visible", timeout: 1_500 }).then(() => true, () => false)) {
        await ask.getByRole("button").filter({ hasNotText: /^cancel$/i }).last().click();
      }
      await expect(rules.filter({ hasText: last })).toHaveCount(0);
      await expect(rules).toHaveCount(10);
    });

    await test.step('"Open Get Code → DESIGN.md tab: the added rule is under Do\'s and Don\'ts."', async () => {
      await headerButton(page, "Get code").click();
      const drawer = panel(page, "Get Code");
      await expect(drawer).toBeVisible();
      await drawer.getByRole("tab", { name: "DESIGN.md", exact: true }).click();
      const content = drawer.getByRole("tabpanel").getByRole("code").first();
      await expect(content).toBeVisible();
      const section = dosAndDonts(await content.innerText());
      expect(section).toContain(edited);
      expect(section).not.toContain(squash(expected[9]));
    });

    await test.step('"Switch icon libraries three times: icons change."', async () => {
      await openSection(page, "Icons");
      for (const [name, prefix] of [["Phosphor", "ph"], ["Tabler", "tabler"], ["Lucide", "lucide"]] as const) {
        await choice(page, "Icon library", name).click();
        await expect.poll(async () => {
          const cls = await iconClasses(page);
          return cls.length > 0 && cls.every((c) => c.split(/\s+/).includes(`iconify--${prefix}`));
        }, { message: `every preview icon is iconify--${prefix}` }).toBe(true);
      }
    });
  });
});
