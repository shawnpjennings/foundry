// U8 — sidebar and page-header editors (foundry-m1m)
// Codifies the acceptance spec § U8 — sidebar and page-header editors (BROWSER PASS: this
// file + foundry-m1m-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
// 2026-09-29: the DESIGN.md block is `foundry`, renamed from `x-foundry`.
//
// CODE PASS ("bun test passes") names no file and has no locked unit file (CONTRACT.md).
//
// Control keys (CONTRACT.md § Controls, schema keys): the sidebar colours are the roles `sidebar`,
// `sidebar-foreground`, `sidebar-accent`, `sidebar-border` and `sidebar-ring`, and the header colours
// are `header`, `header-foreground` and `header-border`. The enums are `sidebar-menu`
// (solid/translucent/inverted), `sidebar-menu-accent` (subtle/bold) and `header-sticky` (true/false).
// **(T0)** The scalars are `sidebar-width` and `header-height`, named on the pattern of `sidebar-menu`.
// 2026-10-04, decision 18 (foundry-6as): the sink mounts most specimens after its
// first paint; AC 3 now waits for both panes to read data-sink="complete" (e2e/helpers/sink.ts) before it snapshots the catalog components and times the edits.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { openStudio, tid, pane, repoRoot, setHex, msToChange } from "../helpers/studio";
import { waitForSink } from "../helpers/sink";

const SECTIONS = ["color", "type", "shape", "space", "elevation", "behavior", "icons", "sidebar", "header"];
const CONTROL = '[data-testid^="foundry-control-"]';
const SIDEBAR_COLORS = ["sidebar", "sidebar-foreground", "sidebar-accent", "sidebar-border", "sidebar-ring"];
const HEADER_COLORS = ["header", "header-foreground", "header-border"];

async function openControls(page: Page) {
  await openStudio(page);
  await expect(tid(page, "foundry-controls")).toBeVisible();
}

async function openSection(page: Page, sec: string) {
  const s = tid(page, `foundry-ctl-${sec}`);
  await expect(s, `section foundry-ctl-${sec}`).toBeAttached();
  const shown = async () => (await s.locator(CONTROL).filter({ visible: true }).count()) > 0;
  if (!(await shown())) await tid(page, `foundry-ctl-${sec}-toggle`).click();
  await expect.poll(shown, { message: `section ${sec} expanded` }).toBe(true);
}

/** A control inside its section, visible, with exactly one tier badge. */
async function expectControl(section: Locator, key: string): Promise<Locator> {
  const c = section.getByTestId(`foundry-control-${key}`);
  await expect(c, `control ${key}`).toBeVisible();
  const badges = (await c.getByTestId("foundry-tier-token").count()) + (await c.getByTestId("foundry-tier-variant").count());
  expect(badges, `control ${key} has a tier badge`).toBe(1);
  return c;
}

/**
 * Computed styles of the catalog components in both panes. These are the foundry-cmp-* elements
 * outside the Pages section and outside any foundry-page-* surface, since those surfaces are what
 * U8 edits drive.
 */
async function catalogSnapshot(page: Page): Promise<string[]> {
  await expect(pane(page, "light").locator('[data-testid^="foundry-cmp-"]').first()).toBeAttached();
  return page.evaluate(() => {
    const props = ["color", "background-color", "border-top-color", "border-top-width", "border-radius", "box-shadow", "font-family", "font-size", "padding-top", "width", "height", "position"];
    const out: string[] = [];
    for (const mode of ["light", "dark"]) {
      const p = document.querySelector(`[data-testid="foundry-preview-${mode}"]`);
      if (!p) continue;
      const els = Array.from(p.querySelectorAll('[data-testid^="foundry-cmp-"]'))
        .filter((e) => !e.closest('[data-testid^="foundry-page-"], [data-testid="foundry-section-pages"]'))
        .slice(0, 200);
      for (const e of els) { const cs = getComputedStyle(e); out.push(`${mode} ${e.getAttribute("data-testid")}: ${props.map((k) => cs.getPropertyValue(k)).join(" | ")}`); }
    }
    return out;
  });
}

test("1. foundry-ctl-sidebar: rail colours, width, menu solid/translucent/inverted, accent subtle/bold, each with a tier badge", async ({ page }) => {
  await openControls(page);
  await openSection(page, "sidebar");
  const sec = tid(page, "foundry-ctl-sidebar");
  for (const k of SIDEBAR_COLORS) {
    await expectControl(sec, k);
    await expect(sec.getByTestId(`foundry-hex-${k}`), `${k} hex field`).toBeVisible();
    await expect(sec.getByTestId(`foundry-picker-${k}`), `${k} picker`).toBeAttached();
  }
  await expectControl(sec, "sidebar-width");
  await expect(sec.getByTestId("foundry-input-sidebar-width")).toBeVisible();
  await expectControl(sec, "sidebar-menu");
  for (const v of ["solid", "translucent", "inverted"]) await expect(sec.getByTestId(`foundry-option-sidebar-menu-${v}`)).toBeVisible();
  await expectControl(sec, "sidebar-menu-accent");
  for (const v of ["subtle", "bold"]) await expect(sec.getByTestId(`foundry-option-sidebar-menu-accent-${v}`)).toBeVisible();
});

