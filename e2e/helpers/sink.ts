// Waiting for the preview to be whole (decisions 18 and 20, 2026-10-03/04; foundry-6as). The
// kitchen sink and the Registries gallery mount most of their specimens after the first paint, in idle time; each
// preview pane carries `data-sink="loading"` until the last has mounted, then `data-sink="complete"` (in both panes in
// the same commit). A spec that snapshots a pane, compares it later, or measures a keystroke's latency waits for
// "complete" first, so what it reads is not still growing under it. `foundry check --url` waits for the same.
// No test id: the panes are found as the theme scopes that carry `data-sink` (only the preview panes do).
import type { Page } from "@playwright/test";

/** Both panes read `data-sink="complete"`. Returns the ms waited. The gallery takes ~45-70 s on this host (2026-10-04). */
export async function waitForSink(page: Page, timeoutMs = 120_000): Promise<number> {
  const t0 = Date.now();
  await page.waitForFunction(
    () => {
      const panes = ["light", "dark"].map((m) => document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`));
      return panes.every((p) => p !== null && p.getAttribute("data-sink") === "complete");
    },
    null,
    { timeout: timeoutMs, polling: 100 },
  );
  return Date.now() - t0;
}

/** The status each pane reads now ("loading", "complete", or "none" when the pane has no data-sink). */
export async function sinkStatus(page: Page): Promise<{ light: string; dark: string }> {
  return page.evaluate(() => {
    const read = (m: string) => document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)?.getAttribute("data-sink") ?? "none";
    return { light: read("light"), dark: read("dark") };
  });
}
