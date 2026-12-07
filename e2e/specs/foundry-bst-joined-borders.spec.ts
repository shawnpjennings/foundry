// foundry-bst — joined groups share one border in every preset (BROWSER PASS).
// Codifies the acceptance criteria of foundry-bst:
//   BROWSER PASS — for each preset, in both panes, every button-group member after the first has a 0 leading border
//                  (horizontal: left; vertical: top) so neighbours share one border, and the button-group-text cell's
//                  border width equals its neighbouring buttons'
//   the owner 2026-10-13 (golden review, Neutral): the text cell takes the buttons' resting look (`button-secondary@rest`), so
//   its border colour and fill also equal theirs: borderless in Neutral, ruled in RawBlock and VoiceBox.
//   1. Root cause fixed where it lives: the group's joins are `!important` (button-group.tsx), so a bundle's table cell
//      that sets the border shorthand (RawBlock, unlayered) cannot draw the dropped border back; the text cell uses
//      --bw-default.
//   2. GENERALIZE: the Input OTP's two groups never touch (its separator keeps its width when icon library `none` hides
//      the dash), so their borders cannot double at the seam.
// Found by the owner on the decision 13 golden review (2026-10-13).
import { test, expect } from "@playwright/test";
import { waitForSink } from "../helpers/sink";
import { openStudio, type Preset } from "../helpers/studio";

const PRESETS: Preset[] = ["neutral", "rawblock", "voicebox"];

for (const preset of PRESETS) {
  test(`${preset}: button groups share borders; the text cell matches; OTP groups keep apart`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openStudio(page, { bundle: preset });
    await waitForSink(page);
    const panes = await page.evaluate(() =>
      ["light", "dark"].map((mode) => {
        const pane = document.querySelector(`[data-mode="${mode}"][data-sink]`)!;
        const groups = [...pane.querySelectorAll('[data-slot="button-group"]')].map((g) => {
          const vertical = g.getAttribute("data-orientation") === "vertical";
          const members = [...g.children].filter((c) => c.hasAttribute("data-slot") && c.getAttribute("data-slot") !== "button-group-separator");
          return {
            label: g.getAttribute("aria-label") ?? "",
            leading: members.slice(1).map((m) => parseFloat(getComputedStyle(m)[vertical ? "borderTopWidth" : "borderLeftWidth"])),
            text: members.filter((m) => m.getAttribute("data-slot") === "button-group-text").map((m) => parseFloat(getComputedStyle(m).borderTopWidth)),
            buttons: members.filter((m) => m.getAttribute("data-slot") === "button").map((m) => parseFloat(getComputedStyle(m).borderTopWidth)),
            textLook: members.filter((m) => m.getAttribute("data-slot") === "button-group-text").map((m) => { const cs = getComputedStyle(m); return `${cs.borderTopColor} | ${cs.backgroundColor}`; }),
            buttonLook: members.filter((m) => m.getAttribute("data-slot") === "button").map((m) => { const cs = getComputedStyle(m); return `${cs.borderTopColor} | ${cs.backgroundColor}`; }),
          };
        });
        const otp = [...pane.querySelectorAll('[data-slot="input-otp-group"]')].map((g) => g.getBoundingClientRect());
        return { mode, groups, otpGap: otp.length >= 2 ? otp[1]!.left - otp[0]!.right : null };
      }),
    );
    console.log(`foundry-bst ${preset}: ${JSON.stringify(panes)}`);
    for (const p of panes) {
      expect(p.groups.length, `${preset} ${p.mode}: the sink has button groups`).toBeGreaterThan(0);
      for (const g of p.groups) {
        for (const w of g.leading) expect(w, `${preset} ${p.mode} '${g.label}': a member after the first keeps a leading border`).toBe(0);
        for (const w of g.text) expect(w, `${preset} ${p.mode} '${g.label}': the text cell's border equals the buttons'`).toBe(g.buttons[0]);
        for (const l of g.textLook) expect(l, `${preset} ${p.mode} '${g.label}': the text cell's border colour and fill equal the buttons'`).toBe(g.buttonLook[0]);
      }
      expect(p.otpGap, `${preset} ${p.mode}: the Input OTP has two groups`).not.toBeNull();
      expect(p.otpGap!, `${preset} ${p.mode}: the OTP groups keep apart (px)`).toBeGreaterThanOrEqual(8);
    }
  });
}
