// foundry-942 — typing latency while the catalog is still loading (BROWSER PASS).
// Codifies the acceptance criteria of foundry-942:
//   BROWSER PASS — a spec types into a token control from first paint, before data-sink=complete, per preset, and
//   reports keystroke-to-paint latency (median and max, n stated).
//   1. Each preset's numbers are recorded in the bead notes.
//   2. If any max is over 100 ms, a v1 bug bead is filed and fixed before this closes.
// Why: 4ot AC 3, m1m-3 and ldf-3 wait for data-sink="complete" before they measure (decision 18 named other specs;
// a wait was added), so typing while the sink and the gallery mount was never measured. the owner 2026-10-20 (audit
// #10): measure it; over 100 ms is a v1 bug.
// The clock starts at each key's own event timestamp, not when a handler runs, so a key that waits behind the
// specimens mounting counts its wait. Two numbers per key-run, both against the 100 ms bar:
//   echo  — a key to the first frame where the field shows it (every key);
//   apply — the last key of a complete hex to the first frame where the light pane's --background reads it.
// Only samples whose frame lands while the light pane still reads data-sink="loading" count.
// Both views carry data-sink: the kitchen sink (`/`) and the Registries gallery (`?view=registries`).
import { test, expect, type Page } from "@playwright/test";
import { field, previewPane } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const VIEWS = [
  { name: "kitchen sink", query: "" },
  { name: "Registries gallery", query: "&view=registries" },
] as const;
// Digits only, so the typed value and the computed --background compare as written.
const HEXES = ["#123456", "#234567", "#345678", "#456789", "#567890", "#678901", "#789012", "#890123", "#901234", "#012345", "#135790", "#246801"];
const BAR_MS = 100;
const MIN_LOADING_SAMPLES = 3;

type Sample = { apply: number; echo: number[]; sink: string };

/** Watch one key-run in the page: per-key echo and the last key's apply time, with the sink status at the apply frame. */
async function arm(page: Page, want: string) {
  const pane = await previewPane(page, "light").elementHandle();
  const input = await field(page, "Canvas background").elementHandle();
  await page.evaluate(([el, inp, w]) => {
    const g = window as unknown as { __fdy942?: { off: () => void } & Record<string, unknown> };
    g.__fdy942?.off();
    const keys: { t: number; echo: number }[] = [];
    let seen = (inp as HTMLInputElement).value;
    const state = { keys, applyAt: 0, sink: "", done: false, off: () => {} };
    const down = (e: Event) => { keys.push({ t: e.timeStamp, echo: 0 }); };
    window.addEventListener("keydown", down, true);
    state.off = () => { window.removeEventListener("keydown", down, true); state.done = true; };
    const tick = () => {
      if (state.done) return;
      const now = performance.now();
      const v = (inp as HTMLInputElement).value;
      if (v !== seen) { seen = v; for (const k of keys) if (!k.echo) k.echo = now; }
      if (keys.length && !state.applyAt && getComputedStyle(el as HTMLElement).getPropertyValue("--background").trim() === w) {
        state.applyAt = now;
        state.sink = (el as HTMLElement).getAttribute("data-sink") ?? "none";
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    g.__fdy942 = state as never;
  }, [pane, input, want] as const);
}

async function collect(page: Page, timeoutMs = 5_000): Promise<Sample> {
  const t0 = Date.now();
  for (;;) {
    const s = await page.evaluate(() => {
      const g = (window as any).__fdy942;
      return { keys: g.keys as { t: number; echo: number }[], applyAt: g.applyAt as number, sink: g.sink as string };
    });
    if (s.applyAt && s.keys.every((k) => k.echo)) {
      await page.evaluate(() => (window as any).__fdy942.off());
      const last = s.keys[s.keys.length - 1]!;
      return { apply: s.applyAt - last.t, echo: s.keys.map((k) => k.echo - k.t), sink: s.sink };
    }
    if (Date.now() - t0 > timeoutMs) {
      await page.evaluate(() => (window as any).__fdy942.off());
      return { apply: Infinity, echo: s.keys.map((k) => (k.echo ? k.echo - k.t : Infinity)), sink: s.sink || "timeout" };
    }
    await page.waitForTimeout(10);
  }
}

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
const r1 = (n: number) => Math.round(n * 10) / 10;

test.describe("foundry-942 — typing while the catalog is still loading", () => {
  // One after another in one worker: these are latency measurements, and tests in parallel share the CPU.
  test.describe.configure({ mode: "default" });
  for (const preset of PRESETS) {
    for (const view of VIEWS) {
      test(`BROWSER PASS: ${preset}, ${view.name}: keys typed from first paint, before data-sink=complete, paint within ${BAR_MS} ms`, async ({ page }) => {
        test.setTimeout(180_000);
        const t0 = Date.now();
        await page.goto(`/?bundle=${preset}${view.query}`);
        const canvas = field(page, "Canvas background");
        await expect(canvas).toBeEditable({ timeout: 60_000 });
        const pane = previewPane(page, "light");
        await expect(pane, "the pane has a sink to load").toHaveAttribute("data-sink", /.+/);
        const firstSink = await pane.getAttribute("data-sink");
        expect(firstSink, "the field is usable before the sink completes").toBe("loading");
        const readyMs = Date.now() - t0;

        const loading: Sample[] = [];
        let after = 0;
        for (const hex of HEXES) {
          if ((await pane.getAttribute("data-sink")) !== "loading") break;
          await canvas.click();
          await canvas.press("ControlOrMeta+a");
          await arm(page, hex);
          await canvas.pressSequentially(hex);
          const s = await collect(page);
          if (s.sink === "loading") loading.push(s); else after++;
        }
        const applies = loading.map((s) => s.apply);
        const echoes = loading.flatMap((s) => s.echo);
        const report = {
          preset, view: view.name, fieldReadyMs: readyMs,
          n: loading.length, keys: echoes.length, discardedAfterComplete: after,
          applyMedianMs: applies.length ? r1(median(applies)) : null, applyMaxMs: applies.length ? r1(Math.max(...applies)) : null,
          echoMedianMs: echoes.length ? r1(median(echoes)) : null, echoMaxMs: echoes.length ? r1(Math.max(...echoes)) : null,
        };
        test.info().annotations.push({ type: "foundry-942", description: JSON.stringify(report) });
        console.log(`foundry-942 ${JSON.stringify(report)}`);

        expect(loading.length, `samples taken while the light pane read data-sink="loading" (${JSON.stringify(report)})`).toBeGreaterThanOrEqual(MIN_LOADING_SAMPLES);
        expect(Math.max(...applies), `apply: last key to the light canvas, max over n=${applies.length}`).toBeLessThanOrEqual(BAR_MS);
        expect(Math.max(...echoes), `echo: key to the field showing it, max over ${echoes.length} keys`).toBeLessThanOrEqual(BAR_MS);
      });
    }
  }
});
