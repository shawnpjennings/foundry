// U2 — controls panel (foundry-1i8)
// Codifies the acceptance spec § U2 — controls panel (BROWSER PASS: this file + foundry-1i8-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CODE PASS ("bun test for store actions") names an internal API that ACCEPTANCE does not fix, so it
// has no locked unit file (e2e/helpers/CONTRACT.md). The builder writes that test next to the code.
//
// Labels → schema keys (CONTRACT.md § Controls): Canvas = `background`, Panel = `card`. "Radius 12px"
// goes through `foundry-input-radius`. Behavior controls use the schema's variant keys verbatim:
// interaction, disabled, focus, emphasis, labelCase, labelFont, inputFont.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect, type Browser, type Locator, type Page, type TestInfo } from "@playwright/test";
import {
  openStudio, tid, pane, cmp, repoRoot, rgbaIn, lit, expectColor, sameColor, styleProp, forceState,
  firstFamily, setHex, setOption, msToChange, type RGBA,
} from "../helpers/studio";

const SECTIONS = ["color", "type", "shape", "space", "elevation", "behavior", "icons", "sidebar", "header"];
const BEHAVIOR = ["interaction", "disabled", "focus", "emphasis", "labelCase", "labelFont", "inputFont"];
const TOKEN_KEYS = ["background", "card", "radius", "bw-default", "font-heading", "tracking-label", "tracking-button", "disabled-opacity", "spacing-base", "density", "font-size-base", "type-ratio"];
const CONTROL = '[data-testid^="foundry-control-"]';

async function openControls(page: Page, opts: Parameters<typeof openStudio>[1] = {}) {
  await openStudio(page, opts);
  await expect(tid(page, "foundry-controls")).toBeVisible();
}

/** Expand a controls section by its header toggle unless its controls already show. */
async function openSection(page: Page, sec: string) {
  const s = tid(page, `foundry-ctl-${sec}`);
  await expect(s, `section foundry-ctl-${sec}`).toBeAttached();
  const shown = async () => (await s.locator(CONTROL).filter({ visible: true }).count()) > 0;
  if (!(await shown())) await tid(page, `foundry-ctl-${sec}-toggle`).click();
  await expect.poll(shown, { message: `section ${sec} expanded` }).toBe(true);
}

/** Make a control visible, opening whichever section holds it (works for accordions too). */
async function reveal(page: Page, key: string): Promise<Locator> {
  const ctl = tid(page, `foundry-control-${key}`);
  if (await ctl.isVisible()) return ctl;
  for (const s of SECTIONS) {
    if ((await tid(page, `foundry-ctl-${s}`).getByTestId(`foundry-control-${key}`).count()) > 0) { await openSection(page, s); break; }
  }
  if (!(await ctl.isVisible())) for (const s of SECTIONS) { await openSection(page, s); if (await ctl.isVisible()) break; }
  await expect(ctl, `control foundry-control-${key}`).toBeVisible();
  return ctl;
}

/** Commit a scalar into foundry-input-<key>; a type=number field gets the bare number. */
async function fillScalar(page: Page, key: string, value: string) {
  const f = tid(page, `foundry-input-${key}`);
  await expect(f).toBeVisible();
  const type = await f.evaluate((el) => (el as HTMLInputElement).type ?? "");
  await f.fill(type === "number" ? String(parseFloat(value)) : value);
  await f.press("Enter");
}

/** First candidate whose number differs from the control's current value. */
async function differentFrom(page: Page, key: string, candidates: string[]): Promise<string> {
  const cur = parseFloat(await tid(page, `foundry-input-${key}`).inputValue());
  return candidates.find((c) => parseFloat(c) !== cur) ?? candidates[0];
}

/** A custom property as declared on a pane (the theme scope). */
const cssVar = (page: Page, mode: "light" | "dark", name: string) =>
  pane(page, mode).evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);

