// E10 (foundry-3ni) — walk W-export: the export in a clean project (the walk script § W-export).
// Codifies the acceptance spec § E10 BROWSER PASS ("walk W-export completes in the scratch
// project's browser"). "critic report PASS" is the critic's, not a test.
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. On the scratch project's page every
// control is found by its role and words ("Primary", "Disabled", "Filter", "Open dialog", the "Email" field), the
// pointer and the keyboard do the rest, and fixture cells are compared on the element the person drove
// (e2e/helpers/person.ts driveCellOn). The proof page's element ids (CONTRACT.md § E10) are only read: to check every
// component is on the page, including the K2 families the proof page draws since foundry-8fm.
//
// Network: builds the scratch project with e2e/helpers/scratch.ts (CONTRACT.md § E10), one per preset.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { buildScratch, forbiddenAttributes, repoRoot, variantAttributeLeaks, withoutBaseUiState, type Scratch } from "../helpers/scratch";
import { FIXTURE_CELLS } from "../helpers/tables";
import { firstFontFamily, forbiddenAttributesOnPage, PROOF_IDS, tokenFamily } from "../helpers/proof";
import { driveCellOn, hasFocus } from "../helpers/person";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
/** The K2 families on the proof page (foundry-8fm): tabs, list, table, chart, avatar, progress, blockquote, dropdown menu. */
const K2_IDS = ["proof-tabs", "proof-list", "proof-table", "proof-chart", "proof-avatar", "proof-progress", "proof-blockquote", "proof-dropdown-menu-trigger"];

const primary = (page: Page) => page.getByRole("button", { name: "Primary", exact: true });
const disabledButton = (page: Page) => page.getByRole("button", { name: "Disabled", exact: true });
const chip = (page: Page) => page.getByRole("button", { name: "Filter", exact: true });
// 2026-10-11 (foundry-75k): the whole-set proof page also holds Origin UI's email field (same label),
// so the core field is the first textbox named Email (the core section comes first on the page).
const email = (page: Page) => page.getByRole("textbox", { name: "Email", exact: true }).first();
const bg = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);
const cells = (p: string, family: string, state: string) =>
  p === "neutral" ? [] : FIXTURE_CELLS[p as "rawblock" | "voicebox"].filter((c) => c.family === family && c.state === state);

