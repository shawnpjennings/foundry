// foundry-cw0 — the header fits at 1024 (CODE PASS).
// Codifies the acceptance criteria of foundry-cw0:
//   CODE PASS — bun test passes.
//   1. Nothing in the header is clipped at 1024 (the browser spec, e2e/specs/foundry-cw0-header-fits.spec.ts, plays it
//      in the studio).
// The fix is in the header's own parts: packages/editor/src/studio/Header.tsx and the chrome's stylesheet
// (packages/editor/src/chrome/chrome.css: the wordmark keeps its F mark below 1200px, a long bundle name gives way
// first). This unit test renders that component with its stylesheet and fonts, as built, in a headless Chromium page
// (Bun.build bundles them; no studio, no dev server), and measures every control in the band at 1024 and 1440, with
// and without the UNSAVED flag, in both chrome modes, with a long library name.
// Written 2026-10-02.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { withPage } from "../../../e2e/helpers/browser.ts";

const root = join(import.meta.dir, "..", "..", "..");
const LONG = "VoiceBox (imported) Velvet, the long-named copy the owner keeps for client work";
let dir = "";
let url = "";

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "foundry-cw0-"));
  const entry = join(dir, "entry.tsx");
  writeFileSync(entry, `
import { createElement as h } from ${JSON.stringify(join(root, "packages/editor/node_modules/react/index.js"))};
import { flushSync } from ${JSON.stringify(join(root, "apps/studio/node_modules/react-dom/index.js"))};
import { createRoot } from ${JSON.stringify(join(root, "apps/studio/node_modules/react-dom/client.js"))};
import { Header } from ${JSON.stringify(join(root, "packages/editor/src/studio/Header.tsx"))};
import ${JSON.stringify(join(root, "packages/editor/src/chrome/fonts.ts"))};
import ${JSON.stringify(join(root, "packages/editor/src/chrome/chrome.css"))};
let reactRoot = null;
window.renderHeader = (name, dirty, chrome) => {
  reactRoot ??= createRoot(document.getElementById("root"));
  flushSync(() => reactRoot.render(h("div", { className: "foundry-chrome", "data-chrome": chrome }, h("header", { className: "fc-header" }, h(Header, {
    name, kind: "Library", entries: [{ id: "a", name, kind: "Library" }], current: "a", onPick() {},
    actions: { canRename: true, canDelete: true, canRevert: () => dirty, revert: null, onRename() {}, onRevert() {}, onExport() {}, onDelete() {} },
    dirtyFlag: dirty ? h("span", { className: "fc-flag fc-flag--dirty" }, "Unsaved") : null,
    drawerOpen: false, importOpen: false, onImport() {}, onImportFile() {}, onSave() {}, onToggleDrawer() {}, chrome, onToggleChrome() {},
  })))));
};
`);
  // `bun build` in a subprocess: Bun.build inside the test runner does not resolve the engine's own dependencies.
  // Development React: the bundle's JSX is compiled for the dev runtime (jsxDEV).
  // A classic script (iife) and a stylesheet next to an index.html, opened as a file: big bundles are not pushed
  // through the browser protocol (two in a row stalled it).
  const out = Bun.spawnSync([process.execPath, "build", entry, "--outdir", join(dir, "out"), "--target", "browser", "--format", "iife", "--define", 'process.env.NODE_ENV="development"'], { cwd: root, stdout: "pipe", stderr: "pipe" });
  if (out.exitCode !== 0) throw new Error(`bundle failed: ${out.stdout.toString()}${out.stderr.toString()}`);
  writeFileSync(join(dir, "index.html"), `<!doctype html><html><head><link rel="stylesheet" href="out/entry.css"><style>body{margin:0}</style></head><body><div id="root"></div><script src="out/entry.js"></script></body></html>`);
  url = `file://${join(dir, "index.html")}`;
}, 120_000);
afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

/** Load the bundle once into a page; renders and measures happen in that page. */
async function inPage<T>(fn: (render: (name: string, dirty: boolean, chrome: "light" | "dark", width: number) => Promise<string[]>, page: Page) => Promise<T>): Promise<T> {
  return withPage(async (page) => {
    await page.goto(url);
    await page.waitForFunction(() => typeof (window as any).renderHeader === "function");
    const render = async (name: string, dirty: boolean, chrome: "light" | "dark", width: number) => {
      await page.setViewportSize({ width, height: 200 });
      await page.evaluate(([n, d, c]) => (window as any).renderHeader(n, d, c), [name, dirty, chrome] as const);
      await page.evaluate(() => document.fonts.ready);
      return page.evaluate((w) => {
        const header = document.querySelector(".fc-header") as HTMLElement;
        const out: string[] = [];
        const items = Array.from(header.querySelectorAll("button, [role='button'], a, input, .fc-flag")).filter((e) => e.getClientRects().length > 0);
        if (items.length < 6) out.push(`only ${items.length} controls rendered`);
        for (const e of items) {
          const r = e.getBoundingClientRect();
          const label = (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 40);
          if (r.right > w + 0.5) out.push(`"${label}" ends at ${Math.round(r.right)}px`);
          if (r.left < -0.5) out.push(`"${label}" starts at ${Math.round(r.left)}px`);
        }
        if (header.scrollWidth > header.clientWidth + 1) out.push(`band content ${header.scrollWidth}px in ${header.clientWidth}px`);
        return out;
      }, width);
    };
    return fn(render, page);
  });
}

describe("foundry-cw0 CODE PASS — the header band, rendered with its stylesheet", () => {
  test("1024 and 1440, light and dark chrome, a long library name, with and without UNSAVED: every control inside the window", async () => {
    const found = await inPage(async (render) => {
      const out: string[] = [];
      for (const width of [1024, 1440]) for (const chrome of ["light", "dark"] as const) for (const dirty of [false, true]) {
        out.push(...(await render(LONG, dirty, chrome, width)).map((f) => `${width} ${chrome}${dirty ? " UNSAVED" : ""}: ${f}`));
      }
      return out;
    });
    expect(found).toEqual([]);
  }, 120_000);

  test("a long name gives way first: at 1024 the name is cut with an ellipsis, and every button keeps its whole box", async () => {
    const cut = await inPage(async (render, page) => {
      await render(LONG, true, "light", 1024);
      return page.evaluate(() => {
        const text = document.querySelector(".fc-header [aria-haspopup='listbox']")!;
        const leaf = Array.from(text.querySelectorAll("*")).find((e) => e.children.length === 0 && (e.textContent ?? "").includes("VoiceBox")) as HTMLElement;
        const buttons = Array.from(document.querySelectorAll(".fc-header button")).filter((b) => b !== text) as HTMLElement[];
        return {
          nameCut: leaf.scrollWidth > leaf.clientWidth,
          ellipsis: getComputedStyle(leaf).textOverflow,
          squeezed: buttons.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.getAttribute("aria-label") ?? b.textContent),
        };
      });
    });
    expect(cut.nameCut, "the long name is what gives").toBe(true);
    expect(cut.ellipsis).toBe("ellipsis");
    expect(cut.squeezed, "no button is squeezed").toEqual([]);
  }, 120_000);
});
