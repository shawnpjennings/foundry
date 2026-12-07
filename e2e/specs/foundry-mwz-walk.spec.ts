// K4 (foundry-mwz) — walk W-K4 (the walk script § W-K4, registries and the chat thread).
// Codifies the acceptance spec § K4 (BROWSER PASS: "walk W-K4 green").
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The Registries section is the pane's
// region "Registries"; each source is its group ("Origin UI items", …) and each item a figure in it; the chat thread
// is the Thread item (its messages, code block, the approval card's Deny / Allow once, the "Message" composer and
// "Send message"). Primary is typed into the Accent field ("Accent primary"); presets are picked in the switcher
// (e2e/helpers/person.ts). If switching with an edit pending raises the prompt, the person discards. "Switch preset"
// is read as: some other preset shows a different keyword colour (RawBlock is tried first, then VoiceBox).
// 2026-10-04, decision 20: the registries live in the Registries gallery beside the
// kitchen sink (the walk script W-K4 as rewritten 2026-10-04). The person opens it from the preview's Go to bar
// ("Registries") and waits until it is whole (both panes read data-sink="complete"); each source is its group there
// ("Origin UI items", …), each item a figure captioned with its name and registry label. Decision 15: "at least three
// items" (the walk's words) is checked as each group showing its source's approved set, name by name from the dated
// snapshots, every figure drawn on screen (e2e/helpers/registries.ts) — more than the walk's floor, never less. kanban
// joins after this batch (decision 19); foundry-mnp's spec checks it by name.
import { test, expect, type Page } from "@playwright/test";
import { rgbaIn, rgbaOf, sameColor, type RGBA } from "../helpers/studio";
import { dialog, field, openSection, pickBundle, previewPane, switcher, typeInto, type Mode } from "../helpers/person";
import { approvedNames, auiElements, galleryLabel } from "../helpers/snapshots";
import { compareByName, readSource, type Figure, type SourceId } from "../helpers/registries";
import { waitForSink } from "../helpers/sink";

test.use({ viewport: { width: 1440, height: 900 } });

const MODES: Mode[] = ["light", "dark"];
const GROUPS: [string, string, SourceId][] = [["Origin UI items", "Origin", "origin"], ["Kibo UI items", "Kibo", "kibo"], ["Tremor items", "Tremor", "tremor"], ["assistant-ui items", "assistant-ui", "assistant"]];

/** Each source's approved names as the gallery labels them (kanban aside: decision 19). */
function approved(src: SourceId): { key: string; matches: (f: Figure) => boolean }[] {
  const by = (s: "coss-ui" | "coss-particles" | "kibo" | "tremor") =>
    approvedNames(s).filter((n) => n !== "kanban").map((n) => ({ key: galleryLabel(s, n), matches: (f: Figure) => f.label === galleryLabel(s, n) }));
  if (src === "origin") return [...by("coss-ui"), ...by("coss-particles")];
  if (src === "kibo") return by("kibo");
  if (src === "tremor") return by("tremor");
  return auiElements().map((e) => ({ key: `${e.slug} ("${e.title}")`, matches: (f: Figure) => f.name === e.title && e.items.some((i) => f.label.split(" · ").map((x) => x.trim()).includes(i)) }));
}

/** The Registries gallery's groups in a pane ("Origin UI items", …). */
const registries = (page: Page, mode: Mode) => previewPane(page, mode);
const thread = (page: Page, mode: Mode) => registries(page, mode).getByRole("group", { name: "assistant-ui items", exact: true }).getByRole("figure", { name: /^Thread\b/ });
const sendButton = (page: Page, mode: Mode) => thread(page, mode).getByRole("button", { name: "Send message", exact: true });

/** The colour of the keyword `const` in the thread's code block (light pane). */
async function keyword(page: Page): Promise<RGBA> {
  const code = thread(page, "light").getByRole("code").filter({ hasText: /\bconst\b/ }).first();
  await expect(code).toBeAttached();
  await code.scrollIntoViewIfNeeded();
  await expect(code).toContainText("const");
  const c = await code.evaluate((root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = w.nextNode())) if (/\bconst\b/.test(n.textContent ?? "")) return getComputedStyle(n.parentElement ?? (root as Element)).color;
    return "";
  });
  return rgbaIn(code, c);
}

