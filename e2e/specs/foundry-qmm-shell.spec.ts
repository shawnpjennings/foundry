// U1 — editor shell and Chalk chrome (foundry-qmm)
// Codifies the acceptance spec § U1 — editor shell and Chalk chrome (BROWSER PASS: this
// file + foundry-qmm-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// The chrome's spec is the root DESIGN.md (Chalk palette: Chalk dark + RawBlock light, chosen at C2;
// --fc-* variables under .foundry-chrome).
// CODE PASS ("chrome CSS uses only --fc-* variables") is checked below on the page's CSS. The same
// method is used in foundry-64q-chrome-render. "bun test passes" names no file and has no locked unit
// file (CONTRACT.md). The BROWSER PASS critic blind pick against golden/chrome-1440.png is the
// critic's judgment. It cannot be machine-checked, so it has no test.
// 2026-10-04, decision 18 (foundry-6as): the sink mounts most specimens after its
// first paint; AC 5 now waits for both panes to read data-sink="complete" (e2e/helpers/sink.ts) before it snapshots the preview.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { openStudio, tid, pane, consoleErrors, repoRoot, rgbaIn, rgbaOf, lit, expectColor, sameColor, forceState, pickBundle, type RGBA } from "../helpers/studio";
import { waitForSink } from "../helpers/sink";

const WHITE = lit("rgb(255, 255, 255)");
const SOFT_DARK = lit("rgb(58, 58, 58)"); // DESIGN.md: dark soft hairline #3a3a3a
const BLACK = lit("rgb(0, 0, 0)");

const chromeRoot = (page: Page) => page.locator(".foundry-chrome").first();

async function openShell(page: Page, opts: Parameters<typeof openStudio>[1] = {}) {
  await openStudio(page, opts);
  await expect(tid(page, "foundry-header")).toBeVisible();
  await expect(chromeRoot(page)).toBeVisible();
}

/** "Open" = rendered with a non-empty box inside the viewport. Closed = absent, hidden, collapsed or off-screen. */
async function drawerOpen(page: Page): Promise<boolean> {
  const d = tid(page, "foundry-drawer");
  if ((await d.count()) === 0 || !(await d.first().isVisible())) return false;
  const box = await d.first().boundingBox();
  const vp = page.viewportSize()!;
  return !!box && box.width > 1 && box.height > 1 && box.x < vp.width - 1 && box.x + box.width > 1 && box.y < vp.height && box.y + box.height > 0;
}

/** The first non-transparent background at or above an element, as sRGB. */
async function effectiveBg(loc: Locator): Promise<RGBA> {
  await expect(loc).toBeAttached();
  const css = await loc.evaluate((el) => {
    for (let e: Element | null = el; e; e = e.parentElement) {
      const c = getComputedStyle(e).backgroundColor;
      if (c && c !== "transparent" && !/^rgba\([^)]*,\s*0\s*\)$/.test(c)) return c;
    }
    return "rgb(255, 255, 255)";
  });
  return rgbaIn(loc.page().locator("body"), css);
}

/** Poll a colour property until it matches (chrome transitions), then assert with a readable message. */
async function colorSettles(loc: Locator, prop: string, want: RGBA, what: string) {
  await expect(loc).toBeVisible();
  let got: RGBA = [0, 0, 0, 0];
  await expect.poll(async () => { got = await rgbaOf(loc, prop); return sameColor(got, want); }, { message: what }).toBe(true).catch(() => {});
  expectColor(got, want, what);
}
/** Poll a computed length property until it equals `want` px, then assert. */
async function pxSettles(loc: Locator, prop: string, want: number, what: string) {
  await expect(loc).toBeVisible();
  await expect.poll(async () => Math.round(parseFloat(await loc.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop))), { message: what }).toBe(want);
}
/**
 * AC 5 "panels black with 1px soft borders rgb(58,58,58)": the panel draws at least one border side,
 * and every side it draws is 1px rgb(58,58,58) (DESIGN.md: soft 1px hairlines for structure).
 */
