// foundry-cp4 — every foundry-cmp id is in both panes at the moment data-sink reads complete (BROWSER PASS).
// Codifies the acceptance criteria of foundry-cp4:
//   BROWSER PASS — an id-named spec loads the kitchen sink 50 times per preset under 3 parallel workers and finds every
//                  foundry-cmp id in both panes at the moment data-sink reads complete
//   1. Cause named: either data-sink is set before a specimen mounts (product) or the spec read a page mid-remount
//      (test), with evidence. (Named 2026-10-11: the reliability notes
//      § foundry-cp4 — product: a deferred specimen import aborted by net::ERR_NETWORK_CHANGED was never retried and the
//      sink still read complete; fixed by foundry-2ym, 11244c7. Re-measured: 150 loads, 0 misses.)
// 2026-10-11. "3 parallel workers" is held inside each test, whatever the runner's
// worker count: three loops share the preset's 50 loads, each load a fresh browser context on /?bundle=<preset>. The read
// happens in the page at the first animation frame at which both panes carry data-sink="complete" (the moment), and
// lists each pane's foundry-cmp ids. The expected set is the 71 ids by name (enumerated 2026-10-11 from the three presets
// and both panes, all identical; the whole-set rule: a count is not the oracle).
import { test, expect, type Browser } from "@playwright/test";

// One preset at a time (the config is fullyParallel): the three workers are the ones inside the test.
test.describe.configure({ mode: "default" });

const LOADS = 50;
const WORKERS = 3;
const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const EXPECTED: string[] = ["foundry-cmp-accordion","foundry-cmp-alert","foundry-cmp-alert-dialog","foundry-cmp-aspect-ratio","foundry-cmp-attachment","foundry-cmp-avatar","foundry-cmp-badge","foundry-cmp-blockquote","foundry-cmp-breadcrumb","foundry-cmp-bubble","foundry-cmp-button-destructive","foundry-cmp-button-disabled","foundry-cmp-button-ghost","foundry-cmp-button-group","foundry-cmp-button-primary","foundry-cmp-button-secondary","foundry-cmp-calendar","foundry-cmp-card","foundry-cmp-card-chart","foundry-cmp-card-elevated","foundry-cmp-card-stat","foundry-cmp-carousel","foundry-cmp-chart","foundry-cmp-checkbox","foundry-cmp-checkbox-checked","foundry-cmp-chip-filter","foundry-cmp-chip-status","foundry-cmp-collapsible","foundry-cmp-combobox","foundry-cmp-command","foundry-cmp-command-dialog","foundry-cmp-context-menu","foundry-cmp-dialog","foundry-cmp-direction","foundry-cmp-drawer","foundry-cmp-dropdown-menu","foundry-cmp-empty","foundry-cmp-hover-card","foundry-cmp-input","foundry-cmp-input-group","foundry-cmp-input-otp","foundry-cmp-kbd","foundry-cmp-list","foundry-cmp-list-item","foundry-cmp-marker","foundry-cmp-menubar","foundry-cmp-message","foundry-cmp-message-scroller","foundry-cmp-native-select","foundry-cmp-navigation-menu","foundry-cmp-pagination","foundry-cmp-popover","foundry-cmp-progress","foundry-cmp-questionnaire","foundry-cmp-radio","foundry-cmp-resizable","foundry-cmp-scroll-area","foundry-cmp-select","foundry-cmp-sheet","foundry-cmp-sidebar","foundry-cmp-skeleton","foundry-cmp-slider","foundry-cmp-sonner","foundry-cmp-spinner","foundry-cmp-switch","foundry-cmp-table","foundry-cmp-tabs","foundry-cmp-textarea","foundry-cmp-toast","foundry-cmp-toggle-group","foundry-cmp-tooltip"];

async function loadOnce(browser: Browser, preset: string): Promise<{ light: string[]; dark: string[]; ms: number }> {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.goto(`/?bundle=${preset}`, { timeout: 120_000 });
    const at = (await (await page.waitForFunction(
      () => {
        const panes = ["light", "dark"].map((m) => document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`));
        if (!panes.every((p) => p !== null && p.getAttribute("data-sink") === "complete")) return null;
        return panes.map((p) => [...new Set(Array.from(p!.querySelectorAll('[data-testid^="foundry-cmp-"]')).map((e) => e.getAttribute("data-testid")!))]);
      },
      null,
      { timeout: 180_000, polling: "raf" },
    )).jsonValue()) as string[][];
    return { light: at[0]!, dark: at[1]!, ms: Date.now() - t0 };
  } finally {
    await ctx.close();
  }
}

for (const preset of PRESETS) {
  test(`${preset}: ${LOADS} loads under ${WORKERS} parallel workers, every foundry-cmp id in both panes at data-sink=complete`, async ({ browser }) => {
    test.setTimeout(30 * 60_000);
    let next = 0;
    const misses: string[] = [];
    const times: number[] = [];
    const worker = async () => {
      while (next < LOADS) {
        const i = next++;
        const r = await loadOnce(browser, preset);
        times.push(r.ms);
        for (const pane of ["light", "dark"] as const) {
          const have = new Set(r[pane]);
          const gone = EXPECTED.filter((id) => !have.has(id));
          if (gone.length) misses.push(`load ${i + 1} ${pane}: missing ${gone.join(", ")}`);
        }
      }
    };
    await Promise.all(Array.from({ length: WORKERS }, worker));
    times.sort((a, b) => a - b);
    console.log(`foundry-cp4 ${preset}: ${times.length} loads, ${misses.length} pane reads missing an id; load→complete median ${times[times.length >> 1]} ms, max ${times.at(-1)} ms`);
    expect(times.length, `${preset}: loads read`).toBe(LOADS);
    expect(misses, `${preset}: pane reads missing a foundry-cmp id at the moment data-sink read complete`).toEqual([]);
  });
}
