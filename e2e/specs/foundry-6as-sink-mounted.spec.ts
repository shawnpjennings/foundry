// foundry-6as — the kitchen sink is whole without scrolling: every catalog component is in the DOM, and the audit reads
// as much of the page as a full scroll shows (BROWSER PASS).
// Codifies the acceptance criteria of foundry-6as:
//   CODE PASS — id-named test: after load + settle (no scroll), every catalog component's foundry-cmp id is in the DOM in
//               both panes
//   BROWSER PASS — foundry check --url on the studio counts the same elements with and without a full scroll first;
//                  cold-start test still green
//   1. Played: load the studio, wait, without scrolling count the mounted components: all of them.
// The bead has both lines, so its gate runs this spec only (the close gate: BROWSER PASS → Playwright); both lines are here.
// Not here: "cold-start test still green" is cli/test/foundry-5mz-cold-start.test.ts (locked; it needs port 5190 free,
// which a Playwright spec cannot give it: a person runs it at close); AC 1 is a person's act (played by hand).
//
// 2026-10-06. "Settle" is the sink's own signal (decision 18): both panes read
// data-sink="complete" (e2e/helpers/sink.ts). "Every catalog component" is every shadcn core entry of @foundry/catalog's
// `catalog` (packages/catalog/src/catalog.ts, read by name: `core("<name>", …)`), which the kitchen sink shows; the
// registries' items live in the Registries gallery since decision 20 and carry their own ids (foundry-i7e). A core
// name's foundry-cmp id is its name (CONTRACT § Studio), except where K1/K2 named the ids by family: button →
// button-primary, -secondary, -ghost, -destructive, -disabled; card → card, card-elevated; item → list-item, list;
// toggle → chip-filter; radio-group → radio; badge → badge, chip-status. Three core names have no foundry-cmp id and are
// left out by name: field, label (parts of the Fields/Choices groups) and separator (in the Pricing page); 77j's spec
// reads those three by their data-slot.
//   1. CODE PASS, three presets: after data-sink="complete", no scroll, every expected id is in the light and the dark
//      pane; and a full scroll with the wheel to the bottom and back brings no foundry-cmp id the panes did not hold.
//   2. BROWSER PASS, three presets: `foundry check --url <studio>?bundle=<preset> --bundle <preset> --scope
//      [data-foundry-theme]` (no scroll: the audit loads the page itself) reports "(N visible elements)"; the same page,
//      opened here and wheeled to the bottom and back first, is counted the way the audit counts (cli/src/audit.ts
//      `collect`: visible elements in scope, 1×1 inputs aside, every part rendered, no motion, 1440×900, reduced
//      motion). The two counts are equal.
// Run on HEAD e1da1b6 at this batch: 7/7; all 71 foundry-cmp ids in both panes before any scroll, three presets; counts
// equal (Neutral 4078, RawBlock 3798, VoiceBox 4082 visible elements).
import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { previewPane } from "../helpers/person";
import { waitForSink } from "../helpers/sink";
import { repoRoot, writePresetFile } from "../helpers/scratch";

