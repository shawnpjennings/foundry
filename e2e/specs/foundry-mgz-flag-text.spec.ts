// foundry-mgz — a contrast flag says what its number is (BROWSER PASS).
// Codifies the acceptance criteria of foundry-mgz:
//   BROWSER PASS — each flag shows the ratio as N.NN:1 plus the background it fails against, and clicking a flag
//   opens the contrast panel scrolled to that pair; verified on VoiceBox and after edits (W-DoD steps 4-6 state).
//   1. (conditional: only if the owner's tooltip check showed unrelated controls naming the same pair; the notes say it did
//      not, so there is nothing to test for it.)
// Written 2026-10-02. A flag is the button beside a colour control named "<Label>
// fails contrast: …"; the panel's pair is the row button "<fg key> on <bg key>"; role labels come from the engine.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { repoRoot } from "../helpers/studio";
import { choice, controls, field, panel, typeInto } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

/** Role label → key, from @foundry/engine (ROLES) in a bun subprocess. */
function roleKeys(): Record<string, string> {
  const src = join(repoRoot, "packages/engine/src/index.ts");
  const out = execFileSync("bun", ["-e", `const m = await import(${JSON.stringify(src)}); process.stdout.write(JSON.stringify(Object.fromEntries(m.ROLES.map((r) => [r.label, r.key]))))`], { cwd: repoRoot, encoding: "utf8" });
  return JSON.parse(out);
}

const flags = (page: Page) => controls(page).getByRole("button", { name: / fails contrast( in [^:]+)?: / });

/** Every flag: what it shows, and what clicking it opens. */
async function checkFlags(page: Page, keys: Record<string, string>) {
  const n = await flags(page).count();
  expect(n, "flags present").toBeGreaterThan(0);
  const faults: string[] = [];
  for (let i = 0; i < n; i++) {
    const flag = flags(page).nth(i);
    const name = (await flag.getAttribute("aria-label")) ?? "";
    const m = /^(.+) fails contrast(?: in [^:]+)?: (\d+\.\d{2}):1 on (.+?), needs/.exec(name);
    if (!m) { faults.push(`flag name not understood: ${name}`); continue; }
    const [, fgLabel, ratio, bgLabel] = m as unknown as [string, string, string, string];
    const shown = (await flag.innerText()).replace(/\s+/g, " ").trim();
    if (!new RegExp(`^${ratio!.replace(".", "\\.")}:1 on ${bgLabel}$`, "i").test(shown)) faults.push(`${fgLabel}: the flag reads "${shown}", not "${ratio}:1 on ${bgLabel}"`);
    if (!keys[bgLabel!]) faults.push(`${fgLabel}: "${bgLabel}" is not a role's name`);
    await flag.scrollIntoViewIfNeeded();
    await flag.click();
    const contrast = panel(page, "Contrast");
    await expect(contrast).toBeVisible();
    const pair = `${keys[fgLabel!]} on ${keys[bgLabel!]}`;
    // The panel takes focus at the pair's row (light and dark each have one; the flag's is the one focused).
    const at = () => page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      return {
        name: (a?.getAttribute("aria-label") ?? a?.textContent ?? "").trim(),
        inPanel: !!a?.closest('[aria-label="Contrast"]'),
        row: (a?.closest("li") as HTMLElement | null)?.innerText.replace(/\s+/g, " ") ?? "",
      };
    });
    await expect.poll(async () => { const f = await at(); return f.inPanel && f.name === pair; }, { message: `${fgLabel}: the panel opens at ${pair}` }).toBe(true);
    await expect(page.locator("*:focus"), `${pair} is scrolled into view`).toBeInViewport();
    const itemText = (await at()).row;
    if (!itemText.includes(ratio!)) faults.push(`${fgLabel}: the panel's ${pair} row does not show ${ratio} (${itemText})`);
    await contrast.getByRole("button", { name: "Close the contrast panel" }).click();
    await expect(contrast).toBeHidden();
  }
  return faults;
}

test.describe("foundry-mgz — flags name their ratio and surface", () => {
  test("BROWSER PASS: on VoiceBox every flag reads N.NN:1 on <surface>, and clicking it opens the panel at that pair", async ({ page }) => {
    const keys = roleKeys();
    await page.goto("/?bundle=voicebox");
    expect(await checkFlags(page, keys)).toEqual([]);
  });

  test("BROWSER PASS: after W-DoD steps 4-6's edits (Canvas #123456, radius 12, hover invert) the flags still say what they are", async ({ page }) => {
    const keys = roleKeys();
    await page.goto("/?bundle=voicebox");
    await typeInto(field(page, "Canvas background"), "#123456");
    await typeInto(field(page, "Radius radius"), "12");
    await choice(page, "Hover", "invert").click();
    await expect.poll(() => flags(page).count(), { message: "more flags once the canvas is dark blue" }).toBeGreaterThan(6);
    expect(await checkFlags(page, keys)).toEqual([]);
    // the step-6 fix still clears the Warning flag
    await typeInto(field(page, "Warning warning"), "#854D0E");
    await expect(controls(page).getByRole("button", { name: /^Warning fails contrast( in [^:]+)?:/ })).toHaveCount(0);
  });
});
