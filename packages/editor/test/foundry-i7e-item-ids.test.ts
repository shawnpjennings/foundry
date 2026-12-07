// foundry-i7e — every registry item in the gallery carries a test id naming it (CODE PASS).
// Codifies the acceptance criteria of foundry-i7e:
//   CODE PASS — every Kibo catalog entry renders with foundry-reg-kibo-<name> (or the catalog's chosen scheme) in both
//   panes.
// The catalog's chosen scheme, as built: foundry-kibo-<item> for Kibo UI (the registry item's name: the
// catalog's kibo-calendar is the item calendar), foundry-origin-<name> for coss ui's primitives (the bead's notes:
// "Batch 7's name-by-name test needs one id per item"). Every Kibo entry of @foundry/catalog's `catalog` (kanban joins
// with decision 19, and then is checked too) and every primitive in registries/coss/ui-2026-10-02.txt must render an
// element with its id inside the gallery's Kibo UI / Origin UI group, in both panes. The studio is read in a headless
// Chromium (apps/studio on 5190, started if not up), `?view=registries`, after data-sink="complete"; asserted after the
// browser closes. Written 2026-10-04.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { withPage } from "../../../e2e/helpers/browser.ts";
import { ensureStudio } from "../../../cli/test/helpers/cli.ts";
import { approvedNames } from "../../../e2e/helpers/snapshots.ts";

// Booted in beforeAll, not at module load: a run that loads this file but runs none of its tests (foundry-5jj's
// listing) must not start the studio and leave it on 5190 (foundry-txc).
let studio: { url: string; stop: () => void } = { url: "http://localhost:5190", stop: () => {} };
beforeAll(async () => { studio = await ensureStudio(90_000); }, 120_000);
afterAll(() => studio.stop());

const { catalog } = (await import("../../catalog/src/index.ts")) as { catalog: { name: string; source: string }[] };
const KIBO = catalog.filter((e) => e.source === "kibo").map((e) => e.name.replace(/^kibo-/, ""));
const COSS = approvedNames("coss-ui");

describe("foundry-i7e CODE PASS — one test id per registry item", () => {
  test("every Kibo catalog entry (foundry-kibo-<item>) and every coss primitive (foundry-origin-<name>) has its id in the gallery, both panes", async () => {
    expect(KIBO.length, "Kibo catalog entries").toBeGreaterThanOrEqual(39);
    const found = await withPage(async (page) => {
      await page.goto(`${studio.url}/?bundle=neutral&view=registries`);
      await page.waitForFunction(() => ["light", "dark"].every((m) => document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)?.getAttribute("data-sink") === "complete"), null, { timeout: 300_000 });
      return page.evaluate(() => {
        const out: Record<string, string[]> = {};
        for (const m of ["light", "dark"]) {
          const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)!;
          const group = (t: string) => Array.from(pane.querySelectorAll('[role="group"]')).find((g) => g.getAttribute("aria-label") === `${t} items`);
          out[m] = [group("Kibo UI"), group("Origin UI")].flatMap((g) => Array.from(g?.querySelectorAll("[data-testid]") ?? []).map((e) => e.getAttribute("data-testid")!));
        }
        return out;
      });
    }, { width: 1440, height: 900 });
    const missing: string[] = [];
    for (const m of ["light", "dark"]) {
      const ids = new Set(found[m]);
      for (const k of KIBO) if (!ids.has(`foundry-kibo-${k}`) && !ids.has(`foundry-reg-kibo-${k}`)) missing.push(`${m} Kibo ${k}`);
      for (const c of COSS) if (!ids.has(`foundry-origin-${c}`)) missing.push(`${m} coss ${c}`);
    }
    expect(missing, "items without their test id").toEqual([]);
  }, 400_000);
});
