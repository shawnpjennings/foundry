// Shared helpers for the locked browser specs (T0, foundry-c7u). See ./CONTRACT.md.
// Runs under Playwright (Node). Colours are compared as 8-bit sRGB read back through a canvas, so
// rgb(), oklch(), color-mix() and color(srgb …) all compare on the same footing.
import { expect, type Locator, type Page } from "@playwright/test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const fixturePath = (name: string) => join(repoRoot, "fixtures", "design-md", name);

export type Preset = "neutral" | "rawblock" | "voicebox";
export type ModeName = "light" | "dark";
export type RGBA = [number, number, number, number];

/** Open the studio at `/` with an optional `?bundle=` and `?mode=` (U1 AC 9). */
export async function openStudio(page: Page, opts: { bundle?: string; mode?: ModeName; path?: string } = {}) {
  const q = new URLSearchParams();
  if (opts.bundle) q.set("bundle", opts.bundle);
  if (opts.mode) q.set("mode", opts.mode);
  const qs = q.toString();
  await page.goto(`${opts.path ?? "/"}${qs ? `?${qs}` : ""}`);
}

/** Collect console errors and page errors from now on. */
export function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

export const tid = (page: Page | Locator, id: string) => page.getByTestId(id);
export const pane = (page: Page, mode: ModeName) => page.getByTestId(`foundry-preview-${mode}`);
/** A component inside one preview pane, e.g. cmp(page, "light", "button-primary"). */
export const cmp = (page: Page, mode: ModeName, name: string) => pane(page, mode).getByTestId(`foundry-cmp-${name}`).first();
/** A states-row cell inside one preview pane, e.g. stateCell(page, "light", "primary", "hover"). */
export const stateCell = (page: Page, mode: ModeName, variant: string, state: string) =>
  pane(page, mode).getByTestId(`foundry-state-${variant}-${state}`).first();

/** Computed style properties of the first matching element. */
export async function styleOf(loc: Locator, props: string[], pseudo?: string): Promise<Record<string, string>> {
  await expect(loc).toBeAttached();
  return loc.evaluate(
    (el, [ps, pseudoEl]) => {
      const cs = getComputedStyle(el, (pseudoEl as string | undefined) ?? null);
      return Object.fromEntries((ps as string[]).map((p) => [p, cs.getPropertyValue(p)]));
    },
    [props, pseudo] as const,
  );
}
export const styleProp = async (loc: Locator, prop: string, pseudo?: string) => (await styleOf(loc, [prop], pseudo))[prop];

/** Resolve any CSS colour expression (e.g. "var(--primary)", "color-mix(…)") to sRGB inside a scope element. */
export async function rgbaIn(scope: Locator, cssColor: string): Promise<RGBA> {
  await expect(scope).toBeAttached();
  return scope.evaluate((el, c) => {
    const probe = document.createElement("span");
    probe.style.color = c;
    el.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = computed;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3]] as [number, number, number, number];
  }, cssColor);
}

/** A computed colour property of an element, as sRGB. */
export async function rgbaOf(loc: Locator, prop: string): Promise<RGBA> {
  const v = await styleProp(loc, prop);
  return rgbaIn(loc, v);
}

/** Parse a literal "rgb(r, g, b)" / "#rrggbb" for expectations that ACCEPTANCE states as literals. */
export function lit(c: string): RGBA {
  const s = c.trim().toLowerCase();
  let m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(s);
  if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 255];
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 255 : Math.round(+m[4] * 255)];
  throw new Error(`lit(): not a literal colour: ${c}`);
}

export const sameColor = (a: RGBA, b: RGBA, tol = 2) => a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 3 : tol));
export function expectColor(actual: RGBA, expected: RGBA, what: string, tol = 2) {
  expect(sameColor(actual, expected, tol), `${what}: got rgba(${actual.join(",")}) expected rgba(${expected.join(",")})`).toBe(true);
}

