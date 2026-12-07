// foundry-qff — the Registries gallery shows its pictures from the studio, never from the network (BROWSER PASS).
// Codifies the acceptance criteria of foundry-qff:
//   BROWSER PASS — e2e/specs/foundry-mwz-registries.spec.ts test 3 green in the Registries gallery for all three presets
//   (no request off the studio host, Google Fonts or Iconify)
//   1. Every remote picture an installed registry item shows in the gallery is a local file (as assistant-ui's generative
//      pictures), recorded in docs/registries.md.
// This is the id-named spec (the bead's gate runs specs named by its id); mwz's test 3 is its own file, locked.
//
// 2026-10-06. Per preset, the Registries gallery (`?bundle=<preset>&view=registries`, the owner
// decision 20): every request the page makes from the first navigation on is recorded; the gallery mounts every item
// (both panes data-sink="complete"); then the person wheels the preview from the top to the bottom, so every picture
// that waits to be near the screen (loading="lazy", a section that skips rendering off screen) is asked for. Then:
//   - no request has gone to a host other than the studio (localhost), Google Fonts or Iconify (mwz test 3's list);
//   - every picture the two panes show — an <img>'s source (and srcset), an SVG <image>'s href, a video's poster, a CSS
//     background image — is the studio's own file (same origin, or data:/blob:), named by its figure's caption;
//   - docs/registries.md records it (the Origin UI paragraph naming images.unsplash.com and the studio's local files).
// Run on HEAD e1da1b6 at this batch: 4/4; per preset 152 picture addresses read in the two panes, none remote, no
// request off the studio, Google Fonts or Iconify.
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";
import { repoRoot } from "../helpers/studio";

test.use({ viewport: { width: 1440, height: 900 } });

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
/** mwz test 3's hosts: the studio, Google Fonts, the Iconify API (and its mirrors). */
const NET_OK = [/^localhost$/, /^127\.0\.0\.1$/, /^\[::1\]$/, /^fonts\.googleapis\.com$/, /^fonts\.gstatic\.com$/, /(^|\.)iconify\.design$/, /^api\.simplesvg\.com$/, /^api\.unisvg\.com$/];

/** The preview's scroll position. */
const scrollState = (page: Page) => previewPane(page, "light").evaluate((pane) => {
  let s: HTMLElement | null = pane.parentElement;
  while (s && !["auto", "scroll"].includes(getComputedStyle(s).overflowY)) s = s.parentElement;
  return s ? { top: s.scrollTop, max: s.scrollHeight - s.clientHeight } : { top: 0, max: 0 };
});

/** Every picture in both panes whose address is not the studio's own, with the caption of the figure it is in. */
async function remotePictures(page: Page): Promise<{ count: number; remote: string[] }> {
  return page.evaluate(() => {
    const here = location.origin;
    const local = (u: string) => !u || u.startsWith("data:") || u.startsWith("blob:") || new URL(u, location.href).origin === here;
    const urlsIn = (bg: string) => [...bg.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]!);
    const remote: string[] = [];
    let count = 0;
    for (const m of ["light", "dark"]) {
      const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
      if (!pane) { remote.push(`no ${m} pane`); continue; }
      const where = (el: Element) => (el.closest("figure")?.querySelector("figcaption code")?.textContent ?? el.closest("figure")?.querySelector("figcaption")?.textContent ?? "").trim().slice(0, 60) || "(no figure)";
      for (const el of Array.from(pane.querySelectorAll("*"))) {
        const urls: string[] = [];
        if (el instanceof HTMLImageElement) {
          urls.push(el.currentSrc || el.src);
          for (const part of (el.srcset || "").split(",")) if (part.trim()) urls.push(part.trim().split(/\s+/)[0]!);
        } else if (el instanceof HTMLSourceElement) {
          for (const part of (el.srcset || el.src || "").split(",")) if (part.trim()) urls.push(part.trim().split(/\s+/)[0]!);
        } else if (el instanceof HTMLVideoElement) {
          urls.push(el.poster);
        } else if (el.tagName.toLowerCase() === "image") {
          urls.push(el.getAttribute("href") ?? el.getAttribute("xlink:href") ?? "");
        }
        const bg = getComputedStyle(el).backgroundImage;
        if (bg && bg !== "none") urls.push(...urlsIn(bg));
        for (const u of urls.filter(Boolean)) {
          count++;
          if (!local(u)) remote.push(`${m}: ${where(el)}: <${el.tagName.toLowerCase()}> ${u.slice(0, 120)}`);
        }
      }
    }
    return { count, remote };
  });
}

test("AC 1: docs/registries.md records the gallery's pictures as the studio's own files (images.unsplash.com → local)", () => {
  const md = readFileSync(join(repoRoot, "docs", "registries.md"), "utf8");
  const para = md.split(/\n\s*\n/).find((p) => p.includes("images.unsplash.com"));
  expect(para, "a paragraph of docs/registries.md naming images.unsplash.com").toBeDefined();
  expect(para!, "it says the studio shows them as its own (local) files").toMatch(/\blocal\b/i);
});

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: the Registries gallery sends no request off the studio, Google Fonts or Iconify, and every picture it shows is a local file, both panes`, async ({ page }) => {
    test.setTimeout(12 * 60_000);
    const offsite: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (!/^(https?|wss?):$/.test(u.protocol)) return;
      if (!NET_OK.some((re) => re.test(u.hostname))) offsite.push(r.url());
    });
    await page.goto(`/?bundle=${preset}&view=registries`);
    await waitForSink(page, 5 * 60_000);
    // Wheel from the top to the bottom, like a person, so every picture that waits to be near the screen is asked for.
    const box = (await previewPane(page, "light").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, 600);
    for (let i = 0; i < 3000; i++) {
      await page.mouse.wheel(0, 1200);
      await page.waitForTimeout(30);
      const s = await scrollState(page);
      if (s.max - s.top <= 1) break;
    }
    const bottom = await scrollState(page);
    expect(bottom.max - bottom.top, "reached the bottom of the gallery").toBeLessThanOrEqual(1);
    await page.waitForTimeout(2_000);
    const { count, remote } = await remotePictures(page);
    console.log(`foundry-qff: ${preset}: ${count} picture addresses read, ${remote.length} not local; ${offsite.length} requests off the studio`);
    expect(count, "pictures in the gallery").toBeGreaterThan(0);
    expect(remote, `${preset}: pictures not from the studio`).toEqual([]);
    expect([...new Set(offsite)], `${preset}: requests off the studio host, Google Fonts and Iconify`).toEqual([]);
  });
}