async function softLinesSettle(loc: Locator, what: string) {
  await expect(loc).toBeVisible();
  const read = () => loc.evaluate((el) => {
    const cs = getComputedStyle(el);
    return (["top", "right", "bottom", "left"] as const)
      .map((s) => ({ style: cs.getPropertyValue(`border-${s}-style`), width: parseFloat(cs.getPropertyValue(`border-${s}-width`)), color: cs.getPropertyValue(`border-${s}-color`) }))
      .filter((b) => b.style !== "none" && b.style !== "hidden" && b.width > 0);
  });
  const ok = async () => {
    const sides = await read();
    if (!sides.length) return false;
    for (const b of sides) if (Math.round(b.width) !== 1 || !sameColor(await rgbaIn(loc, b.color), SOFT_DARK)) return false;
    return true;
  };
  await expect.poll(ok, { message: what }).toBe(true).catch(() => {});
  const sides = await read();
  expect(sides.length, `${what}: a drawn border`).toBeGreaterThan(0);
  for (const b of sides) {
    expect(Math.round(b.width), `${what}: border width`).toBe(1);
    expectColor(await rgbaIn(loc, b.color), SOFT_DARK, `${what}: border colour`);
  }
}
async function bgSettles(loc: Locator, want: RGBA, what: string) {
  await expect(loc).toBeVisible();
  let got: RGBA = [0, 0, 0, 0];
  await expect.poll(async () => { got = await effectiveBg(loc); return sameColor(got, want); }, { message: what }).toBe(true).catch(() => {});
  expectColor(got, want, what);
}

/** Nothing focused, pointer parked over the preview (so no chrome :hover or :focus is in play). */
async function neutralPointer(page: Page) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
  const box = await pane(page, "light").boundingBox();
  if (box) await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 200));
}

const SNAP_PROPS = [
  "color", "background-color",
  "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
  "border-top-width", "border-top-style", "border-radius", "box-shadow",
  "font-family", "font-size", "font-weight", "letter-spacing", "text-transform",
];

/** Computed styles of a fixed sample of preview elements: each pane plus its test-id'd descendants (first 150). */
async function previewSnapshot(page: Page): Promise<Record<string, string>> {
  await expect(pane(page, "light")).toBeVisible();
  await expect(pane(page, "dark")).toBeVisible();
  return page.evaluate((props) => {
    const out: Record<string, string> = {};
    for (const mode of ["light", "dark"]) {
      const p = document.querySelector(`[data-testid="foundry-preview-${mode}"]`);
      if (!p) continue;
      const els = [p, ...Array.from(p.querySelectorAll("[data-testid]")).slice(0, 150)];
      els.forEach((el, i) => {
        const cs = getComputedStyle(el);
        out[`${mode}#${i} ${el.getAttribute("data-testid")}`] = props.map((k) => `${k}=${cs.getPropertyValue(k)}`).join("; ");
      });
    }
    return out;
  }, SNAP_PROPS);
}

/** The shell's own parts (CONTRACT.md § Shell) that a bundle switch must not restyle. */
const CHROME_SAMPLE = [
  "foundry-header", "foundry-wordmark", "foundry-switcher", "foundry-import", "foundry-save", "foundry-open-code",
  "foundry-chrome-toggle", "foundry-controls", "foundry-footer", "foundry-preview-well",
];
async function chromeSnapshot(page: Page): Promise<Record<string, string>> {
  for (const id of CHROME_SAMPLE) await expect(tid(page, id), id).toBeAttached();
  return page.evaluate(([ids, props]) => {
    const out: Record<string, string> = {};
    const els: [string, Element | null][] = [[".foundry-chrome", document.querySelector(".foundry-chrome")], ...ids.map((id) => [id, document.querySelector(`[data-testid="${id}"]`)] as [string, Element | null])];
    for (const [name, el] of els) {
      if (!el) { out[name] = "missing"; continue; }
      const cs = getComputedStyle(el);
      out[name] = props.map((k) => `${k}=${cs.getPropertyValue(k)}`).join("; ");
    }
    return out;
  }, [CHROME_SAMPLE, SNAP_PROPS] as const);
}

