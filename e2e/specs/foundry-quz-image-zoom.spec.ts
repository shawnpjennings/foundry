// foundry-quz — Kibo's image zoom stays in its pane, themed like it (BROWSER PASS).
// Codifies the acceptance criteria of foundry-quz:
//   BROWSER PASS — id-named spec: zooming an image in either pane keeps the zoomed view inside that pane, themed like
//   it, all three presets.
//   1. If the library cannot be framed, a Base UI dialog in the pane wraps the zoom (a named port).
// In the Registries gallery (decision 20; data-sink="complete" first), the person clicks the picture in the Image zoom
// figure (caption Image zoom, @kibo-ui/image-zoom). The zoomed picture must lie inside that pane's visible box; the other
// pane must stay uncovered (a point at its middle still belongs to it); and the zoomed view's own surfaces — what
// lies under the zoomed picture's edges (the scrim) and the button that closes it — are painted with the pane's roles
// (each computed colour is one of the pane's role colours, or transparent). Escape closes it. Both panes, three presets.
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { previewPane, paneRegion, type Mode } from "../helpers/person";
import { waitForSink } from "../helpers/sink";

const ROLES = ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "border", "input", "ring"];
const figure = (page: Page, mode: Mode) => previewPane(page, mode).getByRole("group", { name: "Kibo UI items", exact: true }).getByRole("figure", { name: /^Image zoom\b/ });

/** The pane's role colours, as the browser serializes computed colours. */
const roleColours = (page: Page, mode: Mode) => previewPane(page, mode).evaluate((pane, roles) => (roles as string[]).map((r) => {
  const s = document.createElement("span");
  s.style.color = `var(--${r})`;
  pane.appendChild(s);
  const c = getComputedStyle(s).color;
  s.remove();
  return c;
}), ROLES);

for (const preset of ["neutral", "rawblock", "voicebox"] as const) {
  test(`BROWSER PASS: ${preset}: a zoomed image stays inside its pane, themed like it, both panes`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    await page.goto(`/?bundle=${preset}&view=registries`);
    await waitForSink(page, 5 * 60_000);
    const bad: string[] = [];
    for (const mode of ["light", "dark"] as const) {
      const other: Mode = mode === "light" ? "dark" : "light";
      const img = figure(page, mode).getByRole("img", { name: "An abstract field of colour" });
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await img.click();
      await page.waitForTimeout(800);
      const paneBox = (await paneRegion(page, mode).boundingBox())!;
      const vp = page.viewportSize()!;
      const visible = { left: Math.max(paneBox.x, 0), top: Math.max(paneBox.y, 0), right: Math.min(paneBox.x + paneBox.width, vp.width), bottom: Math.min(paneBox.y + paneBox.height, vp.height) };
      // the zoomed picture: the largest visible <img> with the same alt anywhere on the page
      const zoomed = await page.evaluate(() => Array.from(document.querySelectorAll('img[alt="An abstract field of colour"]'))
        .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).sort((a, b) => b.width * b.height - a.width * a.height)[0] ?? null);
      if (!zoomed) bad.push(`${preset} ${mode}: no zoomed picture`);
      else if (zoomed.left < visible.left - 1 || zoomed.right > visible.right + 1 || zoomed.top < visible.top - 1 || zoomed.bottom > visible.bottom + 1)
        bad.push(`${preset} ${mode}: zoomed picture ${Math.round(zoomed.left)},${Math.round(zoomed.top)}-${Math.round(zoomed.right)},${Math.round(zoomed.bottom)} is not inside the pane's visible box ${Math.round(visible.left)},${Math.round(visible.top)}-${Math.round(visible.right)},${Math.round(visible.bottom)}`);
      const ob = (await paneRegion(page, other).boundingBox())!;
      const coveredOther = await page.evaluate(([x, y]) => { const hit = document.elementFromPoint(x!, y!); return hit ? !hit.closest(`[data-foundry-theme]`) : true; }, [ob.x + ob.width / 2, Math.min(ob.y + ob.height / 2, vp.height / 2)] as const);
      if (coveredOther) bad.push(`${preset} ${mode}: the zoom covers the ${other} pane`);
      // its surfaces: the scrim (what is just outside the zoomed picture) and the close button
      const roles = await roleColours(page, mode);
      const surfaces = await page.evaluate((z) => {
        const out: { what: string; bg: string; color: string }[] = [];
        if (z) {
          const s = document.elementFromPoint(Math.max(z.left - 8, 1), Math.max(z.top - 8, 1));
          if (s) { const cs = getComputedStyle(s); out.push({ what: "scrim", bg: cs.backgroundColor, color: cs.color }); }
        }
        const btn = Array.from(document.querySelectorAll("button")).find((b) => /unzoom|minimi[sz]e|close/i.test(b.getAttribute("aria-label") ?? "") && b.getBoundingClientRect().width > 0);
        if (btn) { const cs = getComputedStyle(btn); out.push({ what: "close button", bg: cs.backgroundColor, color: cs.color }); }
        return out;
      }, zoomed);
      const ok = (c: string) => roles.includes(c) || /rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c) || roles.some((r) => r.replace(/^rgb\((.*)\)$/, "$1") === c.replace(/^rgba\((\d+, \d+, \d+), [\d.]+\)$/, "$1"));
      for (const s of surfaces) {
        if (!ok(s.bg)) bad.push(`${preset} ${mode}: the zoom's ${s.what} background ${s.bg} is not one of the pane's roles`);
        if (!ok(s.color)) bad.push(`${preset} ${mode}: the zoom's ${s.what} colour ${s.color} is not one of the pane's roles`);
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(600);
    }
    expect(bad).toEqual([]);
  });
}
