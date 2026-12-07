// foundry-fdj — no calendar on the export's proof page carries react-day-picker's data-mode (CODE PASS).
// Codifies the acceptance criteria of foundry-fdj:
//   CODE PASS — cli/test/foundry-3ni-export-proof.test.ts test 1 green for all three presets (no data-mode on the proof
//               page)
//   1. Every installed calendar (core, Origin, Kibo, Tremor) renames react-day-picker's data-mode as the core one does.
// The bead (2026-10-04): E10 test 1 failed for neutral with `div# data-mode` inside #proof-origin-calendar:
// react-day-picker marks its root data-mode="single"; data-mode is the theme's mode attribute, which no element of the
// proof page may carry (CONTRACT § E10). 41ec32f renamed it (data-selection-mode) for the core calendar only.
//
// 2026-10-06. The CODE PASS line names E10's test 1, which checks this among other things
// (fonts, icons, every Foundry attribute) and is run as part of E10 (foundry-3ni); this id-named test checks fdj's own
// part of it, in the same setting: for each preset, the clean scratch project E10 builds (e2e/helpers/scratch.ts
// `buildScratch`: fresh Vite + Tailwind v4, `foundry export`, every registry item installed with the shadcn CLI, the
// proof block mounted), then the proof pages are read and no element on them may carry a `data-mode` attribute:
//   - the proof page (core's calendar, Origin UI's, Kibo UI's calendar and mini calendar, Tremor's calendar), then again
//     with Tremor's date picker opened as a person opens it (its calendar is in a popover);
//   - Origin UI's particle pages for the calendar and date-picker families (`?origin=calendar`, `?origin=date-picker`:
//     the coss particles built on Origin's calendar, drawn whole; the first date picker opened, its calendar being in a
//     popover). Item 1's "every installed calendar".
// Each page must also show react-day-picker roots under the core calendar's name for the attribute
// (`data-selection-mode`, item 1's "as the core one does"), so an empty read means renamed, not absent.
// The pages are read in a child Node process with a hard deadline (e2e/helpers/child-page.ts), not in this process
// (foundry-kg8). Scratch projects and their servers are registered with the watchdog (`reaper`) and removed in afterAll.
// Timeouts as E10's (measured: 369-436 s per preset to build).
// Run on HEAD e1da1b6 at this batch: 3/3 (builds 394-447 s per preset): no element with data-mode on any page; react-day-picker
// roots under data-selection-mode: 3 on the proof page (4 with Tremor's date picker open), 25 on the calendar particles'
// page, 1 with the first date-picker particle open.
// Network: npm registry, the shadcn CLI (pinned in e2e/helpers/scratch.ts), api.iconify.design.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { buildScratch, reaper, type Scratch } from "../../e2e/helpers/scratch.ts";
import { readInChild } from "../../e2e/helpers/child-page.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
type P = (typeof PRESETS)[number];
const MIN = 60_000;
const built: Partial<Record<P, Scratch>> = {};
const watch = reaper("fdj");

/**
 * The pages read: the specimens each must show before it is read, and a date picker a person then opens (its calendar
 * is in a popover) before it is read again.
 */
const PAGES: [label: string, query: string, ids: string[], opener: { label: string; button: string } | null][] = [
  ["proof page", "", ["proof-calendar", "proof-origin-calendar", "proof-kibo-calendar", "proof-kibo-mini-calendar", "proof-tremor-calendar", "proof-tremor-date-picker"], { label: "proof page, Tremor's date picker open", button: "#proof-tremor-date-picker button" }],
  ["Origin UI particles: calendar", "?origin=calendar", ["proof-origin-p-calendar-1"], null],
  ["Origin UI particles: date-picker", "?origin=date-picker", ["proof-origin-p-date-picker-1"], { label: "Origin UI particles: date-picker, the first one open", button: "#proof-origin-p-date-picker-1 button" }],
];
/** Reads that must show react-day-picker roots (calendars on screen): every page but the date-picker family closed. */
const SHOWS_CALENDARS = ["proof page", "proof page, Tremor's date picker open", "Origin UI particles: calendar", "Origin UI particles: date-picker, the first one open"];

/** In the child browser: every element carrying data-mode on each page, named by where it sits. */
const READ = `async (page, { base, pages }) => {
  const read = () => page.evaluate(() => ({
    dataMode: Array.from(document.querySelectorAll("[data-mode]")).map((e) => {
      const at = e.closest('[id^="proof-"]');
      return \`<\${e.tagName.toLowerCase()}\${e.id ? "#" + e.id : ""} data-mode="\${e.getAttribute("data-mode")}"> in #\${at ? at.id : "(no proof id)"}\`;
    }),
    renamed: document.querySelectorAll("[data-selection-mode]").length,
  }));
  const out = {};
  for (const [label, query, ids, opener] of pages) {
    await page.goto(base + "/" + query, { waitUntil: "commit", timeout: 120000 });
    for (const id of ids) await page.locator("#" + id).first().waitFor({ state: "attached", timeout: 180000 });
    await page.waitForTimeout(1000);
    out[label] = await read();
    if (opener) {
      // A date picker, opened as a person opens it: its calendar is in the popover.
      const trigger = page.locator(opener.button).first();
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await page.locator('[role="grid"]').last().waitFor({ state: "visible", timeout: 30000 });
      await page.waitForTimeout(500);
      out[opener.label] = await read();
      await page.keyboard.press("Escape");
    }
  }
  return out;
}`;

function cleanup() {
  for (const p of PRESETS) {
    const s = built[p];
    if (!s) continue;
    try { s.stop(); } catch { /* already gone */ }
    rmSync(s.dir, { recursive: true, force: true });
    delete built[p];
  }
  watch.done();
}

describe("[network] foundry-fdj no data-mode on the export's proof pages", () => {
  beforeAll(async () => {
    for (const p of PRESETS) {
      const t0 = Date.now();
      built[p] = await buildScratch(p, { track: watch.track });
      console.log(`foundry-fdj: ${p} scratch built and served in ${Math.round((Date.now() - t0) / 1000)} s`);
    }
  }, 45 * MIN);

  // Stopping three servers and removing three projects (~1 GB each with node_modules) takes longer than bun's 5 s hook
  // default (batch 8: 8.9 s in the first full run, reported as a failed test).
  afterAll(() => cleanup(), 2 * MIN);

  for (const p of PRESETS) {
    test(`CODE PASS: ${p}: no element carries data-mode on the proof page (Tremor's date picker open) or on Origin UI's calendar and date-picker particle pages`, () => {
      const s = built[p]!;
      const found = readInChild<Record<string, { dataMode: string[]; renamed: number }>>(READ, { base: s.url, pages: PAGES }, { timeoutMs: 10 * MIN });
      for (const [label, r] of Object.entries(found)) console.log(`foundry-fdj: ${p}: ${label}: ${r.dataMode.length} element(s) with data-mode, ${r.renamed} with data-selection-mode`);
      expect(Object.keys(found).sort(), "pages read").toEqual(PAGES.flatMap(([label, , , o]) => (o ? [label, o.label] : [label])).sort());
      // The calendars are on the pages: react-day-picker's roots, under the core calendar's name for the attribute (item 1).
      for (const label of SHOWS_CALENDARS) expect(found[label]!.renamed, `${p}: ${label}: react-day-picker roots carrying data-selection-mode`).toBeGreaterThan(0);
      const hits = Object.entries(found).flatMap(([label, r]) => r.dataMode.map((x) => `${label}: ${x}`));
      expect(hits, `${p}: elements carrying data-mode`).toEqual([]);
    }, 11 * MIN);
  }
});
