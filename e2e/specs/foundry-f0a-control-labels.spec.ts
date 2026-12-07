// foundry-f0a — control labels as the owner wrote them; nothing in a control row overlaps (BROWSER PASS).
// Codifies the acceptance criteria of foundry-f0a:
//   BROWSER PASS — at 1440 the BEHAVIOR rows read HOVER / DISABLED / FOCUS ... as in the golden; no flag overlaps any
//   text in any controls row (all sections, both chrome modes, with flags present); long labels wrap or truncate
//   cleanly.
//   1. Sweep every control label against PRD's label table and the golden.
//   2. Locked specs stay green (foundry-1i8, -8tt, -qmm): those specs' own runs.
// The bead's notes add: the switcher's kind tag must not read SAVED beside UNSAVED as if it were state (LIBRARY now).
// Written 2026-10-02. The label table is the engine schema's CONTROLS, which carries
// the owner's labels (one-shot plan § 3, schema.ts); the golden is a reference image (HOVER interaction).
// Whether the golden's FOREGROUND / PRIMARY or the PRD's TEXT / ACCENT win is the owner's open question on this bead; this
// spec checks the schema's labels, whatever they are.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { repoRoot } from "../helpers/studio";
import { banner, chromeToggle, controls, field, footer, headerButton, openSection, pickBundle, switcher, typeInto, unsavedFlag } from "../helpers/person";

test.use({ viewport: { width: 1440, height: 900 } });

const SECTIONS = ["Color", "Type", "Shape", "Space", "Elevation", "Behavior", "Icons", "Sidebar", "Header"];

/** The schema's controls (key → label), from @foundry/engine in a bun subprocess. */
function schemaControls(): { key: string; label: string; section: string }[] {
  const src = join(repoRoot, "packages/engine/src/index.ts");
  const out = execFileSync("bun", ["-e", `const m = await import(${JSON.stringify(src)}); process.stdout.write(JSON.stringify(m.CONTROLS.map((c) => ({ key: c.key, label: c.label, section: c.section }))))`], { cwd: repoRoot, encoding: "utf8" });
  return JSON.parse(out);
}

/**
 * Every control row in the panel, read in the page: its label and key (the row's first two words, as shown), and
 * every piece of text in it (text-node boxes) with whether it is the row's flag. A row is the element the studio draws
 * around one control (class fc-control, read only), found from its reset ("Reset <Label> to the bundle's value").
 */
function readRows(page: Page) {
  return controls(page).evaluate((panelEl) => {
    const resets = Array.from(panelEl.querySelectorAll("button")).filter((b) => /^Reset .+ to the bundle's value$/.test(b.getAttribute("aria-label") ?? ""));
    return resets.map((reset) => {
      const row = reset.closest(".fc-control") ?? reset;
      const rr = row.getBoundingClientRect();
      const label = (reset.getAttribute("aria-label") ?? "").replace(/^Reset (.+) to the bundle's value$/, "$1");
      const pieces: { text: string; flag: boolean; el: number; box: [number, number, number, number]; clips: boolean }[] = [];
      const els: Element[] = [];
      const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = walker.nextNode())) {
        const t = (n.textContent ?? "").trim();
        const parent = n.parentElement!;
        if (!t || parent.closest("input, textarea, select, svg, [hidden]")) continue;
        const cs = getComputedStyle(parent);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        let at = els.indexOf(parent);
        if (at < 0) { els.push(parent); at = els.length - 1; }
        const flag = !!parent.closest("button[aria-label*='fails contrast'], [aria-label*='fail contrast']");
        let clips = false;
        for (let e: Element | null = parent; e && e !== row; e = e.parentElement) if (["hidden", "clip"].includes(getComputedStyle(e).overflowX)) clips = true;
        for (const r of Array.from(range.getClientRects())) if (r.width > 0.5 && r.height > 0.5) pieces.push({ text: t, flag, el: at, box: [r.left, r.top, r.right, r.bottom], clips });
      }
      const lines = (row as HTMLElement).innerText.split("\n").map((l) => l.trim()).filter(Boolean);
      return { label, shown: lines.slice(0, 2), row: [rr.left, rr.top, rr.right, rr.bottom] as [number, number, number, number], pieces };
    });
  });
}

type Rows = Awaited<ReturnType<typeof readRows>>;
const overlap = (a: number[], b: number[]) => Math.min(a[2]!, b[2]!) - Math.max(a[0]!, b[0]!) > 0.5 && Math.min(a[3]!, b[3]!) - Math.max(a[1]!, b[1]!) > 0.5;

/** Overlaps between text pieces of different elements in a row (flag vs text, label vs key, …), and text running out of its row. */
function layoutFaults(rows: Rows): string[] {
  const out: string[] = [];
  for (const r of rows) {
    const ps = r.pieces;
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        if (ps[i]!.el === ps[j]!.el) continue;
        if (overlap(ps[i]!.box, ps[j]!.box)) out.push(`${r.label}: "${ps[i]!.text}"${ps[i]!.flag ? " (flag)" : ""} overlaps "${ps[j]!.text}"${ps[j]!.flag ? " (flag)" : ""}`);
      }
      const p = ps[i]!;
      if (!p.clips && (p.box[2] > r.row[2] + 1 || p.box[0] < r.row[0] - 1)) out.push(`${r.label}: "${p.text}" runs out of its row`);
    }
  }
  return out;
}

