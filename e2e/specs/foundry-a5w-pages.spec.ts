// K5 (foundry-a5w) — page-level surfaces and composed previews.
// Codifies the acceptance spec § K5 (BROWSER PASS, AC 1–5).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// Not here: CODE PASS (discipline + bun test) is the discipline spec's and the builder's. The walk
// is foundry-a5w-walk.
//
// T0 readings:
// - Token edits that ACCEPTANCE states as values (rail background, the header group) are made by
//   setting the custom property on the pane element (the theme scope), so K5 does not wait on U8.
//   menu = solid / inverted / translucent and sticky = true / false are enums with no custom
//   property in the contract, so they go through U8's options (foundry-option-sidebar-menu-<v>,
//   foundry-option-header-sticky-<v>).
// - "The rail's computed background" is the rail element's own background, or, when that is
//   transparent, the background of the descendant that fills the rail (shadcn's inner sidebar).
// - AC 2 "changes only the rail": setting --sidebar changes the background of no element in the
//   Pages section outside the rail, and of no catalog component (foundry-cmp-*) outside it.
//   Swatches that exist to show the token (K3's Surfaces "Rail ladder") are not page surfaces.
// - AC 2 translucent: color-mix() is not visible in computed style; the spec checks that the
//   rail's background has 0 < alpha < 1.
// - AC 5 checks colours and fonts. "Size" has no oracle a browser can read without the builder's
//   scale; it is left to the discipline check and the critic.
//
// 2026-10-04 (foundry-k5r): AC 2 compares every Pages element and every catalog component
// (foundry-cmp-*) before and after the rail edit, element for element. Since the registry installs the sink
// holds shadcn core's whole set (foundry-77j, the owner's whole-set rule) and mounts most of it after its first paint (the owner
// decision 18, foundry-6as), so a read taken at the rail's first paint grew before the second read (468 → 498 at
// 8ee87da, 468 → 597 at 0a6e90c): components mounting, not the edit. Pages itself did not change
// (packages/editor/src/preview/sections/Pages.tsx is byte-identical between f58b4fb and 0a6e90c). AC 2 now waits for
// both panes to read data-sink="complete" (e2e/helpers/sink.ts) before its first read. And the whole set brought one
// more rail: shadcn core's sidebar component fills with the sidebar token by design (foundry-9xh), so it counts as a
// rail beside the dashboard's ("changes only the rail"); nothing else in the comparison changed.
import { test, expect, type Locator, type Page } from "@playwright/test";
import {
  ensureOpen, expectColor, lit, openStudio, pane, px, rgbaIn, rgbaOf, sameColor, styleProp, tid, type ModeName, type Preset, type RGBA,
} from "../helpers/studio";
import { waitForSink } from "../helpers/sink";

const MODES: ModeName[] = ["light", "dark"];
const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];
const pages = (page: Page, mode: ModeName) => pane(page, mode).getByTestId("foundry-section-pages").first();

/** The rail's (or any surface's) effective background colour string. */
async function effectiveBg(loc: Locator): Promise<string> {
  await expect(loc).toBeAttached();
  return loc.evaluate((root) => {
    const alpha = (c: string) => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 1;
      const ctx = cv.getContext("2d")!;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data[3];
    };
    const own = getComputedStyle(root).backgroundColor;
    if (alpha(own) > 0) return own;
    const r = root.getBoundingClientRect();
    const area = r.width * r.height;
    for (const el of Array.from(root.querySelectorAll("*"))) {
      const bg = getComputedStyle(el).backgroundColor;
      const b = el.getBoundingClientRect();
      if (alpha(bg) > 0 && area > 0 && (b.width * b.height) / area >= 0.9) return bg;
    }
    return own;
  });
}

async function effectiveBgRgba(loc: Locator): Promise<RGBA> {
  return rgbaIn(loc, await effectiveBg(loc));
}

