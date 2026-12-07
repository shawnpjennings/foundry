// foundry-d2h — an edit typed in the Registries gallery view does not re-render the gallery (BROWSER PASS).
// Codifies the acceptance criteria of foundry-d2h:
//   BROWSER PASS — e2e/specs/foundry-942-typing-while-loading.spec.ts passes for all three presets in both views.
//   BROWSER PASS — this spec: once the gallery reads data-sink="complete", keys typed into Canvas paint within 100 ms
//   (apply and echo, per preset), and the gallery's items take the new value. Long tasks after each applied key are
//   reported, not asserted: in the full e2e run (2026-11-07) other workers stretched ordinary tasks to 53-111 ms while
//   every key still painted within 83 ms; the 1.7 s re-render this bead fixed fails the apply and echo bars on its own.
// Found 2026-11-07 by foundry-942's spec: every applied key re-rendered the whole gallery (both panes), 83-215 ms while
// it loaded and 1.7-1.9 s once complete (a long task after each applied key, 6 of 6). The clock starts at each key's
// event timestamp, as in foundry-942's spec.
import { test, expect, type Page } from "@playwright/test";
import { field, previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

test.use({ viewport: { width: 1440, height: 900 } });

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const HEXES = ["#123456", "#234567", "#345678", "#456789", "#567890", "#678901"];
const BAR_MS = 100;

/** Type `hex` into Canvas key by key; per-key echo, the last key's apply, and any long task until 400 ms after it. */
async function typeRun(page: Page, hex: string): Promise<{ apply: number; echo: number[]; longTasks: number[] }> {
  const canvas = field(page, "Canvas background");
  await canvas.click();
  await canvas.press("ControlOrMeta+a");
  const pane = await previewPane(page, "light").elementHandle();
  const input = await canvas.elementHandle();
  await page.evaluate(([el, inp, w]) => {
    const keys: { t: number; echo: number }[] = [];
    const state = { keys, applyAt: 0, longTasks: [] as number[], done: false, off: () => {} };
    let seen = (inp as HTMLInputElement).value;
    const down = (e: Event) => { keys.push({ t: e.timeStamp, echo: 0 }); };
    const obs = new PerformanceObserver((l) => { for (const e of l.getEntries()) state.longTasks.push(Math.round(e.duration)); });
    obs.observe({ type: "longtask" });
    window.addEventListener("keydown", down, true);
    state.off = () => { window.removeEventListener("keydown", down, true); obs.disconnect(); state.done = true; };
    const tick = () => {
      if (state.done) return;
      const now = performance.now();
      const v = (inp as HTMLInputElement).value;
      if (v !== seen) { seen = v; for (const k of keys) if (!k.echo) k.echo = now; }
      if (keys.length && !state.applyAt && getComputedStyle(el as HTMLElement).getPropertyValue("--background").trim() === w) state.applyAt = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    (window as unknown as { __fdyD2h: typeof state }).__fdyD2h = state;
  }, [pane, input, hex] as const);
  await canvas.pressSequentially(hex);
  await expect.poll(() => page.evaluate(() => (window as any).__fdyD2h.applyAt > 0), { message: `${hex} applied`, timeout: 5_000 }).toBe(true);
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const s = (window as any).__fdyD2h;
    s.off();
    const keys = s.keys as { t: number; echo: number }[];
    return { apply: s.applyAt - keys[keys.length - 1]!.t, echo: keys.map((k) => (k.echo ? k.echo - k.t : Infinity)), longTasks: s.longTasks as number[] };
  });
}

test.describe("foundry-d2h — typing in the Registries gallery once it is complete", () => {
  // One after another in one worker: these are latency measurements, and tests in parallel share the CPU.
  test.describe.configure({ mode: "default" });
  for (const preset of PRESETS) {
    test(`BROWSER PASS: ${preset}: keys typed into Canvas with the gallery complete paint within ${BAR_MS} ms`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.goto(`/?bundle=${preset}&view=registries`);
      await waitForSink(page);
      const runs = [];
      for (const hex of HEXES) runs.push(await typeRun(page, hex));
      const applies = runs.map((r) => r.apply);
      const echoes = runs.flatMap((r) => r.echo);
      const longTasks = runs.flatMap((r) => r.longTasks);
      const report = { preset, n: runs.length, keys: echoes.length, applyMaxMs: Math.round(Math.max(...applies)), echoMaxMs: Math.round(Math.max(...echoes)), longTasksMs: longTasks };
      test.info().annotations.push({ type: "foundry-d2h", description: JSON.stringify(report) });
      console.log(`foundry-d2h ${JSON.stringify(report)}`);
      expect(Math.max(...applies), `apply: last key to the light canvas, max over n=${applies.length}`).toBeLessThanOrEqual(BAR_MS);
      expect(Math.max(...echoes), `echo: key to the field showing it, max over ${echoes.length} keys`).toBeLessThanOrEqual(BAR_MS);
    });
  }

  test("an edit reaches the gallery's items: Accent primary typed in the gallery view colours a gallery button", async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto(`/?bundle=neutral&view=registries`);
    await waitForSink(page);
    const primaryNow = () => previewPane(page, "light").evaluate((el) => {
      const p = document.createElement("span");
      p.style.color = "var(--primary)";
      el.appendChild(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    });
    // A gallery button filled with the primary colour before the edit (marked so the locator can find it again).
    const was = await primaryNow();
    const marked = await previewPane(page, "light").getByTestId("foundry-gallery").evaluate((g, c) => {
      const b = [...g.querySelectorAll("button")].find((x) => getComputedStyle(x).backgroundColor === c);
      b?.setAttribute("data-fdy-d2h", "");
      return !!b;
    }, was);
    expect(marked, "a gallery button filled with --primary").toBe(true);
    const button = previewPane(page, "light").locator("[data-fdy-d2h]");
    await button.scrollIntoViewIfNeeded();
    const before = await button.evaluate((b) => getComputedStyle(b).backgroundColor);
    const accent = field(page, "Accent primary");
    if (!(await accent.isVisible())) await page.getByRole("button", { name: /^Color/ }).first().click();
    await accent.click();
    await accent.press("ControlOrMeta+a");
    await accent.pressSequentially("#d81b60");
    await expect.poll(() => paneVarIn(page, "--primary")).toBe("#D81B60");
    const want = await primaryNow();
    expect(before, "the button was not already the new colour").not.toBe(want);
    await expect.poll(() => button.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(want);
  });
});

const paneVarIn = (page: Page, name: string) => previewPane(page, "light").evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim().toUpperCase(), name);
