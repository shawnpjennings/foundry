// K1 (foundry-7dg) — walk W-K1 (the walk script § "W-K1 / W-K2 / W-K5"), the K1 sentences only.
// Codifies the acceptance spec § K1 (BROWSER PASS: "<id>-walk.spec.ts (W-K1) green").
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. Each family is found in the kitchen
// sink by its role and the words it shows (the "Primary" button, the "Email" field, the "Subscribed" checkbox, …),
// scrolled into view, and the real Primary button is hovered with the mouse and compared to its hover twin in the
// Actions › States row (e2e/helpers/person.ts). Nothing is forced: no attribute is set on any element.
//
// The shared walk text has four sentences. K1 owns the first two. "Open a dialog: it is themed like
// its own mode, not the other" is K2's (phase 5, foundry-uzl-walk), and "In the Pages section: …"
// is K5's (foundry-a5w-walk), so K1's walk does not wait on either.
//
// "Every family appears in every state row" is read for K1 as: every K1 core family (K1's scope
// list) appears in both panes for the active preset. The states rows themselves are K3's (foundry-45t).
import { test, expect, type Locator, type Page } from "@playwright/test";
import { rgbaIn, sameColor } from "../helpers/studio";
import { paneSection, previewPane, primaryButton, statesCell, type Mode } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

/** K1's core families, each as a person finds it in a pane. */
const CORE_FAMILIES: [string, (page: Page, m: Mode) => Locator][] = [
  ["button-primary", (p, m) => primaryButton(p, m)],
  ["button-secondary", (p, m) => buttons(p, m).getByRole("button", { name: "Secondary", exact: true })],
  ["button-ghost", (p, m) => buttons(p, m).getByRole("button", { name: "Ghost", exact: true })],
  ["button-destructive", (p, m) => buttons(p, m).getByRole("button", { name: "Delete", exact: true })],
  ["button-disabled", (p, m) => buttons(p, m).getByRole("button", { name: "Disabled", exact: true })],
  ["card", (p, m) => cards(p, m).locator('[data-slot="card"]').filter({ hasText: "The resting panel." }).first()],
  ["card-elevated", (p, m) => cards(p, m).locator('[data-slot="card"]').filter({ hasText: "Elevated card" }).first()],
  ["input", (p, m) => paneSection(p, m, "Forms").getByRole("textbox", { name: "Email", exact: true })],
  ["textarea", (p, m) => paneSection(p, m, "Forms").getByRole("textbox", { name: "Notes", exact: true })],
  ["select", (p, m) => paneSection(p, m, "Forms").getByRole("group", { name: "Fields" }).getByRole("combobox").first()],
  ["checkbox", (p, m) => paneSection(p, m, "Forms").getByRole("checkbox", { name: "Remember me", exact: true })],
  ["radio", (p, m) => paneSection(p, m, "Forms").getByRole("radio", { name: "Daily", exact: true })],
  ["switch", (p, m) => paneSection(p, m, "Forms").getByRole("switch", { name: "Alerts", exact: true })],
  ["slider", (p, m) => paneSection(p, m, "Forms").getByRole("group", { name: "Volume" }).getByRole("slider").first()],
  ["chip-filter", (p, m) => paneSection(p, m, "Actions").getByRole("group", { name: "Filter chips" }).getByRole("button", { name: "Open", exact: true })],
  ["chip-status", (p, m) => paneSection(p, m, "Status").getByRole("group", { name: "Status chips" }).getByText("Active", { exact: true })],
  ["badge", (p, m) => paneSection(p, m, "Status").getByRole("group", { name: "Badges" }).getByText("New", { exact: true })],
  ["alert", (p, m) => paneSection(p, m, "Status").getByRole("alert").filter({ hasText: "Heads up" }).first()],
  ["tooltip", (p, m) => paneSection(p, m, "Overlays").getByRole("button", { name: "Hover me", exact: true })],
  ["list-item", (p, m) => paneSection(p, m, "Navigation").getByRole("group", { name: "List items" }).getByRole("button", { name: /^Inbox\b/ })],
];
const buttons = (p: Page, m: Mode) => paneSection(p, m, "Actions").getByRole("group", { name: "Buttons", exact: true });
const cards = (p: Page, m: Mode) => paneSection(p, m, "Surfaces").getByRole("group", { name: "Cards", exact: true });

const PROPS = [
  "background-color", "color",
  "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
  "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
];

/** Computed props once they stop changing (transitions settle), ≤ 3 s. */
async function settled(loc: Locator): Promise<Record<string, string>> {
  const read = () => loc.evaluate((el, ps) => {
    const cs = getComputedStyle(el);
    return Object.fromEntries(ps.map((p) => [p, cs.getPropertyValue(p)]));
  }, PROPS);
  let prev = await read();
  const t0 = Date.now();
  while (Date.now() - t0 < 3_000) {
    await loc.page().waitForTimeout(150);
    const cur = await read();
    if (JSON.stringify(cur) === JSON.stringify(prev)) return cur;
    prev = cur;
  }
  return prev;
}

/** Hover the real Primary button with the mouse; compare it to the forced hover twin in Actions › States. */
async function compareToTwin(page: Page, mode: Mode) {
  const real = primaryButton(page, mode);
  const twin = statesCell(page, mode, "Primary", "hover");
  await real.scrollIntoViewIfNeeded();
  await expect(real).toBeVisible();
  await expect(twin).toBeAttached();
  await real.hover();
  const hovered = await settled(real);
  await page.mouse.move(1, 1);
  const forced = await settled(twin);
  const scope = previewPane(page, mode);
  for (const p of PROPS) {
    if (p.endsWith("-width")) {
      expect(Math.round(parseFloat(hovered[p])), `${mode} real hover ${p} vs forced hover twin`).toBe(Math.round(parseFloat(forced[p])));
    } else {
      const a = await rgbaIn(scope, hovered[p]);
      const t = await rgbaIn(scope, forced[p]);
      expect(sameColor(a, t), `${mode} real hover ${p} ${hovered[p]} vs forced hover twin ${forced[p]}`).toBe(true);
    }
  }
}

test("W-K1 — catalog core, played as a person", async ({ page }) => {
  await page.goto("/");

  await test.step('"Scroll the kitchen sink: every family appears in every state row for the active preset, light and dark."', async () => {
    for (const mode of ["light", "dark"] as const) {
      await expect(previewPane(page, mode)).toBeVisible();
      for (const [fam, find] of CORE_FAMILIES) {
        const c = find(page, mode);
        await expect(c, `${mode} pane has ${fam}`).toBeAttached();
        await c.scrollIntoViewIfNeeded();
        await expect(c, `${mode} pane shows ${fam}`).toBeVisible();
      }
    }
  });

  await test.step('"Hover a real button (not the forced one): it behaves like its forced hover twin."', async () => {
    await compareToTwin(page, "light");
    await compareToTwin(page, "dark");
  });
});
