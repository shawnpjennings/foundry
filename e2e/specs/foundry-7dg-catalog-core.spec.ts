// K1 (foundry-7dg) — catalog core components.
// Codifies the acceptance spec § K1 (BROWSER PASS, AC 1–8), plus the the interaction tables
// fixture cells for the families that have a K1 test id (K1 scope: "honor data-force-state").
// Locked test: a wrong test is a question for the owner, not an edit.
//
// Not here: CODE PASS ("bun run discipline" + bun test) is foundry-7dg-discipline; "critic report
// PASS against the interaction tables" is the critic's, not a test. The walk is foundry-7dg-walk.
//
// K1 needs only `?bundle=` and the two preview panes (CONTRACT.md): no shell, no K3 states rows.
// States are forced by setting data-force-state on the foundry-cmp-* element (forceState).
// 2026-10-04, decision 18 (foundry-6as): the sink mounts most specimens after its
// first paint; AC 8 (the tooltip: specimens mounting above the trigger moved it) now waits for both panes to read data-sink="complete" (e2e/helpers/sink.ts) before it hovers the trigger.
import { test, expect, type Locator, type Page } from "@playwright/test";
import {
  cmp, expectColor, forceState, lit, luminance, openStudio, pane, px, rgbaIn, rgbaOf, styleOf, styleProp,
  firstFamily, sameColor, type RGBA,
} from "../helpers/studio";
import { FIXTURE_CELLS, type Cell } from "../helpers/tables";
import { cellMismatches } from "../helpers/cells";
import { waitForSink } from "../helpers/sink";

const SIDES = ["top", "right", "bottom", "left"] as const;

/** The element that carries an input's own styles: foundry-cmp-input itself, or the <input> inside it. */
async function inputTarget(loc: Locator): Promise<Locator> {
  await expect(loc).toBeAttached();
  const tag = await loc.evaluate((el) => el.tagName);
  return tag === "INPUT" || tag === "TEXTAREA" ? loc : loc.locator("input, textarea").first();
}

/** Computed text-transform and font-family of the element that renders a button's label text. */
async function labelStyle(loc: Locator): Promise<{ transform: string; family: string; text: string }> {
  await expect(loc).toBeAttached();
  return loc.evaluate((el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    let host: Element = el;
    while ((n = w.nextNode())) {
      if ((n.textContent ?? "").trim()) { host = n.parentElement ?? el; break; }
    }
    const cs = getComputedStyle(host);
    return { transform: cs.textTransform, family: cs.fontFamily, text: (el.textContent ?? "").trim() };
  });
}

