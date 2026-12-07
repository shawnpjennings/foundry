// K5 (foundry-a5w) — walk W-K5 (the walk script § "W-K1 / W-K2 / W-K5"), the Pages sentence.
// Codifies the acceptance spec § K5 (BROWSER PASS: "<id>-walk.spec.ts (W-K5) green").
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The Pages section is the pane's region
// "Pages"; each page is the group named after it ("Dashboard", "Article", "Auth form", "Pricing table", "Empty
// state") and its frame is the page under that title; the rail is the Dashboard's "Workspace" side panel and a page
// header is a page's <header> (e2e/helpers/person.ts). Pages are scrolled into view; nothing is clicked.
//
// The shared walk's first two sentences are K1's (foundry-7dg-walk), the dialog sentence is K2's
// (foundry-uzl-walk). The Pages sentence is split into its three clauses, one step each.
// T0 readings:
// - "each themed by the same tokens": each page's text colour and effective background are
//   colours the pane defines, and its font is one of the pane's --font-heading/body/mono.
// - "each with the sidebar and header from W-U8": the Pages section carries the rail and the page
//   header — the dashboard both, the article its header (K5 AC 1) — and they read the groups W-U8
//   edits: the rail's fill is var(--sidebar), the header's var(--header). (Whether every page should
//   carry them is foundry-657, the owner's call; not decided at this batch.)
import { test, expect, type Locator, type Page } from "@playwright/test";
import { expectColor, rgbaIn, type RGBA } from "../helpers/studio";
import { pageRail, paneSection, previewPane, type Mode } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const MODES: Mode[] = ["light", "dark"];
const PAGES: [string, string][] = [
  ["Dashboard", "a dashboard"], ["Article", "an article"], ["Auth form", "an auth form"], ["Pricing table", "a pricing table"], ["Empty state", "an empty state"],
];
const pages = (page: Page, mode: Mode) => paneSection(page, mode, "Pages");
/** A page in the Pages section: the group named after it. */
const pageGroup = (page: Page, mode: Mode, name: string) => pages(page, mode).getByRole("group", { name, exact: true });
/** The page itself: the frame under the page's title (the group's last child). */
const frame = (page: Page, mode: Mode, name: string) => pageGroup(page, mode, name).locator("xpath=./*[last()]");

async function effectiveBg(loc: Locator): Promise<RGBA> {
  await expect(loc).toBeAttached();
  const c = await loc.evaluate((root) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const alpha = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return ctx.getImageData(0, 0, 1, 1).data[3]; };
    // Own background, else the nearest painted ancestor (what the person sees behind it).
    let el: Element | null = root;
    while (el) {
      const bg = getComputedStyle(el).backgroundColor;
      if (alpha(bg) > 0) return bg;
      el = el.parentElement;
    }
    return "transparent";
  });
  return rgbaIn(loc, c);
}

/** Fill of a rail/header: its own background, or the descendant that fills it. */
async function fill(loc: Locator): Promise<RGBA> {
  await expect(loc).toBeAttached();
  const c = await loc.evaluate((root) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const alpha = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return ctx.getImageData(0, 0, 1, 1).data[3]; };
    const own = getComputedStyle(root).backgroundColor;
    if (alpha(own) > 0) return own;
    const r = root.getBoundingClientRect();
    for (const el of Array.from(root.querySelectorAll("*"))) {
      const b = el.getBoundingClientRect();
      const bg = getComputedStyle(el).backgroundColor;
      if (alpha(bg) > 0 && (b.width * b.height) / (r.width * r.height || 1) >= 0.9) return bg;
    }
    return own;
  });
  return rgbaIn(loc, c);
}