test.use({ viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: "reduce" } });

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const NO_ID = { field: "a part of the Fields group (read by data-slot)", label: "a part of the Choices group (read by data-slot)", separator: "in the Pricing page (read by data-slot)" } as const;
const BY_FAMILY: Record<string, string[]> = {
  button: ["button-primary", "button-secondary", "button-ghost", "button-destructive", "button-disabled"],
  card: ["card", "card-elevated"],
  item: ["list-item", "list"],
  toggle: ["chip-filter"],
  "radio-group": ["radio"],
  badge: ["badge", "chip-status"],
};
const CORE = [...readFileSync(join(repoRoot, "packages", "catalog", "src", "catalog.ts"), "utf8").matchAll(/^\s*core\(\s*"([a-z0-9-]+)"/gm)].map((m) => m[1]!);
const EXPECTED = [...new Set(CORE.filter((n) => !(n in NO_ID)).flatMap((n) => BY_FAMILY[n] ?? [n]))].map((id) => `foundry-cmp-${id}`).sort();

const cmpIds = (page: Page) => page.evaluate(() => Object.fromEntries(["light", "dark"].map((m) => {
  const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
  return [m, pane ? [...new Set(Array.from(pane.querySelectorAll('[data-testid^="foundry-cmp-"]')).map((e) => e.getAttribute("data-testid")!))] : []];
})) as Record<"light" | "dark", string[]>);

const scrollState = (page: Page) => previewPane(page, "light").evaluate((pane) => {
  let s: HTMLElement | null = pane.parentElement;
  while (s && !["auto", "scroll"].includes(getComputedStyle(s).overflowY)) s = s.parentElement;
  return s ? { top: s.scrollTop, max: s.scrollHeight - s.clientHeight } : { top: 0, max: 0 };
});

/** Wheel the preview to its bottom and back to its top, like a person. */
async function fullScroll(page: Page) {
  const box = (await previewPane(page, "light").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, 600);
  for (let i = 0; i < 400; i++) {
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(40);
    const s = await scrollState(page);
    if (s.max - s.top <= 1) break;
  }
  const bottom = await scrollState(page);
  expect(bottom.max - bottom.top, "reached the bottom").toBeLessThanOrEqual(1);
  await page.waitForTimeout(1_000);
  for (let i = 0; i < 400; i++) {
    await page.mouse.wheel(0, -1200);
    await page.waitForTimeout(40);
    if ((await scrollState(page)).top <= 0) break;
  }
  await page.waitForTimeout(1_000);
}

/** The audit's count (cli/src/audit.ts `collect`), with every part rendered and no motion, as the audit reads. */
const auditCount = (page: Page, scope: string) => page.evaluate((sel) => {
  const st = document.createElement("style");
  st.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: auto; } * { content-visibility: visible !important; }";
  document.head.appendChild(st);
  const seen = new Set<Element>();
  let n = 0;
  for (const r of Array.from(document.querySelectorAll(sel))) {
    for (const el of [r, ...Array.from(r.querySelectorAll("*"))]) {
      if (seen.has(el)) continue;
      seen.add(el);
      if (/^(script|style|template|link|meta|title|head|noscript)$/i.test(el.tagName)) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") continue;
      const rect = el.getBoundingClientRect();
      if (el.getClientRects().length === 0) continue;
      if (rect.width <= 1 && rect.height <= 1) continue;
      n++;
    }
  }
  st.remove();
  return n;
}, scope);

test("the expected ids are read from the catalog (every core name but the three without an id)", () => {
  expect(CORE.length, "core names in packages/catalog/src/catalog.ts").toBeGreaterThanOrEqual(63);
  expect(Object.keys(NO_ID).filter((n) => !CORE.includes(n)), "the names left out are catalog names").toEqual([]);
});

for (const preset of PRESETS) {
  test(`CODE PASS: ${preset}: after load and data-sink="complete", no scroll, every catalog component's foundry-cmp id is in both panes; a full scroll adds none`, async ({ page }) => {
    test.setTimeout(5 * 60_000);
    await page.goto(`/?bundle=${preset}`);
    await waitForSink(page, 3 * 60_000);
    const before = await cmpIds(page);
    const missing = (["light", "dark"] as const).flatMap((m) => EXPECTED.filter((id) => !before[m].includes(id)).map((id) => `${m}: ${id}`));
    expect(missing, `${preset}: catalog components not in the DOM before any scroll`).toEqual([]);
    await fullScroll(page);
    const after = await cmpIds(page);
    const late = (["light", "dark"] as const).flatMap((m) => after[m].filter((id) => !before[m].includes(id)).map((id) => `${m}: ${id}`));
    expect(late, `${preset}: foundry-cmp ids that appeared only after scrolling`).toEqual([]);
  });

  test(`BROWSER PASS: ${preset}: foundry check --url on the studio counts the same elements as the page read after a full scroll`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    const dir = mkdtempSync(join(tmpdir(), "foundry-6as-"));
    try {
      const bundle = writePresetFile(preset, dir);
      const url = `http://localhost:5190/?bundle=${preset}`;
      let out = "";
      try {
        out = execFileSync("bun", [join(repoRoot, "cli/src/index.ts"), "check", "--url", url, "--bundle", bundle, "--scope", "[data-foundry-theme]"], { encoding: "utf8", timeout: 6 * 60_000, stdio: ["ignore", "pipe", "pipe"] });
      } catch (e: any) {
        out = `${e.stdout ?? ""}${e.stderr ?? ""}`; // a flagged value exits 1; the count is still reported
      }
      const m = /\((\d+) visible elements\)/.exec(out);
      expect(m, `foundry check reported its element count:\n${out.slice(-2000)}`).not.toBeNull();
      const audited = Number(m![1]);
      await page.goto(`/?bundle=${preset}`);
      await waitForSink(page, 3 * 60_000);
      await fullScroll(page);
      const scrolled = await auditCount(page, "[data-foundry-theme]");
      console.log(`foundry-6as: ${preset}: foundry check (no scroll) ${audited} visible elements; after a full scroll ${scrolled}`);
      expect(scrolled, `${preset}: elements after a full scroll vs foundry check's ${audited}`).toBe(audited);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}