/** Is a mode button selected (ARIA or the common data-* conventions)? */
const isSelected = (loc: Locator) =>
  loc.evaluate((el) => {
    const on = (e: Element) =>
      ["aria-pressed", "aria-checked", "aria-selected"].some((a) => e.getAttribute(a) === "true") ||
      ((e.getAttribute("aria-current") ?? "false") !== "false") ||
      ["on", "checked", "active", "selected"].includes(e.getAttribute("data-state") ?? "") ||
      ["data-pressed", "data-checked", "data-selected", "data-active"].some((a) => e.hasAttribute(a) && e.getAttribute(a) !== "false") ||
      (e instanceof HTMLInputElement && e.checked);
    return on(el) || Array.from(el.querySelectorAll("input")).some((i) => (i as HTMLInputElement).checked);
  });

/** Write a clone of a preset, renamed, as a *.foundry.json (JSON.stringify(bundle), CONTRACT.md). */
function writeRenamedPreset(preset: string, name: string, dir: string): string {
  const engine = join(repoRoot, "packages", "engine", "src", "index.ts");
  const code = `const m = await import(${JSON.stringify(engine)});
if (!m.presets?.[${JSON.stringify(preset)}]) { console.error('not built: @foundry/engine export "presets"'); process.exit(1); }
const b = JSON.parse(JSON.stringify(m.presets[${JSON.stringify(preset)}]));
b.name = ${JSON.stringify(name)};
process.stdout.write(JSON.stringify(b));`;
  const r = spawnSync("bun", ["-e", code], { cwd: repoRoot, encoding: "utf8" });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || String(r.error)).trim());
  const file = join(dir, "temp-bundle.foundry.json");
  writeFileSync(file, r.stdout);
  return file;
}

/**
 * CODE PASS method — "chrome CSS uses only --fc-* variables", checked on the page's own CSS
 * (identical to foundry-64q-chrome-render.spec.ts).
 *
 * Runs in the page. It walks every rule of every same-origin stylesheet in document.styleSheets,
 * including rules nested in @media, @supports, @layer, @container, @import and CSS nesting. Each
 * style rule's selector list is split into parts. State pseudo-classes (:hover, :focus, …) and
 * pseudo-elements are stripped from each part, which is then matched against the chrome: the
 * `.foundry-chrome` root and its descendants, minus anything inside `[data-foundry-theme]` (the
 * preview). A part made only of `*`, `html`, `body`, `:root` or `:host` does not count, because
 * universal resets are not chrome rules. A rule whose selector names `.foundry-chrome` or
 * `data-chrome` always counts.
 *
 * In every chrome rule, a declaration of a `--fc-*` custom property may hold a literal colour, since
 * that is where the palette is declared. **No other declaration may.** A literal colour is:
 *  - a hex colour, except a fully transparent one (#0000 / #00000000);
 *  - a colour function (rgb[a], hsl[a], hwb, lab, lch, oklab, oklch, color()), except relative
 *    colour syntax built `from var(--fc-*)`;
 *  - a CSS named colour, in a colour-bearing property or in a custom property whose name contains
 *    "color". transparent and currentcolor are keywords, not literals.
 * url(…) contents are ignored. The same test is applied to the inline `style` attribute and to the
 * SVG paint attributes (fill, stroke, color, stop-color, flood-color) of every chrome element.
 *
 * The method is not vacuous. The page must declare at least one --fc-* custom property, and those
 * variables must resolve on the chrome root. At least one chrome rule must have been examined.
 * Cross-origin sheets (e.g. Google Fonts' @font-face CSS) cannot be read and are skipped. They
 * carry no colours.
 */
