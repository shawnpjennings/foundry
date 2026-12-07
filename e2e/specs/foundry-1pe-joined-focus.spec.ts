// foundry-1pe — a focused button inside a joined button group keeps its whole focus border (BROWSER PASS).
// Codifies the acceptance criteria of foundry-1pe:
//   BROWSER PASS — in RawBlock (border-grow focus), a focused button that is not first in a joined button group shows the
//   heavy focus border on all four sides (left included), both panes; in Neutral and VoiceBox the joined buttons' focus
//   look and the group's width are unchanged; foundry check --states on the studio reports no button-secondary focus
//   mismatch for RawBlock
//   1. The join keeps its single shared divider at rest (foundry-bst) in every preset.
// Found by the full run on HEAD d923206 (2026-10-14): the group's `border-l-0!` (foundry-bst, 149c2a9) also beat
// border-grow's focus width, so a focused joined button had no left focus edge.
//
// Per preset, both panes, the kitchen sink's "Theme file" group (Duplicate · Rename · Export): Rename takes keyboard
// focus (Tab from Duplicate, so :focus-visible holds). RawBlock: Rename's four border widths are --bw-heavy, and its left
// focus border sits over Duplicate's right border (one heavy line at the seam, not two lines). Neutral and VoiceBox:
// nothing moves on focus (the group's width and where Rename's content starts are as at rest). Rest: every member after
// the first has a 0 leading border (bst). Then `foundry check --states` on the studio for RawBlock lists no
// button-secondary focus row.
import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { waitForSink } from "../helpers/sink";
import { openStudio, repoRoot, type Preset } from "../helpers/studio";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];

/** Rename's and Duplicate's boxes and borders, and the group's width, in a pane. */
const measure = (page: Page, mode: "light" | "dark") =>
  page.evaluate((m) => {
    const pane = document.querySelector(`[data-mode="${m}"][data-sink]`)!;
    const group = pane.querySelector('[data-slot="button-group"][aria-label="Theme file"]') as HTMLElement;
    const [dup, ren] = [...group.querySelectorAll('[data-slot="button"]')] as HTMLElement[];
    const w = (el: HTMLElement) => { const cs = getComputedStyle(el); return [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(parseFloat); };
    const heavy = parseFloat(getComputedStyle(pane).getPropertyValue("--bw-heavy"));
    return {
      focused: document.activeElement === ren && ren.matches(":focus-visible"),
      ren: w(ren), dupRightBorder: w(dup)[1]!,
      renLeft: ren.getBoundingClientRect().left, dupRight: dup.getBoundingClientRect().right,
      renContentLeft: ren.getBoundingClientRect().left + w(ren)[3]!,
      groupWidth: group.getBoundingClientRect().width, heavy,
    };
  }, mode);

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: a focused joined button keeps its whole focus look; the seam stays one line`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    for (const mode of ["light", "dark"] as const) {
      const pane = page.locator(`[data-mode="${mode}"][data-sink]`);
      const group = pane.locator('[data-slot="button-group"][aria-label="Theme file"]');
      await group.scrollIntoViewIfNeeded();
      const rest = await measure(page, mode);
      expect(rest.ren[3], `${preset} ${mode}: at rest Rename shares Duplicate's border (bst)`).toBe(0);
      await group.getByRole("button", { name: "Duplicate" }).focus();
      await page.keyboard.press("Tab");
      const f = await measure(page, mode);
      expect(f.focused, `${preset} ${mode}: Rename has keyboard focus`).toBe(true);
      if (preset === "rawblock") {
        expect(f.ren, `${preset} ${mode}: Rename's four borders are --bw-heavy`).toEqual([f.heavy, f.heavy, f.heavy, f.heavy]);
        expect(f.renLeft, `${preset} ${mode}: Rename's left focus border covers Duplicate's right border`).toBeCloseTo(f.dupRight - f.dupRightBorder, 0);
      } else {
        expect(f.renContentLeft, `${preset} ${mode}: Rename's content does not move on focus`).toBeCloseTo(rest.renContentLeft, 1);
        expect(f.groupWidth, `${preset} ${mode}: the group's width does not change on focus`).toBeCloseTo(rest.groupWidth, 1);
      }
      await page.keyboard.press("Escape");
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    }
  });
}

test("BROWSER PASS: foundry check --states on the studio lists no button-secondary focus mismatch for RawBlock", async ({ page, baseURL }) => {
  test.setTimeout(600_000);
  await openStudio(page, { bundle: "rawblock" });
  await waitForSink(page);
  const dir = mkdtempSync(join(tmpdir(), "foundry-1pe-"));
  try {
    const bundle = join(dir, "rawblock.foundry.json");
    const json = execFileSync("bun", ["-e", `import { presets } from "./packages/engine/src/presets/index.ts"; console.log(JSON.stringify(presets.rawblock))`], { cwd: repoRoot, encoding: "utf8" });
    writeFileSync(bundle, json);
    let out = "";
    try {
      out = execFileSync("bun", ["cli/src/index.ts", "check", "--url", `${baseURL}/?bundle=rawblock`, "--bundle", bundle, "--scope", "[data-foundry-theme]", "--states", "--json"], { cwd: repoRoot, encoding: "utf8", timeout: 500_000, maxBuffer: 64 << 20 });
    } catch (e) {
      out = String((e as { stdout?: string }).stdout ?? ""); // exit 1 also covers other findings; read the report
    }
    const states = (JSON.parse(out) as { states: { family: string; state: string; property: string }[] }).states;
    expect(states.filter((s) => s.family === "button-secondary" && s.state === "focus").map((s) => s.property)).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