/** Background of every element in the Pages section and of every catalog component, keyed by order. */
async function backgrounds(scope: Locator): Promise<{ key: string; inRail: boolean; bg: string }[]> {
  await expect(scope).toBeAttached();
  return scope.evaluate((root) => {
    const pagesSec = root.querySelector('[data-testid="foundry-section-pages"]');
    const set = new Set<Element>();
    if (pagesSec) for (const el of [pagesSec, ...Array.from(pagesSec.querySelectorAll("*"))]) set.add(el);
    for (const c of Array.from(root.querySelectorAll('[data-testid^="foundry-cmp-"]'))) {
      set.add(c);
      for (const d of Array.from(c.querySelectorAll("*"))) set.add(d);
    }
    return [...set].map((el, i) => ({
      key: `${el.getAttribute("data-testid") ?? el.tagName.toLowerCase()}#${i}`,
      // A rail is the Pages dashboard's (foundry-page-sidebar) or shadcn core's sidebar component (foundry-cmp-sidebar,
      // foundry-77j: it reads the sidebar group by design, foundry-9xh). foundry-k5r.
      inRail: !!el.closest('[data-testid="foundry-page-sidebar"], [data-testid="foundry-cmp-sidebar"]'),
      bg: getComputedStyle(el).backgroundColor,
    }));
  });
}

async function setVars(scope: Locator, vars: Record<string, string>) {
  await scope.evaluate((el, v) => { for (const [k, val] of Object.entries(v)) (el as HTMLElement).style.setProperty(k, val); }, vars);
}