async function varSettles(page: Page, mode: "light" | "dark", expr: string, want: RGBA, what: string, tol = 2) {
  let got: RGBA = [0, 0, 0, 0];
  await expect.poll(async () => { got = await rgbaIn(pane(page, mode), expr); return sameColor(got, want, tol); }, { message: what }).toBe(true).catch(() => {});
  expectColor(got, want, what, tol);
}

/** Accept a confirmation if the app asks for one. */
async function okIfAsked(page: Page) {
  try { await tid(page, "foundry-confirm-ok").click({ timeout: 1_500 }); } catch { /* none asked */ }
}

/** A clean browser context (empty storage) on the studio. */
async function freshPage(browser: Browser, info: TestInfo) {
  const ctx = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1440, height: 900 } });
  return { page: await ctx.newPage(), close: () => ctx.close() };
}

/** Write a clone of a preset with top-level fields replaced, as a *.foundry.json (CONTRACT.md). */
function writeBundle(preset: string, patch: Record<string, unknown>, dir: string): string {
  const engine = join(repoRoot, "packages", "engine", "src", "index.ts");
  const code = `const m = await import(${JSON.stringify(engine)});
if (!m.presets?.[${JSON.stringify(preset)}]) { console.error('not built: @foundry/engine export "presets"'); process.exit(1); }
const b = JSON.parse(JSON.stringify(m.presets[${JSON.stringify(preset)}]));
Object.assign(b, ${JSON.stringify(patch)});
process.stdout.write(JSON.stringify(b));`;
  const r = spawnSync("bun", ["-e", code], { cwd: repoRoot, encoding: "utf8" });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || String(r.error)).trim());
  const file = join(dir, "custom-tokens.foundry.json");
  writeFileSync(file, r.stdout);
  return file;
}

