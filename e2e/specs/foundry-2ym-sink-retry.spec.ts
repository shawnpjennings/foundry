// foundry-2ym — a deferred specimen module that fails to load is retried, then the page reloads at most twice; the sink
// completes either way, never with a missing item read as whole (CODE PASS and BROWSER PASS).
// Codifies the acceptance criteria of foundry-2ym:
//   CODE PASS — id-named test: a specimen module whose first import rejects (network error) is retried and its items
//               mount; data-sink reads complete only after they do; a module that fails every retry still shows its
//               'did not load' hint and the sink still completes (no hang)
//   BROWSER PASS — id-named spec: with the first request for one deferred specimen chunk aborted (page.route abort, as
//               ERR_NETWORK_CHANGED does), the gallery reaches data-sink=complete with that item present in both panes
//   1. Retries are bounded (count and delay named in the code) so a truly missing module cannot hold the sink at
//      loading forever.
// One spec for both lines (the gate runs the Playwright spec for a bead with a BROWSER PASS line). Item 1 is tested
// through the bounds the code names: packages/editor/src/preview/sections/later.tsx's `LOAD_RETRY_DELAYS_MS` (its
// length is the retry count) and `MAX_SINK_RELOADS`, read from the source, are what the counts below must equal.
//
// 2026-10-10. The fix is 11244c7 (later.tsx): a failed specimen import is retried under a
// fresh query (Chromium replays a failed import from its module map without a request), then, when a dependency was cut
// off, the page reloads, at most MAX_SINK_RELOADS times (sessionStorage `foundry-sink-reload`, cleared on a clean
// complete). The network error is made the way the probes made it (2026-10-08): `page.route` aborts the request,
// as net::ERR_NETWORK_CHANGED does. The gallery is VoiceBox's (`?bundle=voicebox&view=registries`, where o9z's flake was
// seen); the deferred module is Kibo UI's specimen module (kibo-specimens.tsx, every Kibo item beyond K4's) and its
// dependency the catalog's Kibo choicebox (components/kibo-ui/choicebox/index.tsx, imported only by that module). The
// item read is the Choicebox figure (caption `@kibo-ui/choicebox`) in the "Kibo UI items" group, and its radio group
// "Where to look" (packages/editor/src/preview/sections/kibo-specimens.tsx). Cases, each in a fresh browser context:
//   A. the module's first request aborted → retried under a fresh query, items mount, one page load, no hint;
//   B. the dependency's first request aborted → the module stays failed under any query → one reload, then whole;
//   C. the dependency always aborted → 1 + MAX_SINK_RELOADS loads, then no more: the sink completes with Kibo's
//      "did not load" hints (no loop, no hang);
//   D. the module always aborted → each load asks for it 1 + retries times, 1 + MAX_SINK_RELOADS loads, then the
//      hints and a complete sink (the CODE PASS line's "a module that fails every retry").
// "Complete only after they do" is read atomically: the moment both panes first read data-sink="complete", the same
// in-page check reads the Choicebox figure. "No loop": after complete, nothing reloads for longer than the retries take.
// Measured on HEAD 8622fab at this batch.
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { previewPane } from "../helpers/person";
import { repoRoot } from "../helpers/studio";

const LATER = readFileSync(join(repoRoot, "packages", "editor", "src", "preview", "sections", "later.tsx"), "utf8");
/** The retry delays the code names (item 1): their count is the number of retries. */
const RETRY_DELAYS = (/export const LOAD_RETRY_DELAYS_MS[^=]*=\s*\[([^\]]*)\]/.exec(LATER)?.[1] ?? "")
  .split(",").map((x) => Number(x.trim().replace(/_/g, ""))).filter((x) => Number.isFinite(x) && x > 0);
/** The reload bound the code names (item 1). */
const MAX_RELOADS = Number(/export const MAX_SINK_RELOADS\s*=\s*(\d+)/.exec(LATER)?.[1] ?? NaN);

const MODULE = /kibo-specimens\.tsx/;
const DEPENDENCY = /kibo-ui\/choicebox\/index\.tsx/;
const ITEM = "@kibo-ui/choicebox";
const GROUP = "Kibo UI items";

interface Watch { loads: number; requests: number[]; aborted: number; retryUrls: string[] }