function scanChromeCss() {
  const root = document.querySelector(".foundry-chrome");
  if (!root) return { fcNames: [] as string[], fcUnresolved: [] as string[], chromeRules: 0, offenders: ["no .foundry-chrome element"] };
  const chromeEls = [root, ...Array.from(root.querySelectorAll("*"))].filter((el) => !el.closest("[data-foundry-theme]") && !["STYLE", "SCRIPT"].includes(el.tagName));
  const chromeSet = new Set<Element>(chromeEls);

  const NAMED = new Set(
    ("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue " +
      "chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey " +
      "darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray " +
      "darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen " +
      "fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
      "lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen " +
      "lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime " +
      "limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue " +
      "mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive " +
      "olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum " +
      "powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver " +
      "skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white " +
      "whitesmoke yellow yellowgreen").split(" "),
  );
  const COLOR_PROP = /^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|box-shadow|text-shadow|text-decoration(-color)?|text-emphasis(-color)?|column-rule(-color)?|caret-color|accent-color|fill|stroke|stop-color|flood-color|lighting-color|scrollbar-color|-webkit-text-(fill|stroke)-color|-webkit-tap-highlight-color)$/i;
  const STATE = /:(hover|active|focus-visible|focus-within|focus|visited|link|any-link|checked|indeterminate|disabled|enabled|placeholder-shown|autofill|target|default|invalid|valid|user-invalid|user-valid|required|optional|read-only|read-write|open|popover-open|modal|fullscreen)(?![\w-])/gi;
  const PSEUDO_EL = /::?(before|after|placeholder|selection|marker|backdrop|file-selector-button|first-line|first-letter|cue|part\([^)]*\)|slotted\([^)]*\)|-webkit-[\w-]+|-moz-[\w-]+|scrollbar[\w-]*)/gi;
  const UNIVERSAL = /^(\*|html|body|:root|:host|\s)+$/i;

  const splitTop = (s: string, sep: string) => {
    const out: string[] = [];
    let depth = 0, cur = "", q = "";
    for (const ch of s) {
      if (q) { cur += ch; if (ch === q) q = ""; continue; }
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if (ch === "(" || ch === "[") depth++;
      if (ch === ")" || ch === "]") depth--;
      if (ch === sep && depth === 0) { out.push(cur); cur = ""; continue; }
      cur += ch;
    }
    if (cur.trim()) out.push(cur);
    return out;
  };

  /** Literal colours in one declaration value (empty when clean). */
  const literals = (prop: string, raw: string): string[] => {
    const found: string[] = [];
    const v = raw
      .replace(/url\((?:[^()]|\([^()]*\))*\)/gi, "url()")
      .replace(/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*from\s+var\(\s*--fc-/gi, "fcrel(var(--fc-");
    for (const m of v.matchAll(/(^|[^\w-])#([0-9a-f]{3,8})\b/gi)) {
      const h = m[2].toLowerCase();
      const transparent = (h.length === 4 && h.endsWith("0")) || (h.length === 8 && h.endsWith("00"));
      if ([3, 4, 6, 8].includes(h.length) && !transparent) found.push(`#${m[2]}`);
    }
    for (const m of v.matchAll(/(^|[^\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi)) found.push(`${m[2]}(`);
    if (COLOR_PROP.test(prop) || (prop.startsWith("--") && /color/i.test(prop))) {
      const words = v.replace(/var\((?:[^()]|\([^()]*\))*\)/gi, " ").match(/-{0,2}[a-z][a-z0-9-]*/gi) ?? [];
      for (const w of words) if (NAMED.has(w.toLowerCase())) found.push(w);
    }
    return found;
  };

  const declarations = (cssText: string): [string, string][] =>
    splitTop(cssText.replace(/url\((?:[^()]|\([^()]*\))*\)/gi, "url()"), ";")
      .map((d) => { const i = d.indexOf(":"); return i < 0 ? null : ([d.slice(0, i).trim(), d.slice(i + 1).trim()] as [string, string]); })
      .filter((d): d is [string, string] => !!d && !!d[0]);

  const isChromeRule = (sel: string): boolean => {
    if (/foundry-chrome|data-chrome/.test(sel)) return true;
    for (const part of splitTop(sel, ",")) {
      let p = part.replace(PSEUDO_EL, "").replace(STATE, "").trim();
      if (!p || /[>+~]$/.test(p)) p = `${p} *`.trim();
      if (UNIVERSAL.test(p)) continue;
      try {
        if (root.matches(p) && chromeSet.has(root)) return true;
        for (const el of Array.from(root.querySelectorAll(p))) if (chromeSet.has(el)) return true;
      } catch { /* selector the engine cannot evaluate once stripped: not provably chrome */ }
    }
    return false;
  };

  const rules: { sel: string; text: string; where: string }[] = [];
  const walk = (list: CSSRuleList, parentSel: string | null, where: string) => {
    for (const r of Array.from(list)) {
      const anyR = r as any;
      if (r instanceof CSSStyleRule) {
        let sel = r.selectorText;
        if (parentSel) sel = splitTop(sel, ",").map((s) => (s.includes("&") ? s.replace(/&/g, `:is(${parentSel})`) : `:is(${parentSel}) ${s.trim()}`)).join(", ");
        rules.push({ sel, text: r.style.cssText, where });
        if (anyR.cssRules?.length) walk(anyR.cssRules, sel, where);
      } else if (r instanceof CSSImportRule) {
        try { if (r.styleSheet) walk(r.styleSheet.cssRules, parentSel, r.href); } catch { /* cross-origin import */ }
      } else if (anyR.style && !anyR.selectorText && parentSel && !(r instanceof CSSKeyframeRule)) {
        rules.push({ sel: parentSel, text: anyR.style.cssText, where }); // CSSNestedDeclarations
      } else if (anyR.cssRules && !(r instanceof CSSKeyframesRule)) {
        walk(anyR.cssRules, parentSel, where); // @media, @supports, @layer, @container, @scope
      }
    }
  };
  const sheets = [...Array.from(document.styleSheets), ...((document as any).adoptedStyleSheets ?? [])] as CSSStyleSheet[];
  sheets.forEach((sh, i) => {
    let list: CSSRuleList;
    try { list = sh.cssRules; } catch { return; } // cross-origin: unreadable, font-face only
    walk(list, null, sh.href ?? `<style #${i}>`);
  });

  const fcNames = new Set<string>();
  const offenders: string[] = [];
  let chromeRules = 0;
  for (const r of rules) {
    const decls = declarations(r.text);
    for (const [p] of decls) if (p.startsWith("--fc-")) fcNames.add(p);
    if (!isChromeRule(r.sel)) continue;
    chromeRules++;
    for (const [p, v] of decls) {
      if (p.startsWith("--fc-")) continue;
      const lits = literals(p, v);
      if (lits.length) offenders.push(`${r.where} | ${r.sel} { ${p}: ${v} } → ${lits.join(", ")}`);
    }
  }
  for (const el of chromeEls) {
    const style = el.getAttribute("style");
    if (style) for (const [p, v] of declarations(style)) {
      if (p.startsWith("--fc-")) continue;
      const lits = literals(p, v);
      if (lits.length) offenders.push(`inline style on <${el.tagName.toLowerCase()} ${el.getAttribute("data-testid") ?? ""}> { ${p}: ${v} } → ${lits.join(", ")}`);
    }
    for (const a of ["fill", "stroke", "color", "stop-color", "flood-color"]) {
      const v = el.getAttribute(a);
      if (!v) continue;
      const lits = literals("color", v);
      if (lits.length) offenders.push(`attribute ${a}="${v}" on <${el.tagName.toLowerCase()} ${el.getAttribute("data-testid") ?? ""}>`);
    }
  }
  const rootCs = getComputedStyle(root);
  const fcUnresolved = [...fcNames].filter((n) => !rootCs.getPropertyValue(n).trim());
  return { fcNames: [...fcNames], fcUnresolved, chromeRules, offenders };
}

test("CODE PASS — chrome CSS uses only --fc-* variables (no literal colour in any chrome rule at /)", async ({ page }) => {
  await openShell(page);
  // Open the drawer so its rules have elements to match.
  await tid(page, "foundry-open-code").click();
  await expect.poll(() => drawerOpen(page)).toBe(true);
  const scan = await page.evaluate(scanChromeCss);
  expect(scan.fcNames.length, "the page's stylesheets declare --fc-* custom properties").toBeGreaterThan(0);
  expect(scan.fcUnresolved, "--fc-* variables that do not resolve on .foundry-chrome").toEqual([]);
  expect(scan.chromeRules, "chrome rules examined").toBeGreaterThan(0);
  expect(scan.offenders, "literal colours in chrome CSS outside the --fc-* declarations").toEqual([]);
});

test("1. controls, preview well and drawer exist; drawer closed on load, opens via Get Code, closes on Escape", async ({ page }) => {
  await openShell(page);
  await expect(tid(page, "foundry-controls")).toBeVisible();
  await expect(tid(page, "foundry-preview-well")).toBeVisible();
  expect(await drawerOpen(page), "drawer closed on load").toBe(false);
  await tid(page, "foundry-open-code").click();
  await expect(tid(page, "foundry-drawer")).toBeVisible();
  await expect.poll(() => drawerOpen(page), { message: "drawer opens via foundry-open-code" }).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(() => drawerOpen(page), { message: "drawer closes on Escape" }).toBe(false);
});

test("2. header background rgb(0,0,0), text rgb(255,255,255)", async ({ page }) => {
  await openShell(page);
  const header = tid(page, "foundry-header");
  await colorSettles(header, "background-color", BLACK, "foundry-header background");
  await colorSettles(header, "color", WHITE, "foundry-header text");
});

test("3. primary chrome button (foundry-save) forced hover inverts to background rgb(255,255,255) with text rgb(0,0,0); forced active is background rgb(0,0,0), text rgb(255,255,255), border 4px", async ({ page }) => {
  await openShell(page);
  const save = tid(page, "foundry-save");
  await expect(save).toBeVisible();
  await neutralPointer(page);
  await forceState(save, "hover");
  await colorSettles(save, "background-color", WHITE, "foundry-save forced hover background");
  await colorSettles(save, "color", BLACK, "foundry-save forced hover text");
  await forceState(save, "active");
  await colorSettles(save, "background-color", BLACK, "foundry-save forced active background");
  await colorSettles(save, "color", WHITE, "foundry-save forced active text");
  for (const side of ["top", "right", "bottom", "left"]) await pxSettles(save, `border-${side}-width`, 4, `foundry-save forced active border-${side}-width`);
});

test("4. every chrome element has border-radius 0 and box-shadow none, except focus rings", async ({ page }) => {
  await openShell(page);
  await tid(page, "foundry-open-code").click();
  await expect.poll(() => drawerOpen(page)).toBe(true);
  await neutralPointer(page);
  const res = await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    const focused = document.activeElement;
    const root = document.querySelector(".foundry-chrome");
    if (!root) return { n: 0, bad: ["no .foundry-chrome"] };
    // DESIGN.md § Shapes: radio buttons and avatar thumbnails are the only circles.
    const mayBeRound = (el: Element) => {
      const cls = typeof (el as HTMLElement).className === "string" ? (el as HTMLElement).className : "";
      return el.getAttribute("role") === "radio" || (el instanceof HTMLInputElement && el.type === "radio") ||
        /avatar/i.test(`${el.getAttribute("data-testid") ?? ""} ${cls} ${el.getAttribute("data-slot") ?? ""}`);
    };
    const els = [root, ...Array.from(root.querySelectorAll("*"))].filter((el) => !el.closest("[data-foundry-theme]") && !["STYLE", "SCRIPT"].includes(el.tagName));
    const bad: string[] = [];
    for (const el of els) {
      if (el === focused || mayBeRound(el)) continue;
      const cs = getComputedStyle(el);
      const radii = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius];
      const id = `<${el.tagName.toLowerCase()} ${el.getAttribute("data-testid") ?? ""}>`;
      if (radii.some((r) => parseFloat(r) !== 0)) bad.push(`${id} border-radius ${radii.join(" ")}`);
      if (cs.boxShadow !== "none") bad.push(`${id} box-shadow ${cs.boxShadow}`);
    }
    return { n: els.length, bad };
  });
  expect(res.n, "chrome elements examined").toBeGreaterThan(20);
  expect(res.bad, "chrome elements with a radius or a shadow").toEqual([]);
});

