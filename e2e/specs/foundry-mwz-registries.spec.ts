// K4 (foundry-mwz) — Origin UI, Kibo UI, Tremor, assistant-ui and the code theme.
// Codifies the acceptance spec § K4 (BROWSER PASS, AC 1–6: "green for all three presets, both
// modes"). Locked test: a wrong test is a question for the owner, not an edit.
//
// Not here: CODE PASS (discipline per installed item + bun test) is the discipline spec's and the
// builder's. The walk is foundry-mwz-walk.
//
// T0 readings:
// - AC 1 is the repo half: docs/registries.md has a table with the columns item, registry, flavor,
//   license, patch, and at least one row per registry; each flavor reads "Base UI" or "patched".
// - AC 3 "no network": while the studio loads and the thread is shown, no request leaves for a
//   host other than the studio itself, Google Fonts and the Iconify API (the icon SVG source, U7).
// - AC 4 "changing primary": the spec sets --primary on the pane element (the theme scope), so K4
//   does not wait on U2's controls. The walk changes Primary through the control.
// - AC 5: the keyword colour is the computed colour of the element whose own text is `const`.
// - AC 6: each of var(--chart-1..5) is the computed fill of some SVG shape in the chart.
//
// 2026-10-04:
// - decision 20: the registries live in the Registries gallery beside the kitchen sink, so every test here opens
//   the gallery (`?bundle=<preset>&view=registries`) and waits for both panes to read data-sink="complete" (every item
//   mounted) before it reads. K4's own items keep their test ids there (foundry-reg-*, foundry-ai-*, foundry-tremor-chart).
// - decision 15 (foundry-lth): AC 2's "at least three items" is replaced by "each source's approved install set,
//   checked name by name against the dated snapshots in packages/catalog/registries/, every item visible in both
//   previews". The names are read from the snapshot files (e2e/helpers/snapshots.ts): coss ui's 54 primitives and 510
//   particles (Origin UI), Kibo UI's 40, Tremor's 39, the owner's 149 assistant-ui elements; each item is found by its visible
//   caption label and must be drawn on screen (e2e/helpers/registries.ts). A count alone never passes.
// - kanban (decision 19): it joins the catalog after this batch; AC 2 checks it in its own
//   test, EXPECTED RED until then.
import { test, expect, type Locator, type Page } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pane, repoRoot, rgbaIn, rgbaOf, sameColor, expectColor, type ModeName, type Preset, type RGBA } from "../helpers/studio";
import { approvedNames, auiElements, galleryLabel, type AuiElement } from "../helpers/snapshots";
import { compareByName, readSource, type Figure, type SourceId } from "../helpers/registries";
import { waitForSink } from "../helpers/sink";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];
const MODES: ModeName[] = ["light", "dark"];
const GROUPS = ["origin", "kibo", "tremor", "assistant"];
const HELD = "kanban"; // decision 19: joins the catalog after batch 7

/** Open the Registries gallery for a preset and wait until every item has mounted in both panes (decisions 18, 20). */
async function openGallery(page: Page, bundle: Preset) {
  await page.goto(`/?bundle=${bundle}&view=registries`);
  await waitForSink(page, 5 * 60_000);
}

/** Each source's approved set as the gallery labels it (K4's group id → expected names). */
function approvedSet(skip: string[] = []): [SourceId, { key: string; matches: (f: Figure) => boolean }[]][] {
  const by = (src: "coss-ui" | "coss-particles" | "kibo" | "tremor") =>
    approvedNames(src).filter((n) => !skip.includes(n)).map((n) => ({ key: galleryLabel(src, n), matches: (f: Figure) => f.label === galleryLabel(src, n) }));
  const aui = (e: AuiElement) => (f: Figure) => f.name === e.title && e.items.some((i) => f.label.split(" · ").map((x) => x.trim()).includes(i));
  return [
    ["origin", [...by("coss-ui"), ...by("coss-particles")]],
    ["kibo", by("kibo")],
    ["tremor", by("tremor")],
    ["assistant", auiElements().map((e) => ({ key: `${e.slug} ("${e.title}")`, matches: aui(e) }))],
  ];
}

const NET_OK = [/^localhost$/, /^127\.0\.0\.1$/, /^\[::1\]$/, /^fonts\.googleapis\.com$/, /^fonts\.gstatic\.com$/, /(^|\.)iconify\.design$/, /^api\.simplesvg\.com$/, /^api\.unisvg\.com$/];

