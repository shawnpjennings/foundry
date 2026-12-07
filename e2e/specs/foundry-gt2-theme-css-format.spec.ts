// foundry-gt2 — Get Code's theme.css writes an edited colour in the format of the others (BROWSER PASS).
// Codifies the acceptance criteria of foundry-gt2:
//   BROWSER PASS — W-U4: edit Canvas with the drawer open; theme.css shows the new value in oklch.
// Neutral (the studio's default bundle) writes its colours as oklch( … ). The person opens Get Code, chooses the
// theme.css tab, types #123456 into Canvas (the Color section's "Canvas background" field), and reads the tab: the
// light block's --background is an oklch( … ) value, the colour typed (the same sRGB as #123456, read back through the
// browser), and not a hex. The engine half is packages/engine/test/foundry-gt2-export-format.test.ts.
// Written 2026-10-04.
import { test, expect } from "@playwright/test";
import { field, headerButton, openSection, panel, typeInto } from "../helpers/person";

test("BROWSER PASS: Neutral, drawer open on theme.css: Canvas typed #123456 shows as an oklch value in theme.css", async ({ page }) => {
  await page.goto("/");
  await headerButton(page, "Get code").click();
  const drawer = panel(page, "Get Code");
  await expect(drawer).toBeVisible();
  await drawer.getByRole("tab", { name: "theme.css", exact: true }).click();
  const code = drawer.getByRole("tabpanel").getByRole("code").first();
  await expect(code).toContainText("--background:");
  await openSection(page, "Color");
  await typeInto(field(page, "Canvas background"), "#123456");
  // the first --background in the file is the light block's (:root)
  const value = async () => /--background:\s*([^;]+);/.exec(await code.innerText())?.[1]?.trim() ?? "";
  await expect.poll(value, { message: "theme.css follows the edit" }).not.toBe("oklch(1 0 0)");
  const v = await value();
  expect(v, `--background in theme.css: ${v}`).toMatch(/^oklch\(/i);
  const rgb = await page.evaluate((c) => { const s = document.createElement("span"); s.style.color = c; document.body.appendChild(s); const cv = document.createElement("canvas"); cv.width = cv.height = 1; const x = cv.getContext("2d")!; x.fillStyle = getComputedStyle(s).color; x.fillRect(0, 0, 1, 1); s.remove(); return Array.from(x.getImageData(0, 0, 1, 1).data).slice(0, 3); }, v);
  for (const [i, want] of [0x12, 0x34, 0x56].entries()) expect(Math.abs(rgb[i]! - want), `${v} is #123456 (got rgb ${rgb.join(",")})`).toBeLessThanOrEqual(2);
});
