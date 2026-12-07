// W-U4 — Get Code (walk for U4, foundry-19l)
// Codifies the acceptance spec § U4 — Get Code drawer and bundle download (BROWSER PASS: walk
// W-U4), walk text from the walk script § W-U4, one step per clause.
// Locked test: a wrong test is a question for the owner, not an edit.
// Rewritten 2026-10-02 (foundry-ass): played as a person. The drawer opens from the header's
// "Get code", each format is a tab of the "Export format" tab list, the drawer's Copy and "Download bundle" buttons
// are pressed, and the edit is typed into the Canvas field (e2e/helpers/person.ts). A tab's text is the code block
// in its panel.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { clipboardText, repoRoot } from "../helpers/studio";
import { field, headerButton, msToTextChange, panel, typeInto, unsavedFlag } from "../helpers/person";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const TABS = ["DESIGN.md", "theme.css", "Tailwind", "tokens.json", "HANDOFF.md", "Install", "Registry"] as const;
/** W-DoD step 10 (= e2e/helpers/CONTRACT.md § "The export set"), plus a design/registry/ folder. */
const EXPORT_FILES = [
  "design/DESIGN.md", "design/fonts.css", "design/theme.css", "design/tailwind.css",
  "design/tokens.json", "design/HANDOFF.md", "design/LICENSES.md", "design/bundle.foundry.json",
];
const norm = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();

const drawer = (page: Page) => panel(page, "Get Code");
const tab = (page: Page, name: string) => drawer(page).getByRole("tablist", { name: "Export format" }).getByRole("tab", { name, exact: true });
/** The selected tab's text: the code block in its panel. */
const content = (page: Page) => drawer(page).getByRole("tabpanel").getByRole("code").first();

async function showTab(page: Page, name: string): Promise<string> {
  await tab(page, name).click();
  await expect(tab(page, name)).toHaveAttribute("aria-selected", "true");
  await expect(content(page)).toBeVisible();
  await expect.poll(async () => (await content(page).innerText()).trim().length, { message: `${name} tab shows content` }).toBeGreaterThan(0);
  return content(page).innerText();
}

function zipEntries(buf: Buffer): string[] {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("download is not a zip: no end-of-central-directory record");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const names: string[] = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error(`zip: bad central-directory header at ${p}`);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    names.push(buf.toString("utf8", p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

/** The catalog's component names, from @foundry/catalog in a bun subprocess. */
function catalogNames(): string[] {
  const src = join(repoRoot, "packages/catalog/src/index.ts");
  const script = `const m = await import(${JSON.stringify(src)}); if (!Array.isArray(m.catalog)) { console.error('not built: @foundry/catalog export "catalog"'); process.exit(1) } process.stdout.write(JSON.stringify(m.catalog.map((c) => c.name)));`;
  try {
    return JSON.parse(execFileSync("bun", ["-e", script], { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  } catch (e: any) {
    throw new Error(`catalog subprocess failed: ${String(e.stderr ?? e.message).trim()}`);
  }
}

test("W-U4 Get Code", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await test.step('"With any edited bundle:"', async () => {
    await typeInto(field(page, "Canvas background"), "#123456");
    await expect(unsavedFlag(page)).toBeVisible();
    await headerButton(page, "Get code").click();
    await expect(drawer(page)).toBeVisible();
  });

  await test.step('"each tab shows content"', async () => {
    await expect(drawer(page).getByRole("tablist", { name: "Export format" }).getByRole("tab")).toHaveText([...TABS]);
    for (const t of TABS) await showTab(page, t);
  });

  await test.step('"Copy on each puts that tab\'s text on the clipboard"', async () => {
    for (const t of TABS) {
      const shown = await showTab(page, t);
      await page.evaluate(() => navigator.clipboard.writeText("__foundry_clipboard_sentinel__"));
      await drawer(page).getByRole("button", { name: /^Copy\b/ }).click();
      await expect.poll(async () => norm(await clipboardText(page)), { message: `clipboard after Copy on ${t}` }).toBe(norm(shown));
    }
  });

  await test.step('"editing a token with the drawer open updates the CSS tab within half a second"', async () => {
    await showTab(page, "theme.css");
    const ms = await msToTextChange(content(page), () => typeInto(field(page, "Canvas background"), "#654321"));
    expect(ms, `CSS tab latency ${ms} ms`).toBeLessThanOrEqual(500);
  });

  await test.step('"Download produces the zip described in W-DoD step 10"', async () => {
    const [dl] = await Promise.all([page.waitForEvent("download"), drawer(page).getByRole("button", { name: "Download bundle" }).click()]);
    const entries = zipEntries(readFileSync(await dl.path())).filter((n) => !n.endsWith("/"));
    const rest = entries.filter((n) => !n.startsWith("design/registry/")).sort();
    expect(rest).toEqual([...EXPORT_FILES].sort());
    expect(entries.some((n) => n.startsWith("design/registry/")), "a design/registry/ folder").toBe(true);
  });

  await test.step('"the Registry tab shows one item per catalog component and an install line."', async () => {
    await tab(page, "Registry").click();
    const text = await drawer(page).getByRole("tabpanel").innerText();
    const names = catalogNames();
    expect(names.length).toBeGreaterThan(0);
    const missing = names.filter((n) => !text.includes(n));
    expect(missing, "catalog components missing from the Registry tab").toEqual([]);
    expect(text).toMatch(/shadcn(@[\w.-]+)?\s+add\b/);
  });
});