/** Colours and first font families the pane defines (custom properties on the pane). */
async function paneTokens(scope: Locator): Promise<{ colors: RGBA[]; fonts: string[] }> {
  return scope.evaluate((root) => {
    const names = new Set<string>();
    const visit = (rules: CSSRuleList) => {
      for (const r of Array.from(rules)) {
        if (r instanceof CSSStyleRule) {
          try { if (root.matches(r.selectorText)) for (let i = 0; i < r.style.length; i++) if (r.style[i].startsWith("--")) names.add(r.style[i]); } catch { /* ignore */ }
        }
        const inner = (r as CSSGroupingRule).cssRules;
        if (inner) visit(inner);
      }
    };
    for (const sh of Array.from(document.styleSheets)) { try { visit(sh.cssRules); } catch { /* ignore */ } }
    for (const k of ["background", "foreground", "card", "card-foreground", "muted", "muted-foreground", "primary", "primary-foreground", "popover",
      "sidebar", "sidebar-foreground", "header", "header-foreground"]) names.add(`--${k}`);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const pcs = getComputedStyle(root);
    const colors: [number, number, number, number][] = [];
    for (const n of names) {
      const v = pcs.getPropertyValue(n).trim();
      if (!v || !CSS.supports("color", v)) continue;
      const s = document.createElement("span");
      s.style.color = v;
      root.appendChild(s);
      const c = getComputedStyle(s).color;
      s.remove();
      ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      colors.push([d[0], d[1], d[2], d[3]]);
    }
    const first = (ff: string) => ff.split(",")[0].trim().replace(/^["']|["']$/g, "").toLowerCase();
    const fonts = ["--font-heading", "--font-body", "--font-mono"].map((n) => pcs.getPropertyValue(n).trim()).filter(Boolean).map(first);
    return { colors, fonts };
  });
}

const near = (a: RGBA, b: RGBA) => a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 3 : 2));

test("W-K5 — the Pages section, played as a person", async ({ page }) => {
  await page.goto("/");

  await test.step('"In the Pages section: a dashboard, an article with a pull quote, an auth form, a pricing table, an empty state,"', async () => {
    for (const mode of MODES) {
      const sec = pages(page, mode);
      await expect(sec, `${mode} Pages section`).toBeAttached();
      for (const [name, what] of PAGES) {
        const p = frame(page, mode, name);
        await expect(p, `${mode}: ${what}`).toBeAttached();
        await p.scrollIntoViewIfNeeded();
        await expect(p, `${mode}: ${what}`).toBeVisible();
      }
      const quote = pageGroup(page, mode, "Article").getByRole("article").getByRole("blockquote").first();
      await quote.scrollIntoViewIfNeeded();
      await expect(quote, `${mode}: the article's pull quote`).toBeVisible();
    }
  });

  await test.step('"each themed by the same tokens,"', async () => {
    for (const mode of MODES) {
      const tokens = await paneTokens(previewPane(page, mode));
      expect(tokens.fonts.length, `${mode} pane defines its fonts`).toBeGreaterThan(0);
      for (const [name, what] of PAGES) {
        const p = frame(page, mode, name);
        const text = await rgbaIn(p, await p.evaluate((el) => getComputedStyle(el).color));
        const bg = await effectiveBg(p);
        const ff = (await p.evaluate((el) => getComputedStyle(el).fontFamily)).split(",")[0].trim().replace(/^["']|["']$/g, "").toLowerCase();
        expect(tokens.colors.some((c) => near(c, text)), `${mode} ${what}: text rgba(${text.join(",")}) is a pane colour`).toBe(true);
        expect(tokens.colors.some((c) => near(c, bg)), `${mode} ${what}: background rgba(${bg.join(",")}) is a pane colour`).toBe(true);
        expect(tokens.fonts, `${mode} ${what}: font ${ff} is a pane font`).toContain(ff);
      }
    }
  });

  await test.step('"each with the sidebar and header from W-U8."', async () => {
    for (const mode of MODES) {
      const rail = pageRail(page, mode);
      await rail.scrollIntoViewIfNeeded();
      await expect(rail, `${mode} dashboard rail`).toBeVisible();
      await expect(frame(page, mode, "Dashboard").locator("header").first(), `${mode} dashboard header`).toBeVisible();
      await expect(frame(page, mode, "Article").locator("header").first(), `${mode} article header`).toBeVisible();
      expectColor(await fill(rail), await rgbaIn(previewPane(page, mode), "var(--sidebar)"), `${mode} rail fill is the sidebar token`);
      let n = 0;
      for (const [name] of PAGES) {
        const headers = frame(page, mode, name).locator("header");
        for (let i = 0; i < (await headers.count()); i++, n++) {
          expectColor(await fill(headers.nth(i)), await rgbaIn(previewPane(page, mode), "var(--header)"), `${mode} ${name} page header ${i} fill is the header token`);
        }
      }
      expect(n, `${mode} page headers`).toBeGreaterThanOrEqual(2);
    }
  });
});