test("5. Chrome dark: canvas black, panels black with 1px soft borders rgb(58,58,58); no computed style in the preview changes", async ({ page }) => {
  await openShell(page);
  await waitForSink(page);
  await expect(chromeRoot(page)).toHaveAttribute("data-chrome", "light");
  await neutralPointer(page);
  const before = await previewSnapshot(page);
  await tid(page, "foundry-chrome-toggle").click();
  await expect(chromeRoot(page)).toHaveAttribute("data-chrome", "dark");
  await bgSettles(chromeRoot(page), BLACK, "dark canvas");
  await bgSettles(tid(page, "foundry-controls"), BLACK, "dark controls panel");
  await softLinesSettle(tid(page, "foundry-controls"), "dark controls panel");
  await neutralPointer(page);
  await page.waitForTimeout(300);
  expect(await previewSnapshot(page), "preview computed styles after the chrome toggle").toEqual(before);
  await tid(page, "foundry-open-code").click();
  await expect.poll(() => drawerOpen(page)).toBe(true);
  await bgSettles(tid(page, "foundry-drawer"), BLACK, "dark drawer panel");
  await softLinesSettle(tid(page, "foundry-drawer"), "dark drawer panel");
});

test("6. loading RawBlock changes no computed style in the chrome", async ({ page }) => {
  await openShell(page);
  await expect(tid(page, "foundry-switcher")).toContainText("Neutral");
  await neutralPointer(page);
  const before = await chromeSnapshot(page);
  await pickBundle(page, "RawBlock");
  await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");
  // The preview really switched: RawBlock's primary is #000000 (E1 AC 3), Neutral's is not.
  await expect.poll(async () => sameColor(await rgbaIn(pane(page, "light"), "var(--primary)"), lit("#000000"))).toBe(true);
  await neutralPointer(page);
  await page.waitForTimeout(300);
  expect(await chromeSnapshot(page), "chrome computed styles after loading RawBlock").toEqual(before);
});