test.describe("K5 acceptance", () => {
  test("1. Pages renders dashboard, article, auth form, pricing table and empty state, in both modes", async ({ page }) => {
    await openStudio(page, { bundle: "neutral" });
    for (const mode of MODES) {
      const sec = pages(page, mode);
      await expect(sec, `${mode} foundry-section-pages`).toBeAttached();
      await sec.scrollIntoViewIfNeeded();
      const dash = sec.getByTestId("foundry-page-dashboard").first();
      await expect(dash, `${mode} dashboard`).toBeVisible();
      await expect(dash.getByTestId("foundry-page-sidebar").first(), `${mode} dashboard sidebar`).toBeVisible();
      await expect(dash.getByTestId("foundry-page-header").first(), `${mode} dashboard header`).toBeVisible();
      expect(await dash.locator('[data-testid^="foundry-cmp-card"]').count(), `${mode} dashboard cards`).toBeGreaterThan(0);
      await expect(dash.getByTestId("foundry-tremor-chart").first(), `${mode} dashboard Tremor chart`).toBeVisible();

      const art = sec.getByTestId("foundry-page-article").first();
      await expect(art, `${mode} article`).toBeVisible();
      await expect(art.getByTestId("foundry-page-header").first(), `${mode} article header`).toBeVisible();
      await expect(art.getByTestId("foundry-cmp-blockquote").first(), `${mode} article pull quote`).toBeVisible();
      await expect(art.locator("h1, h2, h3").first(), `${mode} article heading`).toBeVisible();
      await expect(art.locator("p").first(), `${mode} article body text`).toBeVisible();

      const auth = sec.getByTestId("foundry-page-auth").first();
      await expect(auth, `${mode} auth form`).toBeVisible();
      await expect(auth.locator("input").first(), `${mode} auth input`).toBeVisible();
      await expect(auth.locator("button").first(), `${mode} auth button`).toBeVisible();

      await expect(sec.getByTestId("foundry-page-pricing").first(), `${mode} pricing table`).toBeVisible();
      await expect(sec.getByTestId("foundry-page-empty").first(), `${mode} empty state`).toBeVisible();
    }
  });

  test("2. the rail reads the sidebar group: background edit changes only the rail; inverted swaps fill/text; translucent has alpha", async ({ page }) => {
    await openStudio(page, { bundle: "neutral" });
    await waitForSink(page);
    const light = pane(page, "light");
    const rail = pages(page, "light").getByTestId("foundry-page-sidebar").first();
    await expect(rail, "light foundry-page-sidebar").toBeVisible();

    // Rail background edit (the --sidebar token on the pane).
    const before = await backgrounds(light);
    await setVars(light, { "--sidebar": "#12ab34" });
    await expect.poll(async () => sameColor(await effectiveBgRgba(rail), lit("#12ab34")), { message: "the rail follows --sidebar" }).toBe(true);
    const after = await backgrounds(light);
    expect(after.length).toBe(before.length);
    const leaked = after.map((a, i) => (!a.inRail && a.bg !== before[i].bg ? `${a.key}: ${before[i].bg} → ${a.bg}` : "")).filter(Boolean);
    expect(leaked, "backgrounds outside the rail that changed").toEqual([]);
    await light.evaluate((el) => (el as HTMLElement).style.removeProperty("--sidebar"));

    // menu = solid → inverted (U8's option; no custom property carries the menu style).
    await ensureOpen(page, "foundry-ctl-sidebar-toggle", "foundry-option-sidebar-menu-solid");
    await tid(page, "foundry-option-sidebar-menu-solid").click();
    await page.waitForTimeout(300);
    const solidFill = await effectiveBgRgba(rail);
    const solidText = await rgbaOf(rail, "color");
    await tid(page, "foundry-option-sidebar-menu-inverted").click();
    await expect.poll(async () => sameColor(await effectiveBgRgba(rail), solidText), { message: "inverted rail fill = solid text" }).toBe(true);
    expectColor(await rgbaOf(rail, "color"), solidFill, "inverted rail text = solid fill");

    // menu = translucent → a colour-mix background with alpha.
    await tid(page, "foundry-option-sidebar-menu-translucent").click();
    await expect.poll(async () => { const a = (await rgbaIn(rail, await styleProp(rail, "background-color")))[3]; return a > 0 && a < 255; },
      { message: "translucent rail background has 0 < alpha < 1" }).toBe(true);
  });

  test("3. the page header reads the header group; sticky=true yields position: sticky", async ({ page }) => {
    await openStudio(page, { bundle: "neutral" });
    const light = pane(page, "light");
    const headers = pages(page, "light").getByTestId("foundry-page-header");
    await expect(headers.first(), "light foundry-page-header").toBeVisible();
    await setVars(light, { "--header": "#12ab34", "--header-foreground": "#fedcba", "--header-border": "#ab1234" });
    await page.waitForTimeout(300);
    const n = await headers.count();
    for (let i = 0; i < n; i++) {
      const h = headers.nth(i);
      expectColor(await effectiveBgRgba(h), lit("#12ab34"), `header ${i} background follows --header`);
      expectColor(await rgbaOf(h, "color"), lit("#fedcba"), `header ${i} text follows --header-foreground`);
      for (const d of ["top", "right", "bottom", "left"]) {
        if (px(await styleProp(h, `border-${d}-width`)) > 0) expectColor(await rgbaOf(h, `border-${d}-color`), lit("#ab1234"), `header ${i} border-${d} follows --header-border`);
      }
    }

    // sticky is an enum (U8's option).
    await ensureOpen(page, "foundry-ctl-header-toggle", "foundry-option-header-sticky-true");
    await tid(page, "foundry-option-header-sticky-false").click();
    await expect.poll(async () => styleProp(headers.first(), "position")).not.toBe("sticky");
    await tid(page, "foundry-option-header-sticky-true").click();
    for (let i = 0; i < n; i++) await expect.poll(async () => styleProp(headers.nth(i), "position"), { message: `header ${i} position` }).toBe("sticky");
  });

  test("4. VoiceBox: active nav item has a 3px rgb(239,68,68) bottom border; Blockquote a 4px rgb(239,68,68) left border", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    for (const mode of MODES) {
      const art = pages(page, mode).getByTestId("foundry-page-article").first();
      await expect(art, `${mode} article`).toBeAttached();
      const nav = art.getByTestId("foundry-page-nav-active").first();
      await expect(nav, `${mode} active nav item`).toBeVisible();
      expect(px(await styleProp(nav, "border-bottom-width")), `${mode} nav border-bottom-width`).toBe(3);
      expectColor(await rgbaOf(nav, "border-bottom-color"), lit("rgb(239,68,68)"), `${mode} nav border-bottom-color`);
      const q = art.getByTestId("foundry-cmp-blockquote").first();
      await expect(q, `${mode} blockquote`).toBeVisible();
      expect(px(await styleProp(q, "border-left-width")), `${mode} blockquote border-left-width`).toBe(4);
      expectColor(await rgbaOf(q, "border-left-color"), lit("rgb(239,68,68)"), `${mode} blockquote border-left-color`);
    }
  });

  test("5. no page-level surface hardcodes a colour or font (every visible element uses the pane's roles and fonts)", async ({ page }) => {
    for (const bundle of PRESETS) {
      await openStudio(page, { bundle });
      for (const mode of MODES) {
        const sec = pages(page, mode);
        await expect(sec, `${bundle} ${mode} foundry-section-pages`).toBeAttached();
        const bad = await pane(page, mode).evaluate((root) => {
          const probe = (c: string) => {
            const s = document.createElement("span");
            s.style.color = c;
            root.appendChild(s);
            const v = getComputedStyle(s).color;
            s.remove();
            return v;
          };
          const cv = document.createElement("canvas");
          cv.width = cv.height = 1;
          const ctx = cv.getContext("2d")!;
          const rgba = (c: string) => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, 1, 1);
            const d = ctx.getImageData(0, 0, 1, 1).data;
            return [d[0], d[1], d[2], d[3]];
          };
          // Every custom property defined on the pane: from matching style rules, the inline style and known role keys.
          const names = new Set<string>();
          const visit = (rules: CSSRuleList) => {
            for (const r of Array.from(rules)) {
              if (r instanceof CSSStyleRule) {
                try { if (root.matches(r.selectorText)) for (let i = 0; i < r.style.length; i++) if (r.style[i].startsWith("--")) names.add(r.style[i]); } catch { /* selector root can't match */ }
              }
              const inner = (r as CSSGroupingRule).cssRules;
              if (inner) visit(inner);
            }
          };
          for (const sh of Array.from(document.styleSheets)) { try { visit(sh.cssRules); } catch { /* cross-origin sheet */ } }
          const inline = (root as HTMLElement).style;
          for (let i = 0; i < inline.length; i++) if (inline[i].startsWith("--")) names.add(inline[i]);
          for (const k of ["background", "foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "accent", "accent-foreground",
            "muted", "muted-foreground", "card", "card-foreground", "popover", "popover-foreground", "border", "border-strong", "input", "ring", "destructive",
            "highlight", "link", "dim", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "sidebar", "sidebar-foreground", "sidebar-accent",
            "sidebar-accent-foreground", "sidebar-border", "sidebar-ring", "sidebar-primary", "sidebar-primary-foreground", "header", "header-foreground", "header-border",
            "code-background", "code-foreground", "code-keyword", "code-string", "code-comment", "code-function", "code-number"]) names.add(`--${k}`);
          const pcs = getComputedStyle(root);
          const roles: number[][] = [];
          for (const n of names) {
            const v = pcs.getPropertyValue(n).trim();
            if (v && CSS.supports("color", v)) roles.push(rgba(probe(v)));
          }
          const first = (ff: string) => ff.split(",")[0].trim().replace(/^["']|["']$/g, "").toLowerCase();
          const fonts = ["--font-heading", "--font-body", "--font-mono"].map((n) => pcs.getPropertyValue(n).trim()).filter(Boolean).map(first);
          const near = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 3 : 2));
          const ok = (c: string) => { const x = rgba(c); return x[3] === 0 || roles.some((r) => near(x, r)); };

          const sec = root.querySelector('[data-testid="foundry-section-pages"]');
          if (!sec) return ["no foundry-section-pages"];
          const out: string[] = [];
          const els = [sec, ...Array.from(sec.querySelectorAll("*"))];
          els.forEach((el, i) => {
            const r = el.getBoundingClientRect();
            const vis = (el as Element & { checkVisibility?: (o?: object) => boolean }).checkVisibility?.({ visibilityProperty: true }) ?? true;
            if (!vis || r.width * r.height <= 0) return;
            const cs = getComputedStyle(el);
            const id = `${el.getAttribute("data-testid") ?? el.tagName.toLowerCase()}#${i}`;
            const check = (prop: string) => { const v = cs.getPropertyValue(prop); if (!ok(v)) out.push(`${id} ${prop}=${v}`); };
            check("color");
            check("background-color");
            for (const d of ["top", "right", "bottom", "left"]) if (parseFloat(cs.getPropertyValue(`border-${d}-width`)) > 0) check(`border-${d}-color`);
            if (fonts.length && !fonts.includes(first(cs.fontFamily))) out.push(`${id} font-family=${cs.fontFamily}`);
          });
          if (!fonts.length) out.push("pane defines none of --font-heading/--font-body/--font-mono");
          return out;
        });
        expect(bad.slice(0, 20), `${bundle} ${mode}: ${bad.length} off-token values in Pages`).toEqual([]);
      }
    }
  });
});