async function openAll(page: Page) {
  for (const s of SECTIONS) await openSection(page, s);
}

test.describe("foundry-f0a — control labels and row layout", () => {
  test("BROWSER PASS: the Behavior rows read HOVER, DISABLED, …, FOCUS as in the golden", async ({ page }) => {
    await page.goto("/");
    await openSection(page, "Behavior");
    const keys = ["interaction", "disabled", "disabled-opacity", "focus", "emphasis", "labelCase", "labelFont", "inputFont"];
    const rows = (await readRows(page)).filter((r) => keys.includes(r.shown[1] ?? ""));
    expect(rows.map((r) => r.shown[0]), "Behavior rows, as shown at 1440").toEqual(["HOVER", "DISABLED", "DISABLED OPACITY", "FOCUS", "EMPHASIS", "LABEL CASE", "LABEL FONT", "INPUT FONT"]);
    expect(rows[0]!.shown[1], "the key under HOVER").toBe("interaction");
    await expect(controls(page).getByText(/^interaction$/i).first()).toBeVisible();
    expect((await controls(page).innerText()).split("\n").map((l) => l.trim()), "no row is labelled INTERACTION").not.toContain("INTERACTION");
  });

  for (const chrome of ["light", "dark"] as const) {
    test(`BROWSER PASS: no flag overlaps any text, in any controls row, with flags present (VoiceBox, edited; ${chrome} chrome)`, async ({ page }) => {
      await page.goto("/?bundle=voicebox");
      if (chrome === "dark") {
        await chromeToggle(page).click();
        await expect(chromeToggle(page)).toHaveAccessibleName(/^Chrome: dark\b/);
      }
      // More flags: W-DoD steps 4-5's edits put Canvas at #123456.
      await typeInto(field(page, "Canvas background"), "#123456");
      await openAll(page);
      const rows = await readRows(page);
      const flagged = rows.filter((r) => r.pieces.some((p) => p.flag));
      expect(flagged.length, "rows carrying a flag").toBeGreaterThanOrEqual(5);
      expect(rows.length).toBeGreaterThan(80);
      expect(layoutFaults(rows), "text overlaps or runs out of its row").toEqual([]);
    });
  }

  test("BROWSER PASS: long labels wrap or truncate cleanly at the panel's width (Neutral and RawBlock)", async ({ page }) => {
    await page.goto("/");
    await openAll(page);
    expect(layoutFaults(await readRows(page)), "Neutral").toEqual([]);
    await pickBundle(page, "RawBlock");
    await openAll(page);
    expect(layoutFaults(await readRows(page)), "RawBlock").toEqual([]);
  });

  test("AC 1: every control's label and key in the panel are the schema's (the owner's labels), all 87 of them", async ({ page }) => {
    const schema = schemaControls();
    await page.goto("/");
    await openAll(page);
    const shown = (await readRows(page)).map((r) => ({ label: r.label, key: r.shown[1] }));
    const want = schema.map((c) => ({ label: c.label, key: c.key }));
    const byKey = (a: { key?: string }, b: { key?: string }) => (a.key ?? "").localeCompare(b.key ?? "");
    expect(shown.sort(byKey), "label · key of every row").toEqual(want.sort(byKey));
    for (const r of await readRows(page)) expect(r.shown[0], `${r.label} is shown as its label`).toBe(r.label.toUpperCase());
  });

  test("notes: the switcher's kind reads LIBRARY for a saved bundle, and nothing reads SAVED beside UNSAVED", async ({ page }) => {
    await page.goto("/");
    await typeInto(field(page, "Canvas background"), "#123456");
    await headerButton(page, "Save").click();
    await expect(switcher(page)).toHaveAccessibleName(/\(Library\)/);
    await typeInto(field(page, "Canvas background"), "#654321");
    await expect(unsavedFlag(page)).toBeVisible();
    // The switcher's kind tag says where the bundle lives (Library), not a state (SAVED) beside UNSAVED. The tag is
    // drawn by CSS from the kind (data-kind), so it is read there and in what the tag paints.
    const tag = await switcher(page).locator("[data-kind]").evaluate((e) => ({
      kind: e.getAttribute("data-kind") ?? "",
      painted: [getComputedStyle(e).content, getComputedStyle(e, "::before").content, getComputedStyle(e, "::after").content, e.textContent ?? ""].join(" "),
    }));
    expect(tag.kind, "the switcher's tag").toBe("Library");
    expect(tag.painted.toUpperCase(), "nothing paints SAVED").not.toMatch(/\bSAVED\b/);
    // The footer's source item reads the library, not "SAVED library".
    expect((await footer(page).innerText()).toUpperCase().replace(/\s+/g, " "), "the footer's source").not.toMatch(/\bSAVED LIBRARY\b|SOURCE SAVED\b/);
  });
});