test("7. zero console errors", async ({ page }) => {
  const errors = consoleErrors(page);
  await openShell(page);
  await expect(tid(page, "foundry-preview-well")).toBeVisible();
  await tid(page, "foundry-open-code").click();
  await expect.poll(() => drawerOpen(page)).toBe(true);
  await page.keyboard.press("Escape");
  await tid(page, "foundry-chrome-toggle").click();
  await expect(chromeRoot(page)).toHaveAttribute("data-chrome", "dark");
  await page.waitForTimeout(250);
  expect(errors, "console errors").toEqual([]);
});

test("8. the chrome light/dark choice persists across reload", async ({ page }) => {
  await openShell(page);
  await expect(chromeRoot(page)).toHaveAttribute("data-chrome", "light");
  await tid(page, "foundry-chrome-toggle").click();
  await expect(chromeRoot(page)).toHaveAttribute("data-chrome", "dark");
  await page.reload();
  await expect(tid(page, "foundry-header")).toBeVisible();
  await expect(chromeRoot(page)).toHaveAttribute("data-chrome", "dark");
  await bgSettles(chromeRoot(page), BLACK, "dark canvas after reload");
});

test("9. ?bundle=rawblock, ?bundle=/abs/path.foundry.json, ?mode=dark; a bad value falls back to Neutral with a notice", async ({ page }) => {
  await test.step("?bundle=rawblock loads RawBlock on open", async () => {
    await openShell(page, { bundle: "rawblock" });
    await expect(tid(page, "foundry-switcher")).toContainText("RawBlock");
    await expect.poll(async () => sameColor(await rgbaIn(pane(page, "light"), "var(--primary)"), lit("#000000"))).toBe(true);
    await expect(tid(page, "foundry-notice")).toBeHidden();
  });

  await test.step("?bundle=/abs/path/x.foundry.json loads that file", async () => {
    const dir = mkdtempSync(join(tmpdir(), "foundry-qmm-"));
    try {
      const file = writeRenamedPreset("voicebox", "Temp Bundle", dir);
      await openShell(page, { bundle: file });
      await expect(tid(page, "foundry-switcher")).toContainText("Temp Bundle");
      await expect(tid(page, "foundry-notice")).toBeHidden();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  await test.step("?mode=dark selects the dark editing mode", async () => {
    await openShell(page, { mode: "dark" });
    await expect(tid(page, "foundry-mode-dark")).toBeVisible();
    await expect.poll(() => isSelected(tid(page, "foundry-mode-dark")), { message: "foundry-mode-dark selected" }).toBe(true);
    expect(await isSelected(tid(page, "foundry-mode-light")), "foundry-mode-light not selected").toBe(false);
  });

  await test.step("a bad bundle name falls back to Neutral with a visible notice", async () => {
    await openShell(page, { bundle: "no-such-bundle" });
    await expect(tid(page, "foundry-switcher")).toContainText("Neutral");
    await expect(tid(page, "foundry-notice")).toBeVisible();
  });

  await test.step("a bad bundle path falls back to Neutral with a visible notice", async () => {
    await openShell(page, { bundle: join(tmpdir(), "foundry-qmm-missing", "nope.foundry.json") });
    await expect(tid(page, "foundry-switcher")).toContainText("Neutral");
    await expect(tid(page, "foundry-notice")).toBeVisible();
  });
});