/** Count main-frame loads and, per load, the requests matching `pattern`; abort them as `abort` says. */
async function watch(page: Page, pattern: RegExp, abort: "first" | "always"): Promise<Watch> {
  const w: Watch = { loads: 0, requests: [], aborted: 0, retryUrls: [] };
  page.on("request", (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) {
      w.loads++;
      w.requests.push(0);
    }
    if (pattern.test(r.url())) {
      w.requests[w.requests.length - 1] = (w.requests[w.requests.length - 1] ?? 0) + 1;
      if (/[?&]foundry-retry=/.test(r.url())) w.retryUrls.push(r.url());
    }
  });
  let seen = 0;
  await page.route(pattern, (route) => {
    seen++;
    if (abort === "always" || seen === 1) {
      w.aborted++;
      return route.abort();
    }
    return route.continue();
  });
  return w;
}

interface Snapshot { light: PaneRead; dark: PaneRead }
interface PaneRead { item: boolean; itemHint: string; hints: number }

/**
 * Wait for both panes to read data-sink="complete" (across reloads) and, in the same in-page check, read the Choicebox
 * figure: its radio group present, any "did not load" hint in it, and the Kibo group's hint count.
 */
async function completeSnapshot(page: Page, timeoutMs: number): Promise<Snapshot> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    try {
      const h = await page.waitForFunction(
        ([item, group]) => {
          const read = (m: string) => {
            const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
            return pane && pane.getAttribute("data-sink") === "complete" ? pane : null;
          };
          const panes = { light: read("light"), dark: read("dark") };
          if (!panes.light || !panes.dark) return false;
          const out: Record<string, { item: boolean; itemHint: string; hints: number }> = {};
          for (const [m, pane] of Object.entries(panes)) {
            const g = Array.from(pane!.querySelectorAll('[role="group"]')).find((x) => x.getAttribute("aria-label") === group);
            const fig = g ? Array.from(g.querySelectorAll("figure")).find((f) => (f.querySelector("figcaption code")?.textContent ?? "").trim() === item) : undefined;
            const hint = (el: Element | undefined) => Array.from(el?.querySelectorAll("p") ?? []).filter((p) => /did not load/.test(p.textContent ?? ""));
            out[m] = {
              item: !!fig?.querySelector('[role="radiogroup"][aria-label="Where to look"]'),
              itemHint: (hint(fig)[0]?.textContent ?? "").slice(0, 160),
              hints: hint(g).length,
            };
          }
          return out;
        },
        [ITEM, GROUP] as const,
        { timeout: Math.max(1_000, deadline - Date.now()), polling: 100 },
      );
      return (await h.jsonValue()) as unknown as Snapshot;
    } catch (e) {
      // A reload destroys the page's context mid-wait: wait again in the new one.
      if (Date.now() > deadline || !/context was destroyed|navigat|frame (was|got) detached/i.test(String(e))) throw e;
      await page.waitForLoadState("domcontentloaded").catch(() => {});
    }
  }
}

/** After complete, nothing reloads for longer than the retries take, and both panes still read complete. */
async function staysPut(page: Page, w: Watch) {
  const loads = w.loads;
  const quiet = RETRY_DELAYS.reduce((a, b) => a + b, 0) + 2_000;
  await page.waitForTimeout(quiet);
  expect(w.loads, `no reload in the ${quiet} ms after complete (no loop)`).toBe(loads);
  for (const m of ["light", "dark"] as const) await expect(previewPane(page, m)).toHaveAttribute("data-sink", "complete");
}

/** The Choicebox figure in a pane's Kibo UI group, as a person finds it: the figure whose caption names the item. */
const choicebox = (page: Page, m: "light" | "dark") =>
  previewPane(page, m).getByRole("group", { name: GROUP, exact: true }).locator("figure").filter({ has: page.locator("figcaption code", { hasText: ITEM }) });