test("2. foundry-ctl-header: background/text/border, height, sticky, each with a tier badge", async ({ page }) => {
  await openControls(page);
  await openSection(page, "header");
  const sec = tid(page, "foundry-ctl-header");
  for (const k of HEADER_COLORS) {
    await expectControl(sec, k);
    await expect(sec.getByTestId(`foundry-hex-${k}`), `${k} hex field`).toBeVisible();
  }
  await expectControl(sec, "header-height");
  await expect(sec.getByTestId("foundry-input-header-height")).toBeVisible();
  await expectControl(sec, "header-sticky");
  for (const v of ["true", "false"]) await expect(sec.getByTestId(`foundry-option-header-sticky-${v}`)).toBeVisible();
});

test("3. edits drive K5's surfaces within 100 ms and change nothing in the catalog components", async ({ page }) => {
  await openControls(page);
  await waitForSink(page);
  const rail = pane(page, "light").getByTestId("foundry-page-sidebar").first();
  const header = pane(page, "light").getByTestId("foundry-page-header").first();
  await expect(rail).toBeAttached();
  await expect(header).toBeAttached();
  const before = await catalogSnapshot(page);

  await openSection(page, "sidebar");
  const railMs = await msToChange(rail, "background-color", () => setHex(page, "sidebar", "#123456"));
  expect(railMs, "ms from input to the rail's background change").toBeLessThanOrEqual(100);

  await openSection(page, "header");
  const headerMs = await msToChange(header, "background-color", () => setHex(page, "header", "#654321"));
  expect(headerMs, "ms from input to the page header's background change").toBeLessThanOrEqual(100);

  await page.waitForTimeout(200);
  expect(await catalogSnapshot(page), "catalog components after the sidebar and header edits").toEqual(before);
});

test("4. the sidebar group exports as --sidebar-* keys in theme.css and under foundry.sidebar in DESIGN.md", async () => {
  // The UI half (edits reach the bundle) is AC 3. This is the export half, on the engine directly.
  const engine = join(repoRoot, "packages", "engine", "src", "index.ts");
  const code = `const m = await import(${JSON.stringify(engine)});
for (const n of ["presets", "exportFiles"]) if (m[n] === undefined) { console.error('not built: @foundry/engine export "' + n + '"'); process.exit(1); }
const b = JSON.parse(JSON.stringify(m.presets.neutral));
b.modes.light.roles.sidebar = "#123456";
b.sidebar = { ...b.sidebar, width: "288px", menu: "inverted", menuAccent: "bold" };
const files = m.exportFiles(b);
process.stdout.write(JSON.stringify({ theme: files["design/theme.css"] ?? null, design: files["design/DESIGN.md"] ?? null }));`;
  const r = spawnSync("bun", ["-e", code], { cwd: repoRoot, encoding: "utf8" });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || String(r.error)).trim());
  const { theme, design } = JSON.parse(r.stdout) as { theme: string | null; design: string | null };

  expect(theme, "design/theme.css exported").toBeTruthy();
  for (const k of SIDEBAR_COLORS) {
    expect(theme!, `theme.css declares --${k}`).toMatch(new RegExp(`--${k}\\s*:`));
  }

  expect(design, "design/DESIGN.md exported").toBeTruthy();
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(design!)?.[1] ?? "";
  expect(fm, "DESIGN.md has front matter").not.toBe("");
  const lines = fm.split(/\r?\n/);
  const xi = lines.findIndex((l) => /^["']?foundry["']?:\s*$/.test(l));
  expect(xi, "front matter has a top-level foundry: block").toBeGreaterThanOrEqual(0);
  const xblock: string[] = [];
  for (const l of lines.slice(xi + 1)) { if (l.trim() && !/^\s/.test(l)) break; xblock.push(l); }
  const si = xblock.findIndex((l) => /^\s+["']?sidebar["']?:/.test(l));
  expect(si, "foundry has a sidebar key").toBeGreaterThanOrEqual(0);
  const indent = /^(\s*)/.exec(xblock[si])![1].length;
  const sblock = [xblock[si]];
  for (const l of xblock.slice(si + 1)) { if (l.trim() && /^(\s*)/.exec(l)![1].length <= indent) break; sblock.push(l); }
  const sidebarText = sblock.join("\n");
  expect(sidebarText, "foundry.sidebar carries the edited menu style").toContain("inverted");
  expect(sidebarText, "foundry.sidebar carries the edited width").toContain("288px");
});
