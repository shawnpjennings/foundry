// foundry-9nm — the preview stays legible and in place when a drawer narrows it (BROWSER PASS).
// Codifies the acceptance criteria of foundry-9nm:
//   BROWSER PASS — spec for this bead: with each drawer open at 1440, no text in the Pages previews overlaps other
//   text (bounding boxes), and the element at the top of the preview before opening is still in view after.
//   1. Page previews stay legible in a narrow pane (builder's choice: they reflow).
//   2. Opening or closing a drawer keeps the preview's place.
//   3. The preview title is not cut off.  — NOT FIXED at this batch (a later fix): its test is red by design.
//   4. Played by hand at 1440 and 1024.
// The bead's notes add: with no drawer open the Dashboard's stat rows have a gap ("Visitors12,480" touched).
// Written 2026-10-02. Drawers are opened the way a person opens them: Import and Get
// code from the header, Contrast from the footer's summary, Rules from the rail; the preview is moved with its Go to
// bar.
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { fixturePath } from "../helpers/studio";
import { contrastSummary, dropFileOn, headerButton, panel, paneSection, previewMain, previewPane, type Mode } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

type Drawer = "Import" | "Contrast" | "Rules" | "Get Code";
const DRAWERS: Drawer[] = ["Import", "Contrast", "Rules", "Get Code"];
const CLOSE: Record<Drawer, string> = { Import: "Close Import", Contrast: "Close the contrast panel", Rules: "Close the rules panel", "Get Code": "Close Get Code" };

async function open(page: Page, d: Drawer) {
  if (d === "Import") await headerButton(page, "Import").click();
  else if (d === "Get Code") await headerButton(page, "Get code").click();
  else if (d === "Contrast") await contrastSummary(page).click();
  else await page.getByRole("navigation", { name: "Control sections" }).getByRole("button", { name: /^Rules\b/ }).click();
  await expect(panel(page, d)).toBeVisible();
}
async function close(page: Page, d: Drawer) {
  await panel(page, d).getByRole("button", { name: CLOSE[d] }).click();
  await expect(panel(page, d)).toBeHidden();
}
const goTo = (page: Page, section: string) => previewMain(page).getByRole("navigation", { name: "Preview sections" }).getByRole("button", { name: section, exact: true }).click();

