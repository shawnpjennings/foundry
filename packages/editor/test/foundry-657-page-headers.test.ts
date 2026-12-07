// foundry-657 — Auth, Empty state and Pricing have the page header; the rail stays on the Dashboard (CODE PASS).
// Codifies the acceptance criteria of foundry-657:
//   [x] the owner picks (a) reword the walk or (b) add the header to Auth, Empty state and Pricing — DECIDED (b), the owner
//       2026-10-03 06:04: header on Auth, Empty state, Pricing; rail on the Dashboard only.
//   CODE PASS — if (b): id-named test asserts a header in each of those three page frames.
// The kitchen sink's Pages (K5) are rendered by the studio, so the test reads the running studio (apps/studio on 5190,
// started if it is not up, as E7's test does) in a headless Chromium: /?bundle=<preset>, both panes, after
// data-sink="complete". In each of the frames foundry-page-auth, -empty and -pricing (CONTRACT § Studio → Pages) there
// is a page header (foundry-page-header, a <header>); no frame but the Dashboard holds the rail (foundry-page-sidebar).
// The browser is read first and closed; then the results are asserted. BROWSER half: e2e/specs/foundry-657-page-headers.spec.ts.
// Written 2026-10-04.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { withPage } from "../../../e2e/helpers/browser.ts";
import { ensureStudio } from "../../../cli/test/helpers/cli.ts";

// Booted in beforeAll, not at module load: a run that loads this file but runs none of its tests (foundry-5jj's
// listing) must not start the studio and leave it on 5190 (foundry-txc).
let studio: { url: string; stop: () => void } = { url: "http://localhost:5190", stop: () => {} };
beforeAll(async () => { studio = await ensureStudio(90_000); }, 120_000);
afterAll(() => studio.stop());

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const FRAMES = ["auth", "empty", "pricing"];

describe("foundry-657 CODE PASS — the page header on Auth, Empty state and Pricing", () => {
  test("each of the three page frames has a page header, both panes, three presets; only the Dashboard has the rail", async () => {
    const read = await withPage(async (page) => {
      const out: { preset: string; mode: string; frame: string; header: boolean; rail: boolean }[] = [];
      for (const preset of PRESETS) {
        await page.goto(`${studio.url}/?bundle=${preset}`);
        await page.waitForFunction(() => ["light", "dark"].every((m) => document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)?.getAttribute("data-sink") === "complete"), null, { timeout: 120_000 });
        out.push(...await page.evaluate((frames) => {
          const rows: { preset: string; mode: string; frame: string; header: boolean; rail: boolean }[] = [];
          for (const mode of ["light", "dark"]) {
            const pane = document.querySelector(`[data-testid="foundry-preview-${mode}"]`);
            for (const f of [...frames, "dashboard", "article"]) {
              const el = pane?.querySelector(`[data-testid="foundry-page-${f}"]`);
              rows.push({ preset: "", mode, frame: f, header: !!el?.querySelector('[data-testid="foundry-page-header"], header'), rail: !!el?.querySelector('[data-testid="foundry-page-sidebar"]') });
            }
          }
          return rows;
        }, FRAMES).then((rows) => rows.map((r) => ({ ...r, preset }))));
      }
      return out;
    });
    const missing = read.filter((r) => FRAMES.includes(r.frame) && !r.header).map((r) => `${r.preset} ${r.mode} ${r.frame}`);
    expect(missing, "page frames without a page header").toEqual([]);
    const rails = read.filter((r) => r.frame !== "dashboard" && r.rail).map((r) => `${r.preset} ${r.mode} ${r.frame}`);
    expect(rails, "page frames other than the Dashboard with the rail").toEqual([]);
    expect(read.filter((r) => r.frame === "dashboard" && !(r.rail && r.header)).map((r) => `${r.preset} ${r.mode}`), "the Dashboard keeps the rail and the header").toEqual([]);
  }, 300_000);
});
