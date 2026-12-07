// Compare an element's computed style to one INTERACTION_TABLES fixture cell (T0, foundry-c7u).
// No test-runner imports: used by Playwright specs (Node) and by bun tests driving a browser (E10).
import type { Locator } from "@playwright/test";
import type { Cell, Expect } from "./tables.ts";

type RGBA = [number, number, number, number];

/** Everything needed from the page in one round trip: computed props + resolved expectations. */
async function probe(el: Locator, exps: Expect[]) {
  return el.evaluate((node, list) => {
    const toRgba = (c: string): [number, number, number, number] => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 1;
      const ctx = cv.getContext("2d")!;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3]];
    };
    const resolve = (expr: string) => {
      const p = document.createElement("span");
      p.style.color = expr;
      (node.parentElement ?? node).appendChild(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return toRgba(c);
    };
    const cs = getComputedStyle(node);
    return list.map((e: any) => {
      const actual = cs.getPropertyValue(e.prop);
      const out: any = { prop: e.prop, actual };
      if ("eq" in e || "darkerThan" in e) {
        out.actualRgba = toRgba(actual);
        out.expectRgba = resolve(e.eq ?? e.darkerThan);
      }
      if ("px" in e && typeof e.px === "string") {
        out.tokenPx = getComputedStyle(node).getPropertyValue(`--${e.px}`).trim();
      }
      return out;
    });
  }, exps as unknown[]);
}

const lum = ([r, g, b]: RGBA) => {
  const f = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const near = (a: RGBA, b: RGBA) => a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 3 : 2));

/** Returns one message per expectation the element misses; [] means the cell matches. */
export async function cellMismatches(el: Locator, cell: Cell, label = `${cell.family}:${cell.state}`): Promise<string[]> {
  const got = await probe(el, cell.expect);
  const bad: string[] = [];
  cell.expect.forEach((e, i) => {
    const g = got[i] as { actual: string; actualRgba?: RGBA; expectRgba?: RGBA; tokenPx?: string };
    if ("eq" in e) {
      if (!near(g.actualRgba!, g.expectRgba!)) bad.push(`${label} ${e.prop}: ${g.actual} ≠ ${e.eq} (${g.expectRgba!.join(",")})`);
    } else if ("darkerThan" in e) {
      if (!(lum(g.actualRgba!) < lum(g.expectRgba!))) bad.push(`${label} ${e.prop}: ${g.actual} is not darker than ${e.darkerThan}`);
    } else if ("px" in e) {
      const want = typeof e.px === "number" ? e.px : Math.round(parseFloat(g.tokenPx ?? "NaN"));
      if (Math.round(parseFloat(g.actual)) !== want) bad.push(`${label} ${e.prop}: ${g.actual} ≠ ${want}px${typeof e.px === "string" ? ` (--${e.px})` : ""}`);
    } else if ("is" in e) {
      if (g.actual.trim() !== e.is) bad.push(`${label} ${e.prop}: "${g.actual}" ≠ "${e.is}"`);
    } else if ("contains" in e) {
      if (!g.actual.includes(e.contains)) bad.push(`${label} ${e.prop}: "${g.actual}" lacks "${e.contains}"`);
    }
  });
  return bad;
}