/** Computed colour of the element whose own text is the keyword `const`, inside foundry-ai-code. */
async function keywordColor(code: Locator): Promise<string> {
  await expect(code).toBeAttached();
  await expect(code).toContainText("const");
  return code.evaluate((root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = w.nextNode())) {
      if (/\bconst\b/.test(n.textContent ?? "")) {
        const host = n.parentElement ?? (root as Element);
        return getComputedStyle(host).color;
      }
    }
    return "";
  });
}

/** Distinct computed SVG fills of shapes inside a chart, as sRGB via canvas. */
async function chartFills(chart: Locator): Promise<RGBA[]> {
  await expect(chart).toBeVisible();
  return chart.evaluate((root) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const seen = new Map<string, [number, number, number, number]>();
    for (const el of Array.from(root.querySelectorAll("rect, path, circle, ellipse, polygon"))) {
      const f = getComputedStyle(el).fill;
      if (!f || f === "none" || f.startsWith("url(")) continue;
      const r = (el as SVGGraphicsElement).getBoundingClientRect();
      if (r.width * r.height <= 0) continue;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = f;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      seen.set(f, [d[0], d[1], d[2], d[3]]);
    }
    return [...seen.values()];
  });
}

async function expectChartUsesSeries(page: Page, mode: ModeName, chart: Locator, label: string) {
  const fills = await chartFills(chart);
  for (let i = 1; i <= 5; i++) {
    const want = await rgbaIn(pane(page, mode), `var(--chart-${i})`);
    expect(fills.some((f) => sameColor(f, want)), `${label}: no series filled with --chart-${i} rgba(${want.join(",")}); fills ${JSON.stringify(fills)}`).toBe(true);
  }
}

