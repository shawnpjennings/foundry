// foundry-bt0 — opening a Select on the export's proof page adds no stylesheet (CODE PASS).
// Codifies the acceptance criteria of foundry-bt0:
//   CODE PASS — id-named test: opening every Select in the proof page adds no <style> element.
// Base UI's Select adds its scrollbar-hiding <style> to the page when its popup opens, unless told not to; Tremor's
// Select ships those rules as classes, core's (and the Kibo items reusing it) did not. A clean scratch project
// (e2e/helpers/scratch.ts, as E10 builds it: `foundry export`, every registry item installed with the shadcn CLI, the
// proof page mounted) for Neutral: the Selects' popups are the same components in every preset, and the <style> a
// library adds is the library's, not the theme's. On the proof page every Select trigger (a combobox drawn by a
// Select: data-slot="select-trigger") is opened with a click and closed with Escape, one after another; the number of
// <style> elements in the document must not grow. The page is read first and the browser closed; then asserted.
// Network: npm, the shadcn CLI. The scratch server and folder go in afterAll, or by the watchdog if the run is killed.
// Written 2026-10-04.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { buildScratch, reaper, type Scratch } from "../../e2e/helpers/scratch.ts";
import { withPage } from "../../e2e/helpers/browser.ts";

const watch = reaper("bt0");
let s: Scratch | undefined;

describe("[network] foundry-bt0 CODE PASS — no stylesheet from an open Select", () => {
  beforeAll(async () => {
    s = await buildScratch("neutral", { track: watch.track });
  }, 20 * 60_000); // one build: npm install, the shadcn CLI over every item, vite (~6.5 min measured)

  afterAll(() => {
    try { s?.stop(); } catch { /* gone */ }
    if (s) rmSync(s.dir, { recursive: true, force: true });
    watch.done();
  });

  test("opening every Select on the proof page adds no <style> element", async () => {
    const r = await withPage(async (page) => {
      // A cold scratch server transforms the proof page's ~850 components on the first visit: >30 s under load.
      await page.goto(s!.url, { waitUntil: "commit", timeout: 120_000 });
      await page.locator("#proof-button-primary").waitFor({ timeout: 180_000 });
      await page.waitForTimeout(1_000);
      // <style> elements of the document itself (a web component's own shadow styles, e.g. the video player's, are not
      // the page's stylesheet and arrive when it scrolls into view)
      const styles = () => page.evaluate(() => Array.from(document.querySelectorAll("style")).map((e) => (e.textContent ?? "").slice(0, 80).replace(/\s+/g, " ")));
      const before = (await styles()).length;
      const triggers = page.locator('[data-slot="select-trigger"]');
      const n = await triggers.count();
      const added: string[] = [];
      for (let i = 0; i < n; i++) {
        const t = triggers.nth(i);
        if (!(await t.isVisible())) continue;
        const id = await t.evaluate((e) => e.closest("[id^=proof-]")?.id ?? `select ${e.textContent?.trim().slice(0, 20)}`);
        await t.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        const was = await styles();
        await t.click();
        await page.waitForTimeout(400);
        const now = await styles();
        const fresh = now.filter((x) => !was.includes(x));
        if (now.length > was.length) added.push(`${id}: +${now.length - was.length} <style> (${fresh.join(" | ")})`);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(200);
      }
      return { n, before, after: (await styles()).length, added };
    });
    expect(r.n, "Select triggers on the proof page").toBeGreaterThan(0);
    expect(r.added, `<style> elements added by opening a Select (${r.before} before, ${r.after} after ${r.n} Selects)`).toEqual([]);
  }, 10 * 60_000);
});
