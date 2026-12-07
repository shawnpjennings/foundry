// foundry-nyp — an Origin particle whose module request fails gets the specimen modules' retry (BROWSER PASS).
// Codifies the acceptance criteria of foundry-nyp:
//   BROWSER PASS — id-named spec: on ?view=registries, a particle module request aborted once (page.route abort on its
//                  first request) is retried and the particle renders; data-sink reads complete only after it mounted; a
//                  particle aborted on every attempt shows its 'did not load' hint after the retries
//   1. The retry policy matches foundry-2ym's (fresh query, then bounded reload), shared rather than copied.
// 2026-10-11 (fix 706d6ea). The particle is @coss/p-button-1 (packages/catalog/src/
// components/origin/particles/p-button-1.tsx); its figure in the light pane is found by its caption's registry label.
// "Aborted once": the first request for the module is aborted (net::ERR_INTERNET_DISCONNECTED), later ones go through.
// "Every attempt": every request is aborted; the page may reload (at most twice, 2ym's bound) before the hint shows.
// AC 1: the generated loaders import through later.tsx's importWithRetry / onImportFailure (read from the source).
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { waitForSink } from "../helpers/sink";
import { repoRoot } from "../helpers/studio";

test.describe.configure({ mode: "default" });
const MODULE = /\/origin\/particles\/p-button-1\.tsx/;

async function particle(page: Page) {
  return page.evaluate(() => {
    const pane = document.querySelector('[data-foundry-theme][data-mode="light"][data-sink]')!;
    const fig = [...pane.querySelectorAll("figure")].find((f) => /@coss\/p-button-1\b/.test(f.querySelector("figcaption")?.textContent ?? ""));
    const hint = [...pane.querySelectorAll(".fks-hint")].some((e) => /p-button-1 did not load/.test(e.textContent ?? ""));
    return { figure: !!fig, drawn: !!fig && fig.querySelectorAll("button, [role=button]").length > 0, hint };
  });
}

test("AC 1: the particle loaders share later.tsx's retry (importWithRetry, onImportFailure)", () => {
  const gen = readFileSync(join(repoRoot, "packages/editor/src/preview/sections/origin-particles.gen.ts"), "utf8");
  expect(gen).toContain('import { importWithRetry, onImportFailure } from "./later";');
  expect((gen.match(/importWithRetry\(\(\) => import\(/g) ?? []).length, "every particle import goes through importWithRetry").toBe(510);
  expect(gen).not.toMatch(/\n\s+import\("@foundry\/catalog\/components\/origin\/particles\/[^"]+"\)\.catch/);
  const later = readFileSync(join(repoRoot, "packages/editor/src/preview/sections/later.tsx"), "utf8");
  expect(later).toMatch(/export async function importWithRetry/);
  expect(later).toMatch(/const loadWithRetry = <M,>\(m: SpecimenModule<M>\): Promise<M> => importWithRetry\(m\.load\)/);
});

test("aborted once: retried, the particle renders, no hint, the sink completes after it", async ({ page }) => {
  test.setTimeout(6 * 60_000);
  let requests = 0;
  await page.route(MODULE, (route) => (++requests === 1 ? route.abort("internetdisconnected") : route.continue()));
  await page.goto("/?bundle=neutral&view=registries");
  await waitForSink(page, 5 * 60_000);
  const p = await particle(page);
  console.log(`foundry-nyp once: ${requests} requests, ${JSON.stringify(p)}`);
  expect(requests, "the module was requested again after the abort").toBeGreaterThanOrEqual(2);
  expect(p.hint, "no 'did not load' note").toBe(false);
  expect(p.drawn, "the particle is drawn in its figure at data-sink=complete").toBe(true);
});

test("aborted every time: after the retries (and at most two reloads), its 'did not load' note shows", async ({ page }) => {
  test.setTimeout(8 * 60_000);
  let requests = 0;
  let loads = 0;
  page.on("load", () => loads++);
  await page.route(MODULE, (route) => { requests++; return route.abort("internetdisconnected"); });
  await page.goto("/?bundle=neutral&view=registries");
  await waitForSink(page, 6 * 60_000);
  const p = await particle(page);
  console.log(`foundry-nyp always: ${requests} requests, ${loads} loads, ${JSON.stringify(p)}`);
  expect(requests, "retried before giving up").toBeGreaterThanOrEqual(4);
  expect(loads, "page loads: the first plus at most two reloads").toBeLessThanOrEqual(3);
  expect(p.hint, "the 'did not load' note after the retries").toBe(true);
});