test.describe("K4 acceptance", () => {
  // Each test opens the gallery once per preset (~45-70 s to data-sink="complete" on this host, 2026-10-04).
  test.describe.configure({ timeout: 15 * 60_000 });
  test("1. docs/registries.md lists each item with registry, flavor, license and patch, for all four registries", () => {
    const file = join(repoRoot, "docs", "registries.md");
    expect(existsSync(file), "docs/registries.md exists").toBe(true);
    const lines = readFileSync(file, "utf8").split("\n").filter((l) => l.trim().startsWith("|"));
    const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    const need = ["item", "registry", "flavor", "license", "patch"];
    const hi = lines.findIndex((l) => { const c = cells(l).map((x) => x.toLowerCase()); return need.every((n) => c.some((x) => x.startsWith(n))); });
    expect(hi, "a table header with item | registry | flavor | license | patch").toBeGreaterThanOrEqual(0);
    const head = cells(lines[hi]).map((x) => x.toLowerCase());
    const col = (n: string) => head.findIndex((x) => x.startsWith(n));
    const rows = lines.slice(hi + 1).filter((l) => !/^\|?\s*:?-{2,}/.test(l.trim())).map(cells).filter((r) => r.length >= head.length);
    for (const [reg, re] of [["Origin UI", /origin/i], ["Kibo UI", /kibo/i], ["Tremor", /tremor/i], ["assistant-ui", /assistant/i]] as const) {
      const mine = rows.filter((r) => re.test(r[col("registry")]));
      expect(mine.length, `${reg} rows in docs/registries.md`).toBeGreaterThan(0);
      for (const r of mine) {
        expect(r[col("item")], `${reg} row has an item`).not.toBe("");
        expect(r[col("flavor")], `${reg} ${r[col("item")]} flavor is Base UI or patched`).toMatch(/base\s*ui|patch/i);
        expect(r[col("license")], `${reg} ${r[col("item")]} has a license`).not.toBe("");
      }
    }
  });

  test("2. both previews contain foundry-reg-origin, -kibo, -tremor, -assistant, each with its source's approved install set, checked name by name (decision 15), three presets", async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const sets = approvedSet([HELD]);
    expect(sets.map(([, xs]) => xs.length), "names read from the snapshots: Origin 54 + 510, Kibo 40 (kanban below), Tremor 39, assistant-ui 149").toEqual([564, 39, 39, 149]);
    const bad: string[] = [];
    for (const bundle of PRESETS) {
      await openGallery(page, bundle);
      for (const mode of MODES) {
        for (const g of GROUPS) await expect(pane(page, mode).getByTestId(`foundry-reg-${g}`).first(), `${bundle} ${mode} foundry-reg-${g}`).toBeAttached();
        for (const [src, expected] of sets) bad.push(...compareByName(await readSource(page, mode, src), expected, `${bundle} ${mode} ${src}`));
      }
    }
    expect(bad, "approved names missing from a group, or not drawn").toEqual([]);
  });

  test("2. (kanban) Kibo's group holds kanban too, both previews, three presets — EXPECTED RED until a later fix: decision 19, kanban joins the catalog after batch 7", async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const bad: string[] = [];
    for (const bundle of PRESETS) {
      await openGallery(page, bundle);
      for (const mode of MODES) bad.push(...compareByName(await readSource(page, mode, "kibo"), [{ key: galleryLabel("kibo", HELD), matches: (f) => f.label === galleryLabel("kibo", HELD) }], `${bundle} ${mode}`));
    }
    expect(bad).toEqual([]);
  });

  test("3. assistant-ui: thread with a code block, approval card and composer; static, no network", async ({ page }) => {
    const offsite: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (!/^(https?|wss?):$/.test(u.protocol)) return;
      if (!NET_OK.some((re) => re.test(u.hostname))) offsite.push(r.url());
    });
    for (const bundle of PRESETS) {
      await openGallery(page, bundle);
      for (const mode of MODES) {
        const p = pane(page, mode);
        const thread = p.getByTestId("foundry-ai-thread").first();
        await expect(thread, `${bundle} ${mode} foundry-ai-thread`).toBeAttached();
        await thread.scrollIntoViewIfNeeded();
        await expect(thread).toBeVisible();
        const code = thread.getByTestId("foundry-ai-code").first();
        await expect(code, "the assistant message has a code block").toBeVisible();
        await expect(code).toContainText("const");
        await expect(p.getByTestId("foundry-ai-approval").first(), "tool-call approval card").toBeVisible();
        const composer = p.getByTestId("foundry-ai-composer").first();
        await expect(composer, "composer").toBeVisible();
        await expect(composer.getByTestId("foundry-ai-send"), "composer send button").toBeVisible();
      }
    }
    await page.waitForTimeout(1_000);
    expect(offsite, "requests off the studio host").toEqual([]);
  });

  test("4. changing primary changes the composer send button's computed background (three presets, both modes)", async ({ page }) => {
    for (const bundle of PRESETS) {
      await openGallery(page, bundle);
      for (const mode of MODES) {
        const send = pane(page, mode).getByTestId("foundry-ai-send").first();
        await expect(send, `${bundle} ${mode} foundry-ai-send`).toBeAttached();
        const before = await rgbaOf(send, "background-color");
        const next = sameColor(before, [18, 171, 52, 255]) ? "#ab1234" : "#12ab34";
        await pane(page, mode).evaluate((el, v) => (el as HTMLElement).style.setProperty("--primary", v), next);
        await expect.poll(async () => sameColor(await rgbaOf(send, "background-color"), before), { message: `${bundle} ${mode} send background follows --primary` }).toBe(false);
      }
    }
  });

  test("5. the code keyword colour equals the preset's code-keyword; switching presets changes it", async ({ page }) => {
    const seen: Record<string, RGBA> = {};
    for (const bundle of PRESETS) {
      await openGallery(page, bundle);
      for (const mode of MODES) {
        const code = pane(page, mode).getByTestId("foundry-ai-code").first();
        const kw = await rgbaIn(code, await keywordColor(code));
        const want = await rgbaIn(pane(page, mode), "var(--code-keyword)");
        expectColor(kw, want, `${bundle} ${mode} keyword \`const\` vs --code-keyword`);
        if (mode === "light") seen[bundle] = kw;
      }
    }
    const distinct = new Set(Object.values(seen).map((c) => c.join(",")));
    expect(distinct.size, `keyword colours per preset ${JSON.stringify(seen)}`).toBeGreaterThan(1);
  });

  test("6. the Tremor chart's series fills resolve to chart-1..5 (three presets, both modes)", async ({ page }) => {
    for (const bundle of PRESETS) {
      await openGallery(page, bundle);
      for (const mode of MODES) {
        const chart = pane(page, mode).getByTestId("foundry-tremor-chart").first();
        await expect(chart, `${bundle} ${mode} foundry-tremor-chart`).toBeAttached();
        await chart.scrollIntoViewIfNeeded();
        await expectChartUsesSeries(page, mode, chart, `${bundle} ${mode} Tremor chart`);
      }
    }
  });
});