async function googleFontsReachable(): Promise<boolean> {
  try { return (await fetch("https://fonts.googleapis.com/css2?family=Archivo+Black", { signal: AbortSignal.timeout(5_000) })).ok; } catch { return false; }
}
const fontLoaded = (page: Page, family: string) =>
  page.evaluate((f) => Array.from(document.fonts as unknown as Iterable<FontFace>).some((ff) => ff.family.replace(/["']/g, "").toLowerCase() === f.toLowerCase() && ff.status === "loaded"), family);

const specimenH1 = (page: Page) => pane(page, "light").getByTestId("foundry-specimen-h1").first();

/** Hex, oklch and (when it is a value-bearing input) picker fields of a colour control resolve to the same sRGB. */
async function fieldsAgree(page: Page, key: string) {
  const scope = pane(page, "light");
  const asHex = (v: string) => (/^[0-9a-f]{3,8}$/i.test(v.trim()) ? `#${v.trim()}` : v.trim());
  const asOklch = (v: string) => (/^oklch\(/i.test(v.trim()) ? v.trim() : `oklch(${v.trim()})`);
  await expect.poll(async () => {
    const hexV = await tid(page, `foundry-hex-${key}`).inputValue();
    const okV = await tid(page, `foundry-oklch-${key}`).inputValue();
    const a = await rgbaIn(scope, asHex(hexV));
    const b = await rgbaIn(scope, asOklch(okV));
    if (!sameColor(a, b, 4)) return `hex ${hexV} → ${a.join(",")} ≠ oklch ${okV} → ${b.join(",")}`;
    const picker = tid(page, `foundry-picker-${key}`);
    const pv = await picker.evaluate((el) => (el instanceof HTMLInputElement ? el.value : el.querySelector("input")?.value ?? "")).catch(() => "");
    if (/^#?[0-9a-f]{6}$/i.test(pv)) {
      const c = await rgbaIn(scope, asHex(pv.replace(/^#/, "")));
      if (!sameColor([c[0], c[1], c[2], 255], [a[0], a[1], a[2], 255], 4)) return `picker ${pv} ≠ hex ${hexV}`;
    }
    return "agree";
  }, { message: `picker, hex and oklch fields of ${key} agree` }).toBe("agree");
}

test("1. sections color, type, shape, space, elevation, behavior, icons, sidebar, header", async ({ page }) => {
  await openControls(page);
  const controls = tid(page, "foundry-controls");
  for (const s of SECTIONS) {
    await expect(controls.getByTestId(`foundry-ctl-${s}`), `foundry-ctl-${s}`).toBeAttached();
    await expect(tid(page, `foundry-ctl-${s}-toggle`), `foundry-ctl-${s}-toggle`).toBeVisible();
  }
});

test("2. every control shows one tier badge matching the schema; behavior shows the seven variants", async ({ page }) => {
  await openControls(page);
  const tiers: Record<string, string> = {};
  for (const s of SECTIONS) {
    await openSection(page, s);
    const ctls = tid(page, `foundry-ctl-${s}`).locator(CONTROL);
    const n = await ctls.count();
    for (let i = 0; i < n; i++) {
      const c = ctls.nth(i);
      const key = ((await c.getAttribute("data-testid")) ?? "").replace("foundry-control-", "");
      const tok = await c.getByTestId("foundry-tier-token").count();
      const vari = await c.getByTestId("foundry-tier-variant").count();
      expect(tok + vari, `control ${key} has exactly one tier badge`).toBe(1);
      tiers[key] = tok ? "token" : "variant";
    }
  }
  expect(Object.keys(tiers).length, "controls found").toBeGreaterThanOrEqual(20);
  await openSection(page, "behavior");
  for (const k of BEHAVIOR) {
    await expect(tid(page, "foundry-ctl-behavior").getByTestId(`foundry-control-${k}`), `behavior control ${k}`).toBeVisible();
    expect(tiers[k], `${k} tier`).toBe("variant");
  }
  for (const k of TOKEN_KEYS) expect(tiers[k], `${k} tier`).toBe("token");
});

test("3. typing #123456 into Canvas updates --background in the light preview within 100 ms; dark unchanged", async ({ page }) => {
  await openControls(page);
  await reveal(page, "background");
  const darkBefore = await cssVar(page, "dark", "--background");
  const ms = await msToChange(pane(page, "light"), "--background", () => setHex(page, "background", "#123456"));
  expect(ms, "ms from input to --background change").toBeLessThanOrEqual(100);
  await varSettles(page, "light", "var(--background)", lit("#123456"), "light --background");
  expect(await cssVar(page, "dark", "--background"), "dark --background").toBe(darkBefore);
});

test("4. radius 12px → primary button computed border-radius 12px", async ({ page }) => {
  await openControls(page);
  await reveal(page, "radius");
  await fillScalar(page, "radius", "12px");
  const btn = cmp(page, "light", "button-primary");
  await expect.poll(() => styleProp(btn, "border-radius"), { message: "primary button border-radius" }).toBe("12px");
});

test("5. interaction shift → invert flips the forced-hover primary button to inverted colors", async ({ page }) => {
  await openControls(page);
  await reveal(page, "interaction");
  await setOption(page, "interaction", "shift");
  const btn = cmp(page, "light", "button-primary");
  await forceState(btn, "hover");
  await page.waitForTimeout(300);
  const shiftBg = await rgbaIn(pane(page, "light"), await styleProp(btn, "background-color"));
  await setOption(page, "interaction", "invert");
  const want = { bg: await rgbaIn(pane(page, "light"), "var(--background)"), fg: await rgbaIn(pane(page, "light"), "var(--foreground)") };
  let got = { bg: [0, 0, 0, 0] as RGBA, fg: [0, 0, 0, 0] as RGBA };
  await expect.poll(async () => {
    got = { bg: await rgbaIn(pane(page, "light"), await styleProp(btn, "background-color")), fg: await rgbaIn(pane(page, "light"), await styleProp(btn, "color")) };
    return sameColor(got.bg, want.bg) && sameColor(got.fg, want.fg);
  }).toBe(true).catch(() => {});
  expectColor(got.bg, want.bg, "invert hover background = --background");
  expectColor(got.fg, want.fg, "invert hover text = --foreground");
  expect(sameColor(got.bg, shiftBg), "hover background flipped from the shift value").toBe(false);
});

test.describe("[network]", () => {
  test("6. choosing a Google Font for heading loads it; the specimen H1's font-family starts with it", async ({ page }) => {
    test.skip(!(await googleFontsReachable()), "network-skipped offline");
    await openControls(page);
    await reveal(page, "font-heading");
    const h1 = specimenH1(page);
    await expect(h1).toBeAttached();
    const input = tid(page, "foundry-input-font-heading");
    await input.fill("Archivo Black");
    await input.press("Enter");
    await expect.poll(async () => firstFamily(await styleProp(h1, "font-family")), { message: "specimen H1 first family" }).toBe("Archivo Black");
    await expect.poll(() => fontLoaded(page, "Archivo Black"), { message: "Archivo Black loaded", timeout: 15_000 }).toBe(true);
  });
});

test("7. any edit shows foundry-dirty in the header", async ({ browser }, info) => {
  const edits: [string, (p: Page) => Promise<void>][] = [
    ["colour (Canvas hex)", async (p) => { await reveal(p, "background"); await setHex(p, "background", "#123456"); }],
    ["scalar (radius)", async (p) => { await reveal(p, "radius"); await fillScalar(p, "radius", await differentFrom(p, "radius", ["7px", "9px"])); }],
    ["variant (interaction)", async (p) => { await reveal(p, "interaction"); await setOption(p, "interaction", "invert"); }],
  ];
  for (const [what, edit] of edits) {
    const { page, close } = await freshPage(browser, info);
    try {
      await openControls(page);
      await expect(tid(page, "foundry-dirty"), `no dirty flag before the ${what} edit`).toBeHidden();
      await edit(page);
      await expect(tid(page, "foundry-header").getByTestId("foundry-dirty"), `dirty flag after the ${what} edit`).toBeVisible();
    } finally {
      await close();
    }
  }
});

test("8. tracking-label, tracking-button and disabled-opacity controls drive letter-spacing and opacity", async ({ page }) => {
  await openControls(page);
  for (const k of ["tracking-label", "tracking-button", "disabled-opacity"]) await reveal(page, k);

  await reveal(page, "tracking-button");
  await fillScalar(page, "tracking-button", "3px");
  await expect.poll(() => styleProp(cmp(page, "light", "button-primary"), "letter-spacing"), { message: "primary button letter-spacing" }).toBe("3px");

  await reveal(page, "tracking-label");
  await fillScalar(page, "tracking-label", "5px");
  await expect.poll(() => pane(page, "light").evaluate((p) => Array.from(p.querySelectorAll("*")).some((e) => getComputedStyle(e).letterSpacing === "5px")), { message: "some label in the light preview has letter-spacing 5px" }).toBe(true);

  await reveal(page, "disabled");
  await setOption(page, "disabled", "opacity");
  await reveal(page, "disabled-opacity");
  const op = await differentFrom(page, "disabled-opacity", ["0.35", "0.4"]);
  await fillScalar(page, "disabled-opacity", op);
  await expect.poll(() => styleProp(cmp(page, "light", "button-disabled"), "opacity"), { message: "disabled button opacity" }).toBe(op);
});

test("9. mode select Light · Dark · Both routes Canvas edits; Dark on an unset bundle confirms and clears unset", async ({ page, browser }, info) => {
  await openControls(page);
  const sel = tid(page, "foundry-mode-select");
  await expect(sel).toBeVisible();
  await expect(sel.getByTestId("foundry-mode-light")).toHaveText(/light/i);
  await expect(sel.getByTestId("foundry-mode-dark")).toHaveText(/dark/i);
  await expect(sel.getByTestId("foundry-mode-both")).toHaveText(/both/i);

  await reveal(page, "background");
  await tid(page, "foundry-mode-dark").click();
  const lightBefore = await cssVar(page, "light", "--background");
  await setHex(page, "background", "#123456");
  await varSettles(page, "dark", "var(--background)", lit("#123456"), "Dark: dark --background");
  expect(await cssVar(page, "light", "--background"), "Dark: light --background unchanged").toBe(lightBefore);

  await tid(page, "foundry-mode-both").click();
  await setHex(page, "background", "#654321");
  await varSettles(page, "light", "var(--background)", lit("#654321"), "Both: light --background");
  await varSettles(page, "dark", "var(--background)", lit("#654321"), "Both: dark --background");

  const { page: p2, close } = await freshPage(browser, info);
  try {
    await openControls(p2, { bundle: "rawblock" });
    const banner = pane(p2, "dark").getByTestId("foundry-unset-banner");
    await expect(banner, "RawBlock dark starts unset").toBeVisible();
    await tid(p2, "foundry-mode-dark").click();
    await expect(tid(p2, "foundry-confirm"), "selecting Dark on an unset bundle asks to confirm").toBeVisible();
    await tid(p2, "foundry-confirm-ok").click();
    await expect(banner, "unset cleared after confirming").toBeHidden();
  } finally {
    await close();
  }
});

test("10. #12 is invalid and applies nothing; #123 and #12345678 apply; out-of-gamut oklch is clamped; fields agree", async ({ page }) => {
  await openControls(page);
  const ctl = await reveal(page, "background");
  const before = await cssVar(page, "light", "--background");

  await setHex(page, "background", "#12");
  await expect(ctl.getByTestId("foundry-invalid"), "#12 shows foundry-invalid").toBeVisible();
  await page.waitForTimeout(150);
  expect(await cssVar(page, "light", "--background"), "#12 applies nothing").toBe(before);

  await setHex(page, "background", "#123");
  await varSettles(page, "light", "var(--background)", lit("#112233"), "#123 applies");
  await expect(ctl.getByTestId("foundry-invalid")).toBeHidden();
  await fieldsAgree(page, "background");

  await setHex(page, "background", "#12345678");
  await varSettles(page, "light", "var(--background)", [0x12, 0x34, 0x56, 0x78], "#12345678 applies", 3);
  await fieldsAgree(page, "background");

  const beforeOk = await cssVar(page, "light", "--background");
  const ok = tid(page, "foundry-oklch-background");
  await ok.fill("oklch(0.7 0.4 150)");
  await ok.press("Enter");
  await expect(ctl.getByTestId("foundry-clamped"), "out-of-gamut oklch shows foundry-clamped").toBeVisible();
  await expect.poll(() => cssVar(page, "light", "--background"), { message: "clamped oklch applies" }).not.toBe(beforeOk);
  await fieldsAgree(page, "background");
});

test("11. foundry-ctl-custom lists every custom token, editable and deletable; delete removes its -- declaration", async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), "foundry-1i8-"));
  try {
    const file = writeBundle("rawblock", { custom: { "disabled-border": "#CCCCCC", "test-token": "#123456" } }, dir);
    await openControls(page, { bundle: file });
    await openSection(page, "custom");
    const sec = tid(page, "foundry-ctl-custom");
    for (const k of ["disabled-border", "test-token"]) await expect(sec.getByTestId(`foundry-control-${k}`), `custom token ${k} listed`).toBeVisible();

    await varSettles(page, "light", "var(--test-token)", lit("#123456"), "--test-token declared in the preview");
    if ((await tid(page, "foundry-hex-test-token").count()) > 0) await setHex(page, "test-token", "#654321");
    else await fillScalar(page, "test-token", "#654321");
    await varSettles(page, "light", "var(--test-token)", lit("#654321"), "--test-token edited");

    await sec.getByTestId("foundry-delete-test-token").click();
    await okIfAsked(page);
    await expect(sec.getByTestId("foundry-control-test-token")).toHaveCount(0);
    for (const mode of ["light", "dark"] as const) {
      await expect.poll(() => cssVar(page, mode, "--test-token"), { message: `--test-token gone from the ${mode} pane` }).toBe("");
    }
    await expect(sec.getByTestId("foundry-control-disabled-border"), "the other custom token stays").toBeVisible();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("12. every control has foundry-reset-<key>; reset restores the preset value and clears its dirty contribution", async ({ page }) => {
  await openControls(page);
  let n = 0;
  for (const s of SECTIONS) {
    await openSection(page, s);
    const ctls = tid(page, `foundry-ctl-${s}`).locator(CONTROL);
    const count = await ctls.count();
    for (let i = 0; i < count; i++) {
      const key = ((await ctls.nth(i).getAttribute("data-testid")) ?? "").replace("foundry-control-", "");
      await expect(ctls.nth(i).getByTestId(`foundry-reset-${key}`), `foundry-reset-${key}`).toBeAttached();
      n++;
    }
  }
  expect(n, "controls checked").toBeGreaterThanOrEqual(20);

  await reveal(page, "background");
  const original = await rgbaIn(pane(page, "light"), "var(--background)");
  await setHex(page, "background", "#123456");
  await varSettles(page, "light", "var(--background)", lit("#123456"), "edited");
  await expect(tid(page, "foundry-dirty")).toBeVisible();
  await tid(page, "foundry-reset-background").click();
  await varSettles(page, "light", "var(--background)", original, "reset restores the preset value");
  await expect(tid(page, "foundry-dirty"), "the only edit was reset: not dirty").toBeHidden();
});

test("13. a Google Font that fails to load shows foundry-font-warning and the specimen falls back", async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await openControls(page);
  await reveal(page, "font-heading");
  const h1 = specimenH1(page);
  await expect(h1).toBeAttached();
  const input = tid(page, "foundry-input-font-heading");
  await input.fill("Archivo Black");
  await input.press("Enter");
  await expect(tid(page, "foundry-ctl-type").getByTestId("foundry-font-warning"), "warning beside the heading font control").toBeVisible({ timeout: 10_000 });
  const ff = await styleProp(h1, "font-family");
  expect(ff.trim(), "specimen has a font stack").not.toBe("");
  expect(ff.toLowerCase(), "specimen font-family is the fallback stack").not.toContain("archivo black");
});

test("14. spacing base, density, base size, scale ratio and elevation each change a named computed value", async ({ page }) => {
  await openControls(page);
  const btn = cmp(page, "light", "button-primary");
  const h1 = specimenH1(page);
  const padding = async () => { const s = await styleProp(btn, "padding-top") + " " + await styleProp(btn, "padding-left"); return s; };
  const h1Size = () => styleProp(h1, "font-size");

  for (const [key, candidates, read, what] of [
    ["spacing-base", ["7px", "9px"], padding, "primary button padding"],
    ["density", ["1.5", "0.75"], padding, "primary button padding"],
    ["font-size-base", ["20px", "13px"], h1Size, "specimen H1 font-size"],
    ["type-ratio", ["1.618", "1.125"], h1Size, "specimen H1 font-size"],
  ] as [string, string[], () => Promise<string>, string][]) {
    await reveal(page, key);
    const before = await read();
    await fillScalar(page, key, await differentFrom(page, key, candidates));
    await expect.poll(read, { message: `${key} changes the ${what}` }).not.toBe(before);
  }

  // Elevation: the card reads the shadow ladder (emphasis = shadow). Every shadow input in the
  // Elevation section gets a distinctive value; a card's computed box-shadow must change.
  await reveal(page, "emphasis");
  await setOption(page, "emphasis", "shadow");
  await openSection(page, "elevation");
  const cards = pane(page, "light").locator('[data-testid^="foundry-cmp-card"]');
  await expect(cards.first()).toBeAttached();
  const shadows = () => cards.evaluateAll((els) => els.map((e) => getComputedStyle(e).boxShadow).join(" | "));
  const before = await shadows();
  const inputs = tid(page, "foundry-ctl-elevation").locator('[data-testid^="foundry-input-shadow"]');
  const n = await inputs.count();
  expect(n, "shadow inputs in the Elevation section").toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    await inputs.nth(i).fill("0 0 0 7px rgb(1, 2, 3)");
    await inputs.nth(i).press("Enter");
  }
  await expect.poll(shadows, { message: "elevation changes a card's box-shadow" }).not.toBe(before);
});