/** Remember the element at the top of the light pane's visible part (what the person is looking at). */
const markTop = (page: Page) => previewPane(page, "light").evaluate((pane) => {
  let scroller: HTMLElement | null = pane.parentElement;
  while (scroller && !["auto", "scroll"].includes(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  const s = scroller!.getBoundingClientRect();
  const p = pane.getBoundingClientRect();
  const el = document.elementFromPoint(p.left + Math.min(40, p.width / 4), Math.max(s.top, p.top) + 8)!;
  (window as any).__fdyTop = { el, scroller };
  return (el.textContent ?? "").trim().slice(0, 60) || el.tagName;
});
/** Whether the remembered element is still inside the visible part of the scrolling well. */
const topStillInView = (page: Page) => page.evaluate(() => {
  const { el, scroller } = (window as any).__fdyTop as { el: Element; scroller: HTMLElement };
  if (!el.isConnected) return false;
  const s = scroller.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return r.bottom > s.top && r.top < s.bottom;
});

/** Text pieces of a page preview that overlap each other (text-node boxes of different nodes, ≥ 1px both ways). */
async function overlapsIn(page: Page, mode: Mode, name: string): Promise<string[]> {
  const frame = paneSection(page, mode, "Pages").getByRole("group", { name, exact: true }).locator("xpath=./*[last()]");
  await frame.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  return frame.evaluate((root, label) => {
    const boxes: { t: string; n: number; r: DOMRect }[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    let n = 0;
    while ((node = walker.nextNode())) {
      const t = (node.textContent ?? "").trim();
      const el = node.parentElement!;
      if (!t || el.closest("[aria-hidden='true'], .sr-only, [hidden]")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.opacity === "0") continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      n++;
      for (const r of Array.from(range.getClientRects())) if (r.width > 1 && r.height > 1) boxes.push({ t, n, r });
    }
    const out: string[] = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!, b = boxes[j]!;
      if (a.n === b.n) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w >= 1 && h >= 1) out.push(`${label}: "${a.t}" overlaps "${b.t}"`);
    }
    return out;
  }, `${mode} ${name}`);
}
async function pagesOverlaps(page: Page) {
  await goTo(page, "Pages");
  const out: string[] = [];
  for (const mode of ["light", "dark"] as const) for (const name of ["Dashboard", "Article", "Auth form", "Empty state", "Pricing table"]) out.push(...await overlapsIn(page, mode, name));
  return out;
}

test.describe("foundry-9nm — a narrow pane", () => {
  for (const d of DRAWERS) {
    test(`BROWSER PASS: ${d} open at 1440: the preview keeps its place (opening and closing) and no text in the Pages previews overlaps`, async ({ page }) => {
      await page.goto("/");
      await goTo(page, "Forms");
      await page.waitForTimeout(400);
      const top = await markTop(page);
      await open(page, d);
      await page.waitForTimeout(800); // the drawer's slide and the panes' reflow settle
      expect(await topStillInView(page), `"${top}" is still in view with ${d} open`).toBe(true);
      await close(page, d);
      await page.waitForTimeout(800);
      expect(await topStillInView(page), `"${top}" is still in view after ${d} closes`).toBe(true);
      await open(page, d);
      await page.waitForTimeout(500);
      expect(await pagesOverlaps(page), `text overlaps with ${d} open`).toEqual([]);
    });
  }

  test("notes: with no drawer open the Pages previews have no overlapping text, and the Dashboard's stat rows keep a gap", async ({ page }) => {
    await page.goto("/");
    expect(await pagesOverlaps(page)).toEqual([]);
    const stats = paneSection(page, "light", "Pages").getByRole("group", { name: "Dashboard", exact: true });
    const gaps = await stats.evaluate((root) => {
      const out: string[] = [];
      for (const term of Array.from(root.querySelectorAll("dt"))) {
        const dd = term.nextElementSibling;
        if (!dd || dd.tagName !== "DD") continue;
        const a = term.getBoundingClientRect(), b = dd.getBoundingClientRect();
        const sameLine = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        if (sameLine && b.left - a.right < 4 && a.left - b.right < 4) out.push(`"${term.textContent?.trim()}" touches "${dd.textContent?.trim()}" (gap ${Math.round(b.left - a.right)}px)`);
      }
      return out;
    });
    expect(gaps, "stat rows: term and number keep a gap").toEqual([]);
  });

  // AC 3: red by design until a later fix (WellBar in Studio.tsx, .fc-well__title in chrome.css).
  for (const width of [1440, 1024]) {
    test(`AC 3: the preview title is not cut off with a drawer open (${width}, "VoiceBox (imported)")`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await dropFileOn(headerButton(page, "Import"), "voicebox.DESIGN.md", readFileSync(fixturePath("voicebox.DESIGN.md"), "utf8"));
      const cut = async (what: string) => {
        const pieces = await previewMain(page).locator(".fc-well__title").evaluate((t) =>
          Array.from(t.querySelectorAll("*")).filter((e) => e.children.length === 0 && (e.textContent ?? "").trim())
            .map((e) => ({ text: (e.textContent ?? "").trim(), cut: (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 })));
        return pieces.filter((p) => p.cut).map((p) => `${what}: "${p.text}" is cut`);
      };
      const faults: string[] = [];
      await expect(panel(page, "Import").getByRole("region", { name: "Import report" })).toBeVisible();
      faults.push(...await cut("the import report open"));
      await panel(page, "Import").getByRole("button", { name: "Create bundle", exact: true }).click();
      for (const d of DRAWERS) {
        await open(page, d);
        await page.waitForTimeout(500);
        faults.push(...await cut(`${d} open`));
        await close(page, d);
      }
      expect(faults, "the preview title, read in full").toEqual([]);
    });
  }
});
