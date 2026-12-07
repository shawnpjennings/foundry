// Drive the scratch project's proof page like a person and compare to the fixture cells.
// T0, foundry-c7u, the locked tag. Used by cli/test/foundry-3ni-export-proof.test.ts (bun) and
// e2e/specs/foundry-3ni-walk.spec.ts (Playwright). See ./CONTRACT.md § E10.
// foundry-svb: driveCell lets computed values settle before it compares (`settle`).
import type { Locator, Page } from "@playwright/test";
import { cellMismatches } from "./cells.ts";
import type { Cell } from "./tables.ts";

/** Element ids the proof page must carry (CONTRACT.md). */
export const PROOF_IDS = [
  "proof-h1", "proof-body",
  "proof-button-primary", "proof-button-secondary", "proof-button-ghost", "proof-button-destructive", "proof-button-disabled",
  "proof-input", "proof-input-disabled", "proof-checkbox", "proof-radio", "proof-chip-filter", "proof-list-item",
  "proof-card", "proof-card-elevated", "proof-dialog-trigger", "proof-icon",
] as const;

const FAMILY_ID: Record<string, string> = {
  "button-primary": "proof-button-primary",
  "button-secondary": "proof-button-secondary",
  "button-ghost": "proof-button-ghost",
  "button-destructive": "proof-button-destructive",
  input: "proof-input",
  "list-item": "proof-list-item",
  "chip-filter": "proof-chip-filter",
  checkbox: "proof-checkbox",
  card: "proof-card",
  "card-elevated": "proof-card-elevated",
};

export function proofIdFor(cell: Cell): string {
  if (cell.state === "disabled") return cell.family === "input" ? "proof-input-disabled" : "proof-button-disabled";
  const id = FAMILY_ID[cell.family];
  if (!id) throw new Error(`no proof element for family ${cell.family}`);
  return id;
}

/**
 * Wait until the element's computed values have settled (foundry-svb AC 1): every animation and
 * transition on it and inside it has finished (or 3 s passed), then two reads of the cell's properties 100 ms apart
 * agree (at most 5 s). Under load a hover read landed inside RawBlock's 0.15 s transition (rgb 19,19,19 for black).
 */
export async function settle(el: Locator, props: string[]): Promise<void> {
  await el.evaluate(async (node) => {
    const anims = (node as Element).getAnimations?.({ subtree: true }) ?? [];
    await Promise.race([Promise.all(anims.map((a) => a.finished.catch(() => undefined))), new Promise((r) => setTimeout(r, 3_000))]);
  });
  const read = () => el.evaluate((node, ps) => { const cs = getComputedStyle(node as Element); return (ps as string[]).map((p) => cs.getPropertyValue(p)).join("|"); }, props);
  let prev = await read();
  const t0 = Date.now();
  while (Date.now() - t0 < 5_000) {
    await el.page().waitForTimeout(100);
    const now = await read();
    if (now === prev) return;
    prev = now;
  }
}

/**
 * Put one element into the cell's state with real input (hover = pointer over it, active = mouse
 * held down on it, focus = click into it, selected = click it then move away), let its computed values
 * settle (`settle`, foundry-svb), then compare. A mismatch is read again for up to 1.5 s more.
 * Returns the mismatches ([] = match).
 */
export async function driveCell(page: Page, cell: Cell): Promise<string[]> {
  const el = page.locator(`#${proofIdFor(cell)}`);
  await el.scrollIntoViewIfNeeded();
  await page.mouse.move(1, 1);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
  let held = false;
  switch (cell.state) {
    case "hover":
      await el.hover();
      break;
    case "active":
      await el.hover();
      await page.mouse.down();
      held = true;
      break;
    case "focus":
      await el.click();
      await page.mouse.move(1, 1);
      break;
    case "selected":
      await el.click();
      await page.mouse.move(1, 1);
      break;
    default:
      break;
  }
  await settle(el, [...new Set(cell.expect.map((e) => e.prop))]);
  let bad: string[] = [];
  const t0 = Date.now();
  do {
    bad = await cellMismatches(el, cell, `${cell.family}:${cell.state}`);
    if (!bad.length) break;
    await page.waitForTimeout(100);
  } while (Date.now() - t0 < 1_500);
  if (held) await page.mouse.up();
  await page.mouse.move(1, 1);
  if (cell.state === "selected") {
    // put it back so a later cell starts from default
    await el.click();
    await page.mouse.move(1, 1);
  }
  return bad;
}

/**
 * Attributes on the page whose name is forbidden (#1): returns "tag#id attr" strings.
 * `names` comes from scratch.ts forbiddenAttributes(); any `data-foundry*` name is also forbidden.
 */
export async function forbiddenAttributesOnPage(page: Page, names: string[]): Promise<string[]> {
  return page.evaluate((ns) => {
    const hits: string[] = [];
    for (const el of Array.from(document.querySelectorAll("*"))) {
      for (const a of Array.from(el.attributes)) {
        if (ns.includes(a.name) || a.name.startsWith("data-foundry")) hits.push(`${el.tagName.toLowerCase()}#${el.id} ${a.name}`);
      }
    }
    return hits;
  }, names);
}

/** First family of an element's computed font-family, unquoted. */
export async function firstFontFamily(page: Page, id: string): Promise<string> {
  const ff = await page.locator(`#${id}`).evaluate((e) => getComputedStyle(e).fontFamily);
  return ff.split(",")[0].trim().replace(/^["']|["']$/g, "");
}

/** First family of a bundle font token value ("'Archivo Black', Impact, …" → "Archivo Black"). */
export const tokenFamily = (v: string) => String(v).split(",")[0].trim().replace(/^["']|["']$/g, "");