for (const preset of PRESETS) {
  test(`W-export — ${preset}`, async ({ page }) => {
    test.setTimeout(20 * 60_000);
    let s: Scratch | undefined;
    try {
      await test.step("(setup) build the clean scratch project from `foundry export` and the shadcn CLI", async () => {
        s = await buildScratch(preset);
      });
      const bundle = JSON.parse(readFileSync(s!.bundleFile, "utf8"));

      await test.step("Open the scratch project's page. Every component from the kitchen sink is on it", async () => {
        await page.goto(s!.url);
        for (const id of [...PROOF_IDS, ...K2_IDS]) await expect(page.locator(`#${id}`).first(), id).toBeAttached({ timeout: 30_000 });
        for (const id of [...PROOF_IDS, ...K2_IDS].filter((i) => i !== "proof-icon")) await expect(page.locator(`#${id}`).first(), id).toBeVisible();
        for (const name of ["Primary", "Secondary", "Ghost", "Delete", "Disabled", "Filter", "Open dialog", "Theme actions"]) {
          await expect(page.getByRole("button", { name, exact: true }).first(), `the ${name} button`).toBeVisible();
        }
        await expect(email(page)).toBeVisible();
      });

      await test.step("in the preset's look — the headings are in the preset's display font, the icons are from the chosen library", async () => {
        expect(await firstFontFamily(page, "proof-h1")).toBe(tokenFamily(bundle.tokens["font-heading"]));
        const prefix = bundle.icons.library === "none" ? "lucide" : bundle.icons.library;
        await expect(page.locator("#proof-icon")).toBeVisible({ timeout: 90_000 }); // foundry-75k: @iconify/react fetches the icon from api.iconify.design at run time
        expect((await page.locator("#proof-icon").getAttribute("class")) ?? "").toContain(`iconify--${prefix}`);
      });

      await test.step("with nothing of Foundry's chrome around it and no `data-*` attribute on the page", async () => {
        await expect(page.locator(".foundry-chrome")).toHaveCount(0);
        await expect(page.locator('[data-testid^="foundry-"]')).toHaveCount(0);
        // Base UI's own state attributes (data-disabled, data-checked, …) are exempt by name; the same
        // names carrying a Foundry variant value are not (foundry-hh3).
        expect(await forbiddenAttributesOnPage(page, withoutBaseUiState(forbiddenAttributes(preset)))).toEqual([]);
        expect(await variantAttributeLeaks(page, preset)).toEqual([]);
      });

      await test.step("Hover the primary button with a real mouse: it does what the preset says (inverts / turns red / shifts)", async () => {
        await page.mouse.move(1, 1);
        const before = await bg(primary(page));
        await primary(page).hover();
        await expect.poll(() => bg(primary(page))).not.toBe(before);
        for (const c of cells(preset, "button-primary", "hover")) expect(await driveCellOn(primary(page), c)).toEqual([]);
      });

      await test.step("Press and hold: the active state shows", async () => {
        const look = () => primary(page).evaluate((e) => {
          const cs = getComputedStyle(e);
          return `${cs.backgroundColor} | ${cs.color} | ${cs.borderTopWidth}`;
        });
        await page.mouse.move(1, 1);
        await primary(page).hover();
        await page.waitForTimeout(400);
        const hover = await look();
        await page.mouse.down();
        await page.waitForTimeout(400);
        const active = await look();
        await page.mouse.up();
        // every preset's active row differs from its hover row (the interaction tables, button primary)
        expect(active, "the pressed look differs from the hover look").not.toBe(hover);
        for (const c of cells(preset, "button-primary", "active")) expect(await driveCellOn(primary(page), c)).toEqual([]);
      });

      await test.step("Tab through the inputs: the focus style is the preset's", async () => {
        await page.mouse.move(1, 1);
        await page.mouse.click(1, 1);
        let reached = false;
        for (let i = 0; i < 60 && !reached; i++) {
          await page.keyboard.press("Tab");
          reached = await hasFocus(email(page));
        }
        expect(reached, "Tab reaches the Email input").toBe(true);
        const f = await email(page).evaluate((e) => {
          const cs = getComputedStyle(e);
          return { bw: cs.borderTopWidth, shadow: cs.boxShadow, outline: `${cs.outlineStyle} ${cs.outlineWidth}` };
        });
        if (bundle.variants.focus === "border-grow") {
          const heavy = await email(page).evaluate((e) => getComputedStyle(e).getPropertyValue("--bw-heavy").trim());
          expect(Math.round(parseFloat(f.bw))).toBe(Math.round(parseFloat(heavy)));
          expect(f.outline.startsWith("none")).toBe(true);
        } else if (bundle.variants.focus === "double-ring") {
          expect(f.shadow).toContain("0px 0px 0px 2px");
          expect(f.shadow).toContain("0px 0px 0px 4px");
        } else {
          expect(f.outline, "ring: 2px solid outline").toMatch(/^solid 2px/);
        }
      });

      await test.step("The disabled button looks disabled the preset's way", async () => {
        const op = await disabledButton(page).evaluate((e) => getComputedStyle(e).opacity);
        if (bundle.variants.disabled === "muted-fill") {
          expect(op).toBe("1");
          for (const c of cells(preset, "button-primary", "disabled")) expect(await driveCellOn(disabledButton(page), c)).toEqual([]);
        } else {
          expect(op).toBe(String(bundle.tokens["disabled-opacity"] ?? "0.5"));
        }
      });

      await test.step("Select a chip: it stays selected", async () => {
        await page.mouse.move(1, 1);
        const before = await bg(chip(page));
        await chip(page).click();
        await page.mouse.move(1, 1);
        await page.waitForTimeout(400);
        await expect(chip(page), "selected").toHaveAttribute("aria-pressed", "true");
        expect(await bg(chip(page))).not.toBe(before);
        await chip(page).click(); // back to default
        for (const c of cells(preset, "chip-filter", "selected")) expect(await driveCellOn(chip(page), c)).toEqual([]);
      });

      await test.step("Open the dialog: themed", async () => {
        await page.getByRole("button", { name: "Open dialog", exact: true }).click();
        const dlg = page.getByRole("dialog");
        await expect(dlg).toBeVisible();
        const [got, want] = await dlg.evaluate((e) => {
          const probe = document.createElement("span");
          probe.style.color = "var(--popover)";
          e.appendChild(probe);
          const w = getComputedStyle(probe).color;
          probe.remove();
          return [getComputedStyle(e).backgroundColor, w];
        });
        expect(got).toBe(want);
        await page.keyboard.press("Escape");
        await expect(dlg).toBeHidden();
      });

      await test.step("Resize to 1024: nothing breaks", async () => {
        await page.setViewportSize({ width: 1024, height: 900 });
        const overflow = await page.evaluate(() => document.scrollingElement!.scrollWidth - window.innerWidth);
        expect(overflow, "no horizontal overflow at 1024").toBeLessThanOrEqual(0);
        for (const id of PROOF_IDS.filter((i) => i !== "proof-icon")) await expect(page.locator(`#${id}`).first()).toBeVisible();
        await page.setViewportSize({ width: 1440, height: 900 });
      });

      await test.step("Nothing on the page is a color that is not in the bundle", async () => {
        const out = execFileSync("bun", [join(repoRoot, "cli/src/index.ts"), "check", "--url", s!.url, "--bundle", s!.bundleFile, "--json"], { encoding: "utf8", timeout: 300_000 });
        expect(JSON.parse(out).offToken).toEqual([]);
      });

      await test.step("Now read the exported HANDOFF.md as if you were the agent: where the files are, how to install, what each family does in each state, and that you must look in a browser", async () => {
        const h = readFileSync(join(s!.dir, "design", "HANDOFF.md"), "utf8");
        expect(h).toContain("design/registry/");
        expect(h).toMatch(/npx (-y )?shadcn(@[\w.-]+)? add /);
        for (const fam of ["Button", "Input", "Card", "Checkbox", "Chip"]) expect(h, `family ${fam}`).toContain(fam);
        for (const st of ["hover", "active", "focus", "disabled", "selected"]) expect(h.toLowerCase(), `state ${st}`).toContain(st);
        expect(h.toLowerCase()).toContain("browser");
      });
    } finally {
      s?.stop();
      if (s) rmSync(s.dir, { recursive: true, force: true });
    }
  });
}
