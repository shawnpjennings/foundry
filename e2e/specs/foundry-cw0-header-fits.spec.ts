// foundry-cw0 — nothing in the header is cut at 1024 (BROWSER PASS).
// Codifies the acceptance criteria of foundry-cw0:
//   BROWSER PASS — spec for this bead: at 1024 and at 1440, with and without unsaved edits and with the longest
//   bundle name in the library, every header control's right edge is inside the viewport.
//   1. Nothing in the header is clipped at 1024.
//   2. Played by hand at 1024.
// Written 2026-10-02. "The longest bundle name in the library" is made the way a
// person makes one: save an edited preset, then rename it from the switcher to a long name.
import { test, expect, type Page } from "@playwright/test";
import { banner, bundleAction, chromeToggle, field, headerButton, switcher, typeInto, unsavedFlag } from "../helpers/person";

const LONG = "VoiceBox (imported) Velvet, the long-named copy the owner keeps for client work";

/** Every control in the header (buttons, the switcher, the unsaved flag) that sits outside the window or is cut. */
async function outside(page: Page): Promise<string[]> {
  const vw = page.viewportSize()!.width;
  return banner(page).evaluate((header, width) => {
    const out: string[] = [];
    const items = Array.from(header.querySelectorAll("button, [role='button'], a, input, .fc-flag"))
      .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden");
    for (const e of items) {
      const r = e.getBoundingClientRect();
      const name = (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 40);
      if (r.right > width + 0.5) out.push(`"${name}" ends at ${Math.round(r.right)}px (window ${width})`);
      if (r.left < -0.5) out.push(`"${name}" starts at ${Math.round(r.left)}px`);
    }
    if (header.scrollWidth > header.clientWidth + 1) out.push(`the header's content is ${header.scrollWidth}px wide in ${header.clientWidth}px`);
    return out;
  }, vw);
}

test("BROWSER PASS: at 1024 and 1440, with and without unsaved edits, with the library's longest name, every header control is inside the window", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  // the longest name in the library: an edited preset, saved, renamed from the switcher
  await typeInto(field(page, "Canvas background"), "#123456");
  await headerButton(page, "Save").click();
  await expect(unsavedFlag(page)).toBeHidden();
  await bundleAction(page, "Rename…");
  await typeInto(banner(page).getByRole("textbox", { name: /^New name for / }), LONG, { enter: true });
  await expect(switcher(page)).toHaveAccessibleName(new RegExp(LONG.replace(/[()]/g, "\\$&")));

  const faults: string[] = [];
  for (const chrome of ["light", "dark"] as const) {
    if (chrome === "dark") await chromeToggle(page).click();
    for (const width of [1440, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(200);
      faults.push(...(await outside(page)).map((f) => `${width}, ${chrome} chrome, saved: ${f}`));
      await typeInto(field(page, "Canvas background"), width === 1440 ? "#654321" : "#345678");
      await expect(unsavedFlag(page)).toBeVisible();
      await page.waitForTimeout(200);
      faults.push(...(await outside(page)).map((f) => `${width}, ${chrome} chrome, UNSAVED showing: ${f}`));
      await expect(chromeToggle(page), `${width}: the chrome toggle can be clicked`).toBeInViewport({ ratio: 1 });
      await headerButton(page, "Save").click();
      await expect(unsavedFlag(page)).toBeHidden();
    }
  }
  expect(faults, "header controls outside the window, or a header wider than the window").toEqual([]);
});

test("AC 1: at 1024 a preset's header (Neutral, UNSAVED showing) is not clipped either", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/");
  await typeInto(field(page, "Canvas background"), "#123456");
  await expect(unsavedFlag(page)).toBeVisible();
  expect(await outside(page)).toEqual([]);
});