test.describe("foundry-2ym: a failed specimen import is retried, then reloaded at most twice; the sink completes", () => {
  test.beforeAll(() => {
    expect(RETRY_DELAYS.length, "later.tsx names its retry delays (LOAD_RETRY_DELAYS_MS)").toBeGreaterThan(0);
    expect(Number.isInteger(MAX_RELOADS) && MAX_RELOADS > 0, "later.tsx names its reload bound (MAX_SINK_RELOADS)").toBe(true);
  });

  test("BROWSER PASS / CODE PASS (A): the module's first request aborted → retried under a fresh query; the item is in both panes when data-sink first reads complete; no reload", async ({ page }) => {
    test.setTimeout(5 * 60_000);
    const w = await watch(page, MODULE, "first");
    await page.goto(`/?bundle=voicebox&view=registries`);
    const snap = await completeSnapshot(page, 4 * 60_000);
    console.log(`foundry-2ym A: loads ${w.loads}; module requests per load ${JSON.stringify(w.requests)}; aborted ${w.aborted}; retries ${w.retryUrls.length}; at complete ${JSON.stringify(snap)}`);
    expect(w.aborted, "the first module request was aborted").toBe(1);
    expect(w.retryUrls.length, "a retry under a fresh query (foundry-retry=)").toBeGreaterThan(0);
    expect(w.loads, "one page load (the retry, not a reload, recovered)").toBe(1);
    for (const m of ["light", "dark"] as const) {
      expect(snap[m].item, `${m}: the choicebox is mounted when data-sink first reads complete`).toBe(true);
      expect(snap[m].hints, `${m}: no Kibo item says "did not load"`).toBe(0);
      await expect(choicebox(page, m).getByRole("radiogroup", { name: "Where to look" })).toHaveCount(1);
    }
    await staysPut(page, w);
  });

  test("CODE PASS (B): the dependency's first request aborted → one reload, then the item is in both panes at complete", async ({ page }) => {
    test.setTimeout(5 * 60_000);
    const w = await watch(page, DEPENDENCY, "first");
    await page.goto(`/?bundle=voicebox&view=registries`);
    const snap = await completeSnapshot(page, 4 * 60_000);
    console.log(`foundry-2ym B: loads ${w.loads}; dependency requests per load ${JSON.stringify(w.requests)}; aborted ${w.aborted}; at complete ${JSON.stringify(snap)}`);
    expect(w.aborted, "the first dependency request was aborted").toBe(1);
    expect(w.loads, "one reload recovered it (two loads)").toBe(2);
    for (const m of ["light", "dark"] as const) {
      expect(snap[m].item, `${m}: the choicebox is mounted when data-sink first reads complete`).toBe(true);
      expect(snap[m].hints, `${m}: no Kibo item says "did not load"`).toBe(0);
      await expect(choicebox(page, m).getByRole("radiogroup", { name: "Where to look" })).toHaveCount(1);
    }
    await staysPut(page, w);
  });

  test("CODE PASS (C) + item 1: the dependency always aborted → 1 + MAX_SINK_RELOADS loads, then the sink completes with 'did not load' hints (no loop, no hang)", async ({ page }) => {
    test.setTimeout(6 * 60_000);
    const w = await watch(page, DEPENDENCY, "always");
    await page.goto(`/?bundle=voicebox&view=registries`);
    const snap = await completeSnapshot(page, 5 * 60_000);
    console.log(`foundry-2ym C: loads ${w.loads}; dependency requests per load ${JSON.stringify(w.requests)}; aborted ${w.aborted}; at complete ${JSON.stringify(snap)}`);
    expect(w.loads, `1 + MAX_SINK_RELOADS (${MAX_RELOADS}) page loads`).toBe(1 + MAX_RELOADS);
    for (const m of ["light", "dark"] as const) {
      expect(snap[m].item, `${m}: the choicebox cannot mount`).toBe(false);
      expect(snap[m].itemHint, `${m}: the Choicebox figure says it did not load`).toMatch(/did not load/);
      await expect(choicebox(page, m).getByText(/did not load/)).toHaveCount(1);
    }
    await staysPut(page, w);
  });

  test("CODE PASS (D) + item 1: the module always aborted → asked for 1 + retries times per load, 1 + MAX_SINK_RELOADS loads, then 'did not load' and a complete sink", async ({ page }) => {
    test.setTimeout(6 * 60_000);
    const w = await watch(page, MODULE, "always");
    await page.goto(`/?bundle=voicebox&view=registries`);
    const snap = await completeSnapshot(page, 5 * 60_000);
    console.log(`foundry-2ym D: loads ${w.loads}; module requests per load ${JSON.stringify(w.requests)}; aborted ${w.aborted}; at complete ${JSON.stringify(snap)}`);
    expect(w.loads, `1 + MAX_SINK_RELOADS (${MAX_RELOADS}) page loads`).toBe(1 + MAX_RELOADS);
    expect(w.requests, `each load asks for the module once plus LOAD_RETRY_DELAYS_MS.length (${RETRY_DELAYS.length}) retries`).toEqual(Array(1 + MAX_RELOADS).fill(1 + RETRY_DELAYS.length));
    for (const m of ["light", "dark"] as const) {
      expect(snap[m].item, `${m}: the choicebox cannot mount`).toBe(false);
      expect(snap[m].itemHint, `${m}: the Choicebox figure says it did not load`).toMatch(/did not load/);
      await expect(choicebox(page, m).getByText(/did not load/)).toHaveCount(1);
    }
    await staysPut(page, w);
  });
});
