// U7 — rules panel and icon library switch (foundry-ldf)
// Codifies the acceptance spec § U7 — rules panel and icon library switch (BROWSER PASS: this
// file + foundry-ldf-walk).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CODE PASS ("passes") names neither a file nor an API, so it has no locked unit file here
// (e2e/helpers/CONTRACT.md § Walks for GUI beads).
// 2026-10-04, decision 18 (foundry-6as): the sink mounts most specimens after its
// first paint; AC 3 now waits for both panes to read data-sink="complete" (e2e/helpers/sink.ts) before it counts the preview's icons.
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { openStudio, tid, pane, fixturePath } from "../helpers/studio";
import { waitForSink } from "../helpers/sink";

/**
 * RawBlock's Do's and Don'ts from the fixture, in order, emphasis stripped. Each is compared by the
 * text after its leading "Do"/"Don't", so the panel may render that word as it likes (badge, bold…).
 */
function fixtureRules(): string[] {
  const md = readFileSync(fixturePath("rawblock.DESIGN.md"), "utf8");
  const section = md.split(/^## Do's and Don'ts\s*$/m)[1].split(/^## /m)[0];
  return section.split("\n").map((l) => /^\d+\.\s+(.*)$/.exec(l.trim())?.[1]).filter((x): x is string => !!x)
    .map((r) => r.replace(/\*\*/g, "").replace(/^(Do|Don't)\s+/, "").trim());
}
const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** The DESIGN.md "## Do's and Don'ts" section body (up to the next H2). */
function dosAndDonts(md: string): string {
  const m = /^##\s+Do['’]s and Don['’]ts\s*$/m.exec(md);
  if (!m) throw new Error("DESIGN.md tab has no \"## Do's and Don'ts\" section");
  const rest = md.slice(m.index + m[0].length);
  const next = /^## /m.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}

async function openRules(page: Page) {
  const panel = tid(page, "foundry-rules");
  if (!(await panel.isVisible())) await tid(page, "foundry-rules-open").click();
  await expect(panel).toBeVisible();
  return panel;
}

/** Every rendered preview icon's svg classes (icons carry data-foundry-icon; the svg is the icon or inside it). */
const iconClasses = (page: Page) =>
  tid(page, "foundry-preview-well").locator("[data-foundry-icon]").evaluateAll((els) =>
    els.map((el) => {
      const svg = el.tagName.toLowerCase() === "svg" ? el : el.querySelector("svg");
      return svg ? svg.getAttribute("class") ?? "" : "(no svg)";
    }));

const ICONIFY_API = /^https?:\/\/api\.(iconify\.design|simplesvg\.com|unisvg\.com)\//;

test.describe("U7 rules panel (foundry-ldf)", () => {
  test("1. foundry-rules lists the 10 RawBlock rules in order with RULE badges", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    const panel = await openRules(page);
    const rules = panel.getByTestId("foundry-rule");
    const expected = fixtureRules();
    expect(expected).toHaveLength(10);
    await expect(rules).toHaveCount(10);
    const texts = (await rules.allTextContents()).map(squash);
    expected.forEach((r, i) => expect(texts[i], `rule ${i + 1}`).toContain(squash(r)));
    for (let i = 0; i < 10; i++) await expect(rules.nth(i).getByTestId("foundry-rule-badge")).toHaveText(/^\s*RULE\s*$/i);
  });

  test("2. an added rule appears in the DESIGN.md tab under Do's and Don'ts", async ({ page }) => {
    const rule = "Never center body text.";
    await openStudio(page, { bundle: "rawblock" });
    const panel = await openRules(page);
    await tid(page, "foundry-rule-new").fill(rule);
    await tid(page, "foundry-rule-add").click();
    await expect(panel.getByTestId("foundry-rule")).toHaveCount(11);
    await expect(panel.getByTestId("foundry-rule").last()).toContainText(rule);

    const drawer = tid(page, "foundry-drawer");
    if (!(await drawer.isVisible())) await tid(page, "foundry-open-code").click();
    await expect(drawer).toBeVisible();
    await tid(page, "foundry-code-designmd").click();
    const content = tid(page, "foundry-code-content");
    await expect(content).toBeVisible();
    expect(dosAndDonts(await content.innerText())).toContain(rule);
  });
});

test.describe("U7 icon library switch (foundry-ldf) [network]", () => {
  test("3. the icon switch changes every preview icon's prefix; none keeps functional icons; a blocked API shows a placeholder", async ({ page, browser }, testInfo) => {
    await openStudio(page, { bundle: "neutral" });
    await waitForSink(page);
    for (const prefix of ["tabler", "ph", "lucide"]) {
      await tid(page, `foundry-icons-${prefix}`).click();
      await expect.poll(async () => {
        const cls = await iconClasses(page);
        return cls.length > 0 && cls.every((c) => c.split(/\s+/).includes(`iconify--${prefix}`));
      }, { message: `every preview icon is iconify--${prefix}` }).toBe(true);
    }

    const well = tid(page, "foundry-preview-well");
    const functional = well.locator('[data-foundry-icon="functional"]');
    const functionalBefore = await functional.count();
    expect(functionalBefore, "the preview has functional icons").toBeGreaterThan(0);
    await tid(page, "foundry-icons-none").click();
    await expect.poll(async () => {
      const dec = await well.locator('[data-foundry-icon="decorative"]').all();
      for (const d of dec) if (await d.isVisible()) return false;
      return true;
    }, { message: "no decorative icon is visible with none" }).toBe(true);
    await expect(functional).toHaveCount(functionalBefore);
    await expect(functional.first()).toBeVisible();
    const baseWidth = (await pane(page, "light").boundingBox())?.width ?? 0;
    expect(baseWidth).toBeGreaterThan(0);

    // A blocked Iconify API: a fresh context (no cached icons) with the API aborted.
    const ctx = await browser.newContext({
      baseURL: (testInfo.project.use.baseURL as string | undefined) ?? "http://localhost:5190",
      viewport: page.viewportSize() ?? { width: 1440, height: 900 },
    });
    try {
      const blocked = await ctx.newPage();
      await blocked.route(ICONIFY_API, (r) => r.abort());
      await openStudio(blocked, { bundle: "neutral" });
      await tid(blocked, "foundry-icons-tabler").click();
      const ph = tid(blocked, "foundry-preview-well").locator("[data-foundry-icon-placeholder]").first();
      await expect(ph).toBeVisible();
      const box = await ph.boundingBox();
      expect((box?.width ?? 0) > 0 && (box?.height ?? 0) > 0, `placeholder box ${JSON.stringify(box)}`).toBe(true);
      const width = (await pane(blocked, "light").boundingBox())?.width ?? 0;
      expect(Math.abs(width - baseWidth), `preview pane width ${width} vs ${baseWidth}`).toBeLessThanOrEqual(1);
    } finally {
      await ctx.close();
    }
  });
});
