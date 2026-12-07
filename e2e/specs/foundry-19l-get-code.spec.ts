// U4 — Get Code drawer and bundle download (foundry-19l)
// Codifies the acceptance spec § U4 — Get Code drawer and bundle download (BROWSER PASS:
// this file + foundry-19l-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CODE PASS ("passes") names neither a file nor an API, so it has no locked unit file here
// (e2e/helpers/CONTRACT.md § Walks for GUI beads).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { openStudio, tid, setHex, clipboardText, repoRoot } from "../helpers/studio";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const TABS = ["designmd", "css", "tailwind", "tokens", "handoff", "install", "registry"] as const;

/**
 * The export set (e2e/helpers/CONTRACT.md § "The export set"). ACCEPTANCE U4 AC 4 lists six files
 * plus design/registry/**; it predates the blind review, which added fonts.css (#2) and LICENSES.md
 * (#16). W-DoD step 10 and E4 AC 4 name the full set, so this spec asserts the reconciled set.
 */
const EXPORT_FILES = [
  "design/DESIGN.md", "design/fonts.css", "design/theme.css", "design/tailwind.css",
  "design/tokens.json", "design/HANDOFF.md", "design/LICENSES.md", "design/bundle.foundry.json",
];

/** Trailing whitespace and line endings do not count. */
const norm = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();

async function openCode(page: Page) {
  const drawer = tid(page, "foundry-drawer");
  await expect(tid(page, "foundry-open-code")).toBeVisible();
  if (!(await drawer.isVisible())) await tid(page, "foundry-open-code").click();
  await expect(drawer).toBeVisible();
}

async function showTab(page: Page, tab: string): Promise<string> {
  await tid(page, `foundry-code-${tab}`).click();
  const content = tid(page, "foundry-code-content");
  await expect(content).toBeVisible();
  await expect.poll(async () => (await content.innerText()).trim().length, { message: `${tab} tab shows content` }).toBeGreaterThan(0);
  return content.innerText();
}

/** Run the engine in a bun subprocess and return stdout (the Playwright runner is Node). */
function engineEval(body: string): string {
  const src = join(repoRoot, "packages/engine/src/index.ts");
  const script = `const m = await import(${JSON.stringify(src)});\n${body}`;
  try {
    return execFileSync("bun", ["-e", script], { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e: any) {
    throw new Error(`engine subprocess failed: ${String(e.stderr ?? e.message).trim()}`);
  }
}

/** Entry names of a zip archive, read from its central directory (no zip library in the repo). */
function zipEntries(buf: Buffer): string[] {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("download is not a zip: no end-of-central-directory record");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const names: string[] = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error(`zip: bad central-directory header at ${p}`);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    names.push(buf.toString("utf8", p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

/** Milliseconds from the last user input to the first frame where the selected element's text changed. */
async function msToTextChange(page: Page, selector: string, action: () => Promise<void>, timeoutMs = 5_000): Promise<number> {
  await page.evaluate((sel) => {
    const w = window as any;
    const text = () => document.querySelector(sel)?.textContent ?? "";
    const initial = text();
    w.__fdyX = { start: 0, hit: 0 };
    const mark = () => { if (!w.__fdyX.hit) w.__fdyX.start = performance.now(); };
    for (const ev of ["input", "keydown", "pointerdown", "change"]) window.addEventListener(ev, mark, true);
    const tick = () => { if (text() !== initial) { w.__fdyX.hit = performance.now(); return; } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, selector);
  await action();
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const t = await page.evaluate(() => (window as any).__fdyX as { start: number; hit: number });
    if (t.hit) return t.hit - t.start;
    await page.waitForTimeout(25);
  }
  return Infinity;
}

test.describe("U4 Get Code (foundry-19l)", () => {
  test("1. the seven tabs exist and each shows content", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await openCode(page);
    for (const tab of TABS) {
      await expect(tid(page, `foundry-code-${tab}`)).toBeVisible();
      await showTab(page, tab);
    }
  });

  test("2. the DESIGN.md tab equals the engine's export for the current bundle", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await openCode(page);
    const shown = await showTab(page, "designmd");
    const expected = engineEval(
      `if (typeof m.exportDesignMd !== "function" || !m.presets?.rawblock) { console.error('not built: @foundry/engine export "exportDesignMd"/"presets"'); process.exit(1) }\n` +
      `process.stdout.write(m.exportDesignMd(m.presets.rawblock));`,
    );
    expect(norm(shown)).toBe(norm(expected));
  });

  test("3. Copy on each tab writes that tab's text to the clipboard", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await openCode(page);
    for (const tab of TABS) {
      const shown = await showTab(page, tab);
      await page.evaluate(() => navigator.clipboard.writeText("__foundry_clipboard_sentinel__"));
      await tid(page, "foundry-code-copy").click();
      await expect.poll(async () => norm(await clipboardText(page)), { message: `clipboard after Copy on ${tab}` }).toBe(norm(shown));
    }
  });

  test("4. Download bundle gives a zip of exactly the export set", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await openCode(page);
    const [dl] = await Promise.all([page.waitForEvent("download"), tid(page, "foundry-download-bundle").click()]);
    const path = await dl.path();
    const entries = zipEntries(readFileSync(path)).filter((n) => !n.endsWith("/"));
    const registry = entries.filter((n) => n.startsWith("design/registry/"));
    const rest = entries.filter((n) => !n.startsWith("design/registry/")).sort();
    expect(rest).toEqual([...EXPORT_FILES].sort());
    expect(registry.length, "design/registry/** has entries").toBeGreaterThan(0);
    expect(registry).toContain("design/registry/registry.json");
  });

  test("5. editing a token with the drawer open updates the CSS tab within 500 ms", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await openCode(page);
    await showTab(page, "css");
    const ms = await msToTextChange(page, '[data-testid="foundry-code-content"]', () => setHex(page, "background", "#123456"));
    expect(ms, `CSS tab latency ${ms} ms`).toBeLessThanOrEqual(500);
  });

  test("6. with dark unset every tab shows the unset note and the CSS tab has no dark block", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" }); // RawBlock's dark mode is unset
    await openCode(page);
    for (const tab of TABS) {
      const text = await showTab(page, tab);
      const note = tid(page, "foundry-unset-note");
      await expect(note, `unset note on the ${tab} tab`).toBeVisible();
      await expect(note).toContainText("dark is unset and not exported; use --include-unset");
      if (tab === "css") {
        expect(text).not.toMatch(/\.dark\b/);
        expect(text).not.toMatch(/\[data-mode=["']?dark/);
      }
    }
  });
});
