// foundry-8w8 — Kibo's tree nodes and a tag's remove control work from the keyboard (BROWSER PASS).
// Codifies the acceptance criteria of foundry-8w8:
//   BROWSER PASS — id-named spec: Tab reaches each tree node and each tag's remove control; Enter/Space operate them;
//   focus visible.
//   1. Played by hand with the keyboard only.
// In the Registries gallery (decision 20; data-sink="complete" first), light pane, Neutral. The person clicks the Tree
// figure's caption (plain text: it only sets where Tab starts, as a click on a page does) and presses Tab: every node
// the tree shows (design, registry, banner.json, theme.json, DESIGN.md) takes focus in turn, with a visible focus (its
// outline, ring or fill differs from the unfocused node). Enter on "design" folds it (registry is no longer shown), Space
// opens it again. Then from the Tags figure's caption, Tab reaches the remove control of the "Tokens" tag (a control
// named for removing), which shows focus; Enter removes the tag.
// Written 2026-10-04.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { focused, previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const kibo = (page: Page) => previewPane(page, "light").getByRole("group", { name: "Kibo UI items", exact: true });
const figure = (page: Page, name: string) => kibo(page).getByRole("figure", { name: new RegExp(`^${name}\\b`) });
const NODES = ["design", "registry", "banner.json", "theme.json", "DESIGN.md"];

/** What a person sees of focus on an element: outline, ring (box-shadow), fill, border. */
const look = (el: Locator) => el.evaluate((e) => { const cs = getComputedStyle(e); return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} | ${cs.boxShadow} | ${cs.backgroundColor} | ${cs.borderTopColor}`; });
/** The focused element, as a locator. */
const active = (page: Page) => page.locator("*:focus").first();

/** Click the caption's name (not focusable: it sets where Tab starts), then Tab up to `max` times collecting what took focus. */
async function tabFrom(page: Page, caption: Locator, max: number) {
  await caption.click();
  const seen: { text: string; label: string; tag: string }[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    const f = await focused(page);
    seen.push({ text: f.text, label: f.label, tag: f.tag });
  }
  return seen;
}

test("BROWSER PASS: Neutral, light pane: Tab reaches every tree node and the Tokens tag's remove control; Enter/Space operate them; focus is visible", async ({ page }) => {
  test.setTimeout(6 * 60_000);
  await page.goto("/?bundle=neutral&view=registries");
  await waitForSink(page, 5 * 60_000);
  const bad: string[] = [];

  // Tree
  const tree = figure(page, "Tree");
  await tree.scrollIntoViewIfNeeded();
  await expect(tree).toBeVisible();
  const caption = tree.locator("figcaption").getByText("Tree", { exact: true });
  const seen = await tabFrom(page, caption, NODES.length + 2);
  for (const n of NODES) if (!seen.some((s) => s.text === n || s.text.endsWith(n) || s.label === n)) bad.push(`tree: Tab never reached the node "${n}" (focus went to: ${seen.map((s) => s.text || s.label || s.tag).join(" → ")})`);
  // focus visible on the first node, and Enter / Space operate it
  await caption.click();
  await page.keyboard.press("Tab");
  const node = active(page);
  if ((await focused(page)).text.includes("design")) {
    const withFocus = await look(node);
    const registry = tree.getByText("registry", { exact: true });
    const shownBefore = await registry.isVisible();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    if (shownBefore && (await registry.isVisible())) bad.push("tree: Enter on design did not fold it (registry still shown)");
    await page.keyboard.press("Space");
    await page.waitForTimeout(400);
    if (!(await registry.isVisible())) bad.push("tree: Space on design did not open it again");
    const without = await node.evaluate((e) => { (e as HTMLElement).blur(); const cs = getComputedStyle(e); return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} | ${cs.boxShadow} | ${cs.backgroundColor} | ${cs.borderTopColor}`; }).catch(() => "");
    if (withFocus === without) bad.push(`tree: the focused node looks the same as unfocused (${withFocus})`);
  } else bad.push("tree: the first Tab from the caption did not reach the design node");

  // Tags
  const tags = figure(page, "Tags");
  await tags.scrollIntoViewIfNeeded();
  await expect(tags).toBeVisible();
  await expect(tags.getByText("Tokens", { exact: true })).toBeVisible();
  const tcap = tags.locator("figcaption").getByText("Tags", { exact: true });
  await tcap.click();
  let reached = false;
  for (let i = 0; i < 4 && !reached; i++) {
    await page.keyboard.press("Tab");
    const f = await focused(page);
    reached = /remove/i.test(`${f.label} ${f.text}`) && !/select a tag/i.test(f.text);
  }
  if (!reached) bad.push("tags: Tab never reached a remove control for the Tokens tag");
  else {
    const ctl = active(page);
    const withFocus = await look(ctl);
    const unfocused = await ctl.evaluate((e) => { (e as HTMLElement).blur(); const cs = getComputedStyle(e); return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} | ${cs.boxShadow} | ${cs.backgroundColor} | ${cs.borderTopColor}`; });
    if (withFocus === unfocused) bad.push(`tags: the focused remove control looks the same as unfocused (${withFocus})`);
    await tcap.click();
    for (let i = 0; i < 4; i++) { await page.keyboard.press("Tab"); const f = await focused(page); if (/remove/i.test(`${f.label} ${f.text}`) && !/select a tag/i.test(f.text)) break; }
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    if (await tags.getByText("Tokens", { exact: true }).isVisible()) bad.push("tags: Enter on the remove control did not remove the Tokens tag");
  }
  expect(bad).toEqual([]);
});
