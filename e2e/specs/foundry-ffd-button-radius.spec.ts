// foundry-ffd — every catalog Button follows the bundle's radius, whatever slot it renders under (BROWSER PASS).
// Codifies the acceptance criteria of foundry-ffd:
//   BROWSER PASS — e2e/specs/foundry-77j-shadcn-whole-set.spec.ts green (every core component follows the Text, Border,
//   Accent and Radius edit), and an id-named spec: with Radius 13 typed, every catalog Button in the kitchen sink,
//   whatever its data-slot (overlay triggers included), computes border-radius 13px except a button group's inner
//   joins, three presets
//   1. Every slot the catalog Button renders under keeps the Button's resting look (families.css or the Button itself).
// This is the id-named spec; the 77j whole-set spec is its own file (locked, run by its own bead's gate) and is not
// repeated here.
//
// 2026-10-06. Per preset: the studio's kitchen sink (`/?bundle=<preset>`), both panes
// data-sink="complete" (decision 18), then the person opens the Shape controls and types 13 into Radius. Every catalog
// Button in both panes is then read: the catalog Button is the element carrying its family attribute
// (`data-family="button-*"`, packages/catalog/src/components/ui/button.tsx) and its `group/button` class, whatever its
// data-slot (button, dialog-trigger, pagination-link, …: Base UI's `render` gives the trigger's slot to the Button).
// Each of its four corners must compute 13px. A button inside a button group (`data-slot="button-group"`) keeps 13px
// only on the corners that are the group's outer corners (the button's edges on the group's edges); its inner joins are
// not read. Read only: nothing but the Radius field is touched. Failures name the pane, the slot, the family, the
// corner and the button's words.
//
// Run on HEAD e1da1b6 at batch 8: RawBlock passed; Neutral and VoiceBox failed on two ghost Buttons per pane inside an
// input group only (the "Copy" button, data-slot "button", and an input-group-button), which read 5.2px with Radius 13
// (0.4 × the radius: the input group's nested corner). Every overlay trigger the bead names read 13px.
//
// 2026-10-10: decision 26 (2026-10-07): "A Button inside an
// input group keeps shadcn's nested corner (0.4 × radius, 5.2 px at Radius 13) so it reads concentric with its field;
// no product change. The ffd spec names input-group buttons as an exception beside a button group's inner joins."
// So a catalog Button inside an input group (`data-slot="input-group"`) is the named exception: its four corners must
// compute 0.4 × the typed radius (5.2px at 13), not 13px. It is still read (not skipped), so it must follow the Radius
// edit at the nested proportion. Every other catalog Button is read as before. Run on HEAD 8622fab at this batch: all
// three presets pass; each pane has two input-group Buttons (the "Copy" button and an input-group-button), both 5.2px
// on every corner, in every preset (RawBlock included now), and every overlay trigger reads 13px.
import { test, expect, type Page } from "@playwright/test";
import { field, openSection, typeInto } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const RADIUS = "13";
/** decision 26: a Button inside an input group keeps shadcn's nested corner, 0.4 × the radius. */
const NESTED = 0.4;

/**
 * Every catalog Button in both panes whose corners (outer ones, for a button group's buttons) are not 13px; a Button
 * inside an input group must read 0.4 × 13 instead (decision 26). `nested` counts those, the named exception.
 */
async function offRadius(page: Page): Promise<{ count: number; nested: number; bad: string[] }> {
  return page.evaluate(({ want, nestedPx }) => {
    const bad: string[] = [];
    let count = 0;
    let nested = 0;
    const near = (a: number, b: number) => Math.abs(a - b) <= 1;
    for (const m of ["light", "dark"]) {
      const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
      if (!pane) { bad.push(`no ${m} pane`); continue; }
      for (const el of Array.from(pane.querySelectorAll('[data-family^="button-"]'))) {
        if (!el.classList.contains("group/button")) continue; // the catalog Button's own class
        count++;
        const cs = getComputedStyle(el);
        const corners: Record<string, string> = {
          "top-left": cs.borderTopLeftRadius, "top-right": cs.borderTopRightRadius,
          "bottom-right": cs.borderBottomRightRadius, "bottom-left": cs.borderBottomLeftRadius,
        };
        let read = Object.keys(corners);
        const group = el.closest('[data-slot="button-group"]');
        const inputGroup = el.closest('[data-slot="input-group"]');
        if (group) {
          // Only the group's outer corners: the button's edges that lie on the group's edges.
          const r = el.getBoundingClientRect(), g = group.getBoundingClientRect();
          const top = near(r.top, g.top), bottom = near(r.bottom, g.bottom), left = near(r.left, g.left), right = near(r.right, g.right);
          read = read.filter((c) => (c.startsWith("top") ? top : bottom) && (c.endsWith("left") ? left : right));
        }
        if (inputGroup) nested++;
        for (const c of read) {
          // Decision 26: inside an input group, the nested corner (0.4 × radius) on every corner; elsewhere the radius.
          const ok = inputGroup ? Math.abs(parseFloat(corners[c]!) - nestedPx) <= 0.05 && corners[c]!.endsWith("px") : corners[c] === want;
          if (!ok) {
            const words = ((el.textContent ?? "").trim() || el.getAttribute("aria-label") || "").slice(0, 30);
            bad.push(`${m}: <${el.tagName.toLowerCase()} data-slot="${el.getAttribute("data-slot")}" data-family="${el.getAttribute("data-family")}">${words ? ` "${words}"` : ""}${group ? " (in a button group)" : ""}${inputGroup ? ` (in an input group: wants ${nestedPx}px)` : ""}: ${c} ${corners[c]}`);
          }
        }
      }
    }
    return { count, nested, bad };
  }, { want: `${RADIUS}px`, nestedPx: Math.round(NESTED * Number(RADIUS) * 100) / 100 });
}

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: with Radius ${RADIUS} typed, every catalog Button in the kitchen sink computes ${RADIUS}px corners, whatever its slot (a button group's inner joins aside; inside an input group, the nested ${NESTED} × radius, decision 26), both panes`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await page.goto(`/?bundle=${preset}`);
    await waitForSink(page, 3 * 60_000);
    await openSection(page, "Shape");
    await typeInto(field(page, "Radius radius"), RADIUS, { enter: true });
    // The edit lands in both panes (radius is a shared token); wait until the sink's primary button shows it.
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.querySelector('[data-foundry-theme][data-mode="dark"] [data-family="button-primary"]')!).borderTopLeftRadius), { timeout: 10_000 })
      .toBe(`${RADIUS}px`);
    const { count, nested, bad } = await offRadius(page);
    console.log(`foundry-ffd: ${preset}: ${count} catalog Buttons read (${nested} inside an input group, read against ${NESTED} × ${RADIUS}), ${bad.length} corners off`);
    expect(count, "catalog Buttons in the two panes").toBeGreaterThan(0);
    expect(bad, `${preset}: catalog Buttons whose corners are not ${RADIUS}px (or ${NESTED} × ${RADIUS} inside an input group) after typing Radius ${RADIUS}`).toEqual([]);
  });
}