/** WCAG relative luminance of an sRGB colour. */
export function luminance([r, g, b]: RGBA): number {
  const f = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Force a state on an element the way the catalog contract says (data-force-state). */
export async function forceState(loc: Locator, state: string | null) {
  await loc.evaluate((el, s) => (s ? el.setAttribute("data-force-state", s) : el.removeAttribute("data-force-state")), state);
}

/** Integer px from a computed length ("5px" → 5). */
export const px = (v: string) => Math.round(parseFloat(v));

/** Strip quotes from the first family of a computed font-family. */
export const firstFamily = (ff: string) => ff.split(",")[0].trim().replace(/^["']|["']$/g, "");

/** Pick a bundle in the switcher by its visible name. */
export async function pickBundle(page: Page, name: string) {
  await page.getByTestId("foundry-switcher").click();
  await page.getByTestId("foundry-switcher-list").getByText(name, { exact: true }).first().click();
}

/** Type a value into a colour control's hex field and commit it. */
export async function setHex(page: Page, key: string, value: string) {
  const f = page.getByTestId(`foundry-hex-${key}`);
  await f.fill(value);
  await f.press("Enter");
}

/** Type a value into a scalar control and commit it. */
export async function setInput(page: Page, key: string, value: string) {
  const f = page.getByTestId(`foundry-input-${key}`);
  await f.fill(value);
  await f.press("Enter");
}

/** Choose an enum value (variant, sidebar menu, …). */
export const setOption = (page: Page, key: string, value: string) => page.getByTestId(`foundry-option-${key}-${value}`).click();

/** Choose from a role chooser that is either a native <select> or a button with options. */
export async function chooseRole(chooser: Locator, role: string, label?: string) {
  const tag = await chooser.evaluate((el) => el.tagName);
  if (tag === "SELECT") {
    const opts = await chooser.locator("option").evaluateAll((os) => os.map((o) => ({ v: (o as HTMLOptionElement).value, t: o.textContent?.trim() ?? "" })));
    const hit = opts.find((o) => o.v === role || o.t === role || (label && o.t === label));
    if (!hit) throw new Error(`chooseRole: no option ${role}/${label} in ${JSON.stringify(opts)}`);
    await chooser.selectOption(hit.v);
    return;
  }
  await chooser.click();
  const page = chooser.page();
  const byLabel = label ? page.getByRole("option", { name: label, exact: true }) : null;
  if (byLabel && (await byLabel.count())) return byLabel.first().click();
  await page.getByRole("option", { name: role, exact: true }).first().click();
}

/** Click an opener only when the panel it opens is not already visible. */
export async function ensureOpen(page: Page, openerId: string, panelId: string) {
  const panel = page.getByTestId(panelId);
  if (!(await panel.isVisible())) await page.getByTestId(openerId).click();
  await expect(panel).toBeVisible();
}

/** Drop a file on an element with a synthetic DataTransfer (what a person's drag-and-drop does). */
export async function dropFile(target: Locator, fileName: string, text: string, type = "text/markdown") {
  const dt = await target.page().evaluateHandle(
    ([n, t, ty]) => { const d = new DataTransfer(); d.items.add(new File([t], n, { type: ty })); return d; },
    [fileName, text, type] as const,
  );
  for (const ev of ["dragenter", "dragover", "drop"]) await target.dispatchEvent(ev, { dataTransfer: dt });
}

/**
 * Latency, measured inside the page, from the last user input event (input / keydown / pointerdown)
 * to the first animation frame where `prop` of `target` differs from its value before `action`.
 * `prop` is any computed property, including custom properties ("--background").
 * Returns Infinity if nothing changed within `timeoutMs`.
 */
export async function msToChange(target: Locator, prop: string, action: () => Promise<void>, timeoutMs = 5_000): Promise<number> {
  await target.evaluate((el, p) => {
    const w = window as unknown as { __fdyT: { start: number; hit: number } };
    const initial = getComputedStyle(el).getPropertyValue(p);
    w.__fdyT = { start: 0, hit: 0 };
    const mark = () => { if (!w.__fdyT.hit) w.__fdyT.start = performance.now(); };
    for (const ev of ["input", "keydown", "pointerdown", "change"]) window.addEventListener(ev, mark, true);
    const tick = () => {
      if (getComputedStyle(el).getPropertyValue(p) !== initial) { w.__fdyT.hit = performance.now(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, prop);
  await action();
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const t = await target.evaluate(() => (window as unknown as { __fdyT: { start: number; hit: number } }).__fdyT);
    if (t.hit) return t.hit - t.start;
    await target.page().waitForTimeout(25);
  }
  return Infinity;
}

/** The failing count shown by the contrast summary (first integer in its text). */
export async function failingCount(page: Page): Promise<number> {
  const t = (await page.getByTestId("foundry-contrast-summary").innerText()).match(/\d+/);
  if (!t) throw new Error("foundry-contrast-summary shows no number");
  return +t[0];
}

/** Read clipboard text (the spec must grant clipboard permissions). */
export const clipboardText = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
