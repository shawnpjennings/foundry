// foundry-2k4 — core Select opens inside its pane even with its trigger at the pane's right edge (BROWSER PASS).
// Codifies the acceptance criteria of foundry-2k4:
//   BROWSER PASS — id-named spec: a Select with its trigger at the pane's right edge opens fully inside the pane, both
//   panes, three presets.
// The core Select in the kitchen sink (Forms › Fields, the "Select" field) fills its row: its trigger ends where the
// pane's content ends, at the pane's right edge (24 px of padding inside it), and with Get Code open the panes narrow to
// about 250 px, where an item-aligned popup is wider than the room. The person opens it with a click (both widths) and
// the popup (the list of options, role listbox) must lie inside the pane's box. Both panes, three presets;
// data-sink="complete" first.
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { headerButton, panel, paneRegion, paneSection, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const trigger = (page: Page, mode: Mode) => paneSection(page, mode, "Forms").getByRole("group", { name: "Fields", exact: true }).getByRole("combobox").first();

async function check(page: Page, mode: Mode, where: string): Promise<string[]> {
  const t = trigger(page, mode);
  await t.scrollIntoViewIfNeeded();
  await expect(t, `${where} ${mode}: the Fields select`).toBeVisible();
  const pane = (await paneRegion(page, mode).boundingBox())!;
  const tb = (await t.boundingBox())!;
  // The options are the listbox that appears on the click (the sink shows other listboxes all the time: Command's list;
  // a closed Select keeps its list in the page, with no box).
  await page.evaluate(() => { (window as unknown as { __fdyLists: Element[] }).__fdyLists = Array.from(document.querySelectorAll('[role="listbox"]')).filter((e) => e.getBoundingClientRect().width > 0); });
  await t.click();
  const newList = () => page.evaluate(() => {
    const before = (window as unknown as { __fdyLists: Element[] }).__fdyLists;
    const l = Array.from(document.querySelectorAll('[role="listbox"]')).find((e) => !before.includes(e) && e.getBoundingClientRect().width > 0);
    if (!l) return null;
    const r = l.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await expect.poll(newList, { message: `${where} ${mode}: the options open` }).not.toBeNull();
  await page.waitForTimeout(300);
  const lb = (await newList())!;
  await page.keyboard.press("Escape");
  await expect.poll(newList, { message: "Escape closes the options" }).toBeNull();
  const out: string[] = [];
  const fmt = (b: { x: number; y: number; width: number; height: number }) => `${Math.round(b.x)}-${Math.round(b.x + b.width)}`;
  if (lb.x < pane.x - 1 || lb.x + lb.width > pane.x + pane.width + 1)
    out.push(`${where} ${mode}: options ${fmt(lb)} spill out of the pane ${fmt(pane)} (trigger ${fmt(tb)})`);
  return out;
}

for (const preset of ["neutral", "rawblock", "voicebox"] as const) {
  test(`BROWSER PASS: ${preset}: the Fields select opens inside its pane, both panes, at full width and with Get Code open`, async ({ page }) => {
    await page.goto(`/?bundle=${preset}`);
    await waitForSink(page);
    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) bad.push(...await check(page, mode, "full width"));
    await headerButton(page, "Get code").click();
    await expect(panel(page, "Get Code")).toBeVisible();
    await page.waitForTimeout(600);
    for (const mode of ["light", "dark"] as const) bad.push(...await check(page, mode, "Get Code open"));
    expect(bad).toEqual([]);
  });
}