/** Box-shadow layers as { color, lengths } (computed form puts the colour first). */
function shadowLayers(s: string): { color: string; lengths: number[] }[] {
  if (!s || s.trim() === "none") return [];
  const layers: string[] = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { layers.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) layers.push(cur.trim());
  return layers.map((l) => {
    const cm = /(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|#[0-9a-f]{3,8}\b/i.exec(l);
    const color = cm ? cm[0] : "";
    const rest = (cm ? l.replace(cm[0], " ") : l).replace(/\binset\b/, " ");
    const lengths = [...rest.matchAll(/(-?[\d.]+)px/g)].map((m) => Math.round(parseFloat(m[1])));
    return { color, lengths };
  });
}

/** Border widths of all four sides, in px. */
async function borderWidths(loc: Locator): Promise<number[]> {
  const s = await styleOf(loc, SIDES.map((d) => `border-${d}-width`));
  return SIDES.map((d) => px(s[`border-${d}-width`]));
}

/** Wait (≤ 3 s, for transitions) until a colour property matches, then assert it with a readable message. */
async function settleColor(loc: Locator, prop: string, want: RGBA, what: string) {
  const t0 = Date.now();
  let got = await rgbaOf(loc, prop);
  while (!sameColor(got, want) && Date.now() - t0 < 3_000) {
    await loc.page().waitForTimeout(100);
    got = await rgbaOf(loc, prop);
  }
  expectColor(got, want, what);
}

async function opacityOf(loc: Locator) {
  return parseFloat(await styleProp(loc, "opacity"));
}

/** Map a fixture-cell family to its K1 element (only families with a K1 test id). */
const K1_FAMILIES: Record<string, string> = {
  "button-primary": "button-primary",
  "button-ghost": "button-ghost",
  input: "input",
  "card-elevated": "card-elevated",
  "list-item": "list-item",
};

async function tableMismatches(page: Page, cells: Cell[]): Promise<string[]> {
  const bad: string[] = [];
  for (const cell of cells) {
    const host = cmp(page, "light", K1_FAMILIES[cell.family]);
    await expect(host).toBeAttached();
    await forceState(host, cell.state === "default" ? null : cell.state);
    const target = cell.family === "input" ? await inputTarget(host) : host;
    // Let any transition settle before reading computed values.
    await page.waitForTimeout(400);
    bad.push(...(await cellMismatches(target, cell)));
    await forceState(host, null);
  }
  return bad;
}

test.describe("K1 acceptance", () => {
  test("1. RawBlock primary: forced hover inverts to white/black; forced active is black with a 5px border", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    const b = cmp(page, "light", "button-primary");
    await expect(b).toBeVisible();
    await forceState(b, "hover");
    await settleColor(b, "background-color", lit("rgb(255,255,255)"), "RawBlock primary hover background");
    expectColor(await rgbaOf(b, "color"), lit("rgb(0,0,0)"), "RawBlock primary hover color");
    await forceState(b, "active");
    await settleColor(b, "background-color", lit("rgb(0,0,0)"), "RawBlock primary active background");
    expect(await borderWidths(b), "RawBlock primary active border-width").toEqual([5, 5, 5, 5]);
  });

  test("2. VoiceBox primary: forced hover is rgb(239,68,68); forced active is darker than hover", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    const b = cmp(page, "light", "button-primary");
    await expect(b).toBeVisible();
    await forceState(b, "hover");
    await settleColor(b, "background-color", lit("rgb(239,68,68)"), "VoiceBox primary hover background");
    const hover = await rgbaOf(b, "background-color");
    await forceState(b, "active");
    await page.waitForTimeout(400);
    const active = await rgbaOf(b, "background-color");
    expect(luminance(active), `active rgba(${active.join(",")}) must be darker than hover rgba(${hover.join(",")})`).toBeLessThan(luminance(hover));
  });

  test("3. focused input: RawBlock border 5px and outline none; VoiceBox box-shadow has 0 0 0 4px rgb(10,10,10)", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    let input = await inputTarget(cmp(page, "light", "input"));
    await input.click();
    await expect(input).toBeFocused();
    await page.waitForTimeout(400);
    expect(await borderWidths(input), "RawBlock focused input border-width").toEqual([5, 5, 5, 5]);
    expect(await styleProp(input, "outline-style"), "RawBlock focused input outline").toBe("none");

    await openStudio(page, { bundle: "voicebox" });
    input = await inputTarget(cmp(page, "light", "input"));
    await input.click();
    await expect(input).toBeFocused();
    await page.waitForTimeout(400);
    const shadow = await styleProp(input, "box-shadow");
    const want = lit("rgb(10,10,10)");
    let hit = false;
    for (const layer of shadowLayers(shadow)) {
      const [x, y, blur, spread] = layer.lengths;
      if (x === 0 && y === 0 && blur === 0 && spread === 4 && layer.color) {
        const c = await rgbaIn(pane(page, "light"), layer.color);
        if (c.every((v, i) => Math.abs(v - want[i]) <= (i === 3 ? 3 : 2))) hit = true;
      }
    }
    expect(hit, `VoiceBox focused input box-shadow "${shadow}" lacks 0 0 0 4px rgb(10, 10, 10)`).toBe(true);
  });

  test("4. disabled button: RawBlock opacity 1 and background --muted; VoiceBox opacity 0.35", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    let d = cmp(page, "light", "button-disabled");
    await expect(d).toBeVisible();
    expect(await opacityOf(d), "RawBlock disabled opacity").toBeCloseTo(1, 3);
    expectColor(await rgbaOf(d, "background-color"), await rgbaIn(pane(page, "light"), "var(--muted)"), "RawBlock disabled background vs --muted");

    await openStudio(page, { bundle: "voicebox" });
    d = cmp(page, "light", "button-disabled");
    await expect(d).toBeVisible();
    expect(await opacityOf(d), "VoiceBox disabled opacity").toBeCloseTo(0.35, 3);
  });

  test("5. elevated card: VoiceBox border-top 4px rgb(239,68,68); RawBlock 5px on all sides", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    let c = cmp(page, "light", "card-elevated");
    await expect(c).toBeVisible();
    expect(px(await styleProp(c, "border-top-width")), "VoiceBox elevated border-top-width").toBe(4);
    expectColor(await rgbaOf(c, "border-top-color"), lit("rgb(239,68,68)"), "VoiceBox elevated border-top-color");

    await openStudio(page, { bundle: "rawblock" });
    c = cmp(page, "light", "card-elevated");
    await expect(c).toBeVisible();
    expect(await borderWidths(c), "RawBlock elevated card border widths").toEqual([5, 5, 5, 5]);
  });

  test("6. button labels: uppercase in RawBlock and VoiceBox, none in Neutral; label fonts Archivo Black / Work Sans", async ({ page }) => {
    const cases = [
      { bundle: "rawblock", transform: "uppercase", family: "Archivo Black" },
      { bundle: "voicebox", transform: "uppercase", family: "Work Sans" },
      { bundle: "neutral", transform: "none", family: null },
    ];
    for (const c of cases) {
      await openStudio(page, { bundle: c.bundle });
      for (const name of ["button-primary", "button-ghost"]) {
        const b = cmp(page, "light", name);
        await expect(b).toBeVisible();
        const s = await labelStyle(b);
        expect(s.text, `${c.bundle} ${name} has a label`).not.toBe("");
        expect(s.transform, `${c.bundle} ${name} label text-transform`).toBe(c.transform);
        if (c.family) expect(firstFamily(s.family), `${c.bundle} ${name} label font-family`).toBe(c.family);
      }
    }
  });

  test("7. RawBlock ghost underline, hover --link; list item hover underline, active background rgb(0,0,0)", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    const g = cmp(page, "light", "button-ghost");
    await expect(g).toBeVisible();
    expect(await styleProp(g, "text-decoration-line"), "ghost default text-decoration").toBe("underline");
    await forceState(g, "hover");
    await page.waitForTimeout(400);
    expectColor(await rgbaOf(g, "color"), await rgbaIn(pane(page, "light"), "var(--link)"), "ghost hover color vs --link");

    const li = cmp(page, "light", "list-item");
    await expect(li).toBeVisible();
    await forceState(li, "hover");
    await page.waitForTimeout(400);
    expect(await styleProp(li, "text-decoration-line"), "list item hover text-decoration").toBe("underline");
    await forceState(li, "active");
    await page.waitForTimeout(400);
    expectColor(await rgbaOf(li, "background-color"), lit("rgb(0,0,0)"), "list item active background");
  });

  test("8. tooltip: RawBlock renders no arrow; VoiceBox renders a 6px arrow", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await waitForSink(page);
    let trigger = cmp(page, "light", "tooltip");
    await expect(trigger).toBeVisible();
    await trigger.hover();
    await expect(pane(page, "light").getByTestId("foundry-cmp-tooltip-popup").first()).toBeVisible();
    await expect(page.getByTestId("foundry-cmp-tooltip-arrow"), "RawBlock tooltip arrow element").toHaveCount(0);

    await openStudio(page, { bundle: "voicebox" });
    await waitForSink(page);
    trigger = cmp(page, "light", "tooltip");
    await expect(trigger).toBeVisible();
    await trigger.hover();
    await expect(pane(page, "light").getByTestId("foundry-cmp-tooltip-popup").first()).toBeVisible();
    const arrow = pane(page, "light").getByTestId("foundry-cmp-tooltip-arrow").first();
    await expect(arrow).toBeAttached();
    const size = await arrow.evaluate((el) => {
      const cs = getComputedStyle(el);
      const h = el as HTMLElement;
      return [h.offsetWidth ?? 0, h.offsetHeight ?? 0, parseFloat(cs.width) || 0, parseFloat(cs.height) || 0];
    });
    expect(size.some((v) => Math.round(v) === 6), `VoiceBox tooltip arrow is 6px (got ${size.join("/")})`).toBe(true);
    const box = await arrow.boundingBox();
    expect(box && box.width > 0 && box.height > 0, "VoiceBox tooltip arrow is rendered").toBe(true);
  });
});

test.describe("K1 honors data-force-state: INTERACTION_TABLES fixture cells", () => {
  const scoped = (preset: "rawblock" | "voicebox") => FIXTURE_CELLS[preset].filter((c) => c.family in K1_FAMILIES);

  test("tables: rawblock fixture cells (button primary/ghost/disabled, input, card-elevated, list-item)", async ({ page }) => {
    await openStudio(page, { bundle: "rawblock" });
    await expect(pane(page, "light")).toBeAttached();
    expect(await tableMismatches(page, scoped("rawblock"))).toEqual([]);
  });

  test("tables: voicebox fixture cells (button primary/ghost/disabled, input, card-elevated, list-item)", async ({ page }) => {
    await openStudio(page, { bundle: "voicebox" });
    await expect(pane(page, "light")).toBeAttached();
    expect(await tableMismatches(page, scoped("voicebox"))).toEqual([]);
  });
});