async function switchTo(page: Page, name: string) {
  await pickBundle(page, name);
  const prompt = dialog(page, /save your edits/i);
  const asked = await prompt.waitFor({ state: "visible", timeout: 1_000 }).then(() => true, () => false);
  if (asked) await prompt.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(switcher(page)).toContainText(name);
}

test("W-K4 — registries and the chat thread, played as a person", async ({ page }) => {
  test.setTimeout(10 * 60_000);
  await page.goto("/");

  await test.step('"In the Registries gallery (beside the kitchen sink): Origin, Kibo, Tremor, assistant-ui groups with at least three items each, both modes." (each group: its approved set, by name)', async () => {
    await page.getByRole("navigation", { name: "Preview sections" }).getByRole("button", { name: "Registries", exact: true }).click();
    await waitForSink(page, 5 * 60_000);
    const bad: string[] = [];
    for (const mode of MODES) {
      for (const [g, label, src] of GROUPS) {
        const group = registries(page, mode).getByRole("group", { name: g, exact: true });
        await expect(group, `${mode} ${label} group`).toBeAttached();
        await group.scrollIntoViewIfNeeded();
        await expect(group).toBeVisible();
        const want = approved(src);
        expect(want.length, `${label}: names read from the snapshot`).toBeGreaterThanOrEqual(3);
        bad.push(...compareByName(await readSource(page, mode, src), want, `${mode} ${label}`));
      }
    }
    expect(bad, "items of a group's approved set missing or not drawn").toEqual([]);
  });

  await test.step('"The chat thread shows a user message, an assistant message with a code block, a tool approval card and a composer."', async () => {
    for (const mode of MODES) {
      const t = thread(page, mode);
      await expect(t, `${mode} chat thread`).toBeAttached();
      await t.scrollIntoViewIfNeeded();
      await expect(t).toBeVisible();
      await expect(t.getByText(/^Does the send button follow my accent colour\?/), `${mode} user message`).toBeVisible();
      await expect(t.getByRole("code").filter({ hasText: /\bconst\b/ }).first(), `${mode} assistant code block`).toBeVisible();
      for (const b of ["Deny", "Allow once"]) await expect(t.getByRole("button", { name: b, exact: true }), `${mode} tool approval card: ${b}`).toBeVisible();
      await expect(t.getByRole("textbox", { name: "Message" }), `${mode} composer`).toBeVisible();
      await expect(sendButton(page, mode), `${mode} composer send`).toBeVisible();
    }
  });

  await test.step('"Change Primary: the composer\'s send button follows."', async () => {
    const before = await Promise.all(MODES.map((m) => rgbaOf(sendButton(page, m), "background-color")));
    const next = "#12ab34";
    await openSection(page, "Color");
    await typeInto(field(page, "Accent primary"), next);
    // The panes whose --primary took the edit (the editing mode decides which) must show it on send.
    await expect.poll(async () => {
      let moved = 0;
      for (let i = 0; i < MODES.length; i++) {
        const primary = await rgbaIn(previewPane(page, MODES[i]), "var(--primary)");
        if (!sameColor(primary, [0x12, 0xab, 0x34, 255])) continue;
        const bg = await rgbaOf(sendButton(page, MODES[i]), "background-color");
        if (sameColor(bg, before[i]) || !sameColor(bg, primary)) return `${MODES[i]} send background rgba(${bg.join(",")}) did not follow Primary`;
        moved++;
      }
      return moved > 0 ? "ok" : "no pane took the new Primary";
    }, { message: "the send button follows Primary", timeout: 30_000 }).toBe("ok"); // foundry-apt (batch 11): 5 s default ran out at load ~4; the edit applies as typed, the poll waits for both panes
  });

  await test.step('"Switch preset: the code block\'s keyword color changes."', async () => {
    const start = await keyword(page);
    await switchTo(page, "RawBlock");
    let now = await keyword(page);
    if (sameColor(now, start)) {
      await switchTo(page, "VoiceBox");
      now = await keyword(page);
    }
    expect(sameColor(now, start), `keyword colour after switching preset rgba(${now.join(",")}) vs rgba(${start.join(",")})`).toBe(false);
  });
});
