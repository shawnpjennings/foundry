// Acting as a person (foundry-ass). Walk specs (e2e/specs/*-walk.spec.ts) find what they act on the way
// a person does: by role and accessible name, or by the words on the screen (getByRole, getByLabel, getByText), and
// act with the real mouse and keyboard (click, hover, page.keyboard). They never act through a data-testid, never call
// .focus(), never .fill() a field and never set an attribute to force a state. Test ids may still be read after an
// action, sparingly; most reads here go through roles too.
//
// The words are the studio's own (the walk script and the UI, foundry-h3f): the switcher is the header's "Bundle: …"
// button and its "Bundles" list, a colour's hex field is named "<Label> <key>" (e.g. "Canvas background"), a
// behavior is a button in the group named after the control ("Hover" → "invert"), and so on.
//
// One action cannot be real input: a file dragged from the desktop. Playwright has no OS drag, so `dropFileOn`
// delivers the drop a person's drag would (dragenter, dragover, drop with the file in a DataTransfer) onto a target
// found by its accessible name. It is the only synthetic event a walk sends.
import { expect, type Locator, type Page } from "@playwright/test";

export type Mode = "light" | "dark";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------- Landmarks ----------

/** The chrome's header band. The page has many <header> elements (the preview's pages have their own); this is the banner landmark. */
export const banner = (page: Page) => page.getByRole("banner");
/** The controls panel (left). */
export const controls = (page: Page) => page.getByRole("complementary", { name: "Controls" });
/** The preview (center): the main landmark. */
export const previewMain = (page: Page) => page.getByRole("main", { name: "Preview" });
/**
 * One preview pane, as the person sees it: the themed surface labelled light or dark inside the preview (the element
 * that carries the theme, data-foundry-theme, CONTRACT.md § Studio). Its colours and tokens are read here. (Since
 * foundry-clx each pane also sits in a landmark region, "Light preview" / "Dark preview": see `paneRegion`.)
 */
export const previewPane = (page: Page, mode: Mode) => previewMain(page).locator(`[data-foundry-theme][data-mode="${mode}"]`).first();
/** Alias of previewPane: the themed surface. */
export const themeScope = previewPane;
/** A pane's landmark region ("Light preview" / "Dark preview", foundry-clx). */
export const paneRegion = (page: Page, mode: Mode) => page.getByRole("region", { name: mode === "light" ? "Light preview" : "Dark preview" });
/** The footer band. */
export const footer = (page: Page) => page.getByRole("contentinfo");
/** A drawer or side panel by its name: "Get Code", "Import", "Contrast", "Rules". */
export const panel = (page: Page, name: "Get Code" | "Import" | "Contrast" | "Rules") => page.getByRole("complementary", { name, exact: true });
/** A modal prompt (native <dialog>) by its title. */
export const dialog = (page: Page, title: string | RegExp) => page.getByRole("dialog", { name: title });

/** A header button by its visible word ("Import", "Save", "Get code"). */
export const headerButton = (page: Page, name: string) => banner(page).getByRole("button", { name, exact: true });
/** The chrome light/dark toggle in the header ("Chrome: light. Switch to dark."). */
export const chromeToggle = (page: Page) => banner(page).getByRole("button", { name: /^Chrome: (light|dark)\b/ });
/** The orange UNSAVED flag in the header. */
export const unsavedFlag = (page: Page) => banner(page).getByText("Unsaved", { exact: true });
/** The footer's contrast summary ("10 pairs failing"), a button that opens the contrast panel. */
export const contrastSummary = (page: Page) => footer(page).getByRole("button", { name: /failing contrast|pairs? failing|failing/i });

/** The failing count the footer shows (the first integer of its text). */
export async function footerFailing(page: Page): Promise<number> {
  const t = (await contrastSummary(page).innerText()).match(/\d+/);
  if (!t) throw new Error("the footer's contrast summary shows no number");
  return +t[0];
}

/** The chrome root's background, i.e. the canvas a person sees around the panels (read only). */
export const chromeCanvas = (page: Page) => page.locator(".foundry-chrome").first();

// ---------- The bundle switcher ----------

export const switcher = (page: Page) => banner(page).getByRole("button", { name: /^Bundle: / });
export const bundleList = (page: Page) => banner(page).getByRole("listbox", { name: "Bundles" });

/** Open the switcher's list (click the switcher) unless it is open. */
export async function openSwitcher(page: Page) {
  if (!(await bundleList(page).isVisible())) await switcher(page).click();
  await expect(bundleList(page)).toBeVisible();
}

/** Close the switcher's list with Escape (or a second click) if it is open. */
export async function closeSwitcher(page: Page) {
  if (!(await bundleList(page).isVisible())) return;
  await page.keyboard.press("Escape");
  if (await bundleList(page).isVisible()) await switcher(page).click();
  await expect(bundleList(page)).toBeHidden();
}

/** The option in the open list whose name reads exactly `name` (its kind, Preset / File / Library, beside it). */
export const bundleOption = (page: Page, name: string) =>
  bundleList(page).getByRole("option", { name: new RegExp(`^${esc(name)}(?: (Preset|File|Library))?$`) });

/** Pick a bundle by the name the switcher's list shows. */
export async function pickBundle(page: Page, name: string) {
  await openSwitcher(page);
  await bundleOption(page, name).first().click();
}

/** The names in the switcher's list, in order (opens and closes it). */
export async function bundleNames(page: Page): Promise<string[]> {
  await openSwitcher(page);
  const texts = await bundleList(page).getByRole("option").allInnerTexts();
  await closeSwitcher(page);
  return texts.map((t) => t.split("\n").map((l) => l.trim()).filter(Boolean)[0] ?? "");
}

/** A bundle action from the switcher's menu, by its words ("Rename…", "Revert to saved", "Export bundle JSON", "Delete…"). */
export async function bundleAction(page: Page, words: string) {
  await openSwitcher(page);
  await banner(page).getByRole("button", { name: words, exact: true }).click();
}

// ---------- The controls panel ----------

/** A control section's header toggle ("Color 45 controls"). */
export const sectionToggle = (page: Page, section: string) =>
  controls(page).getByRole("button", { name: new RegExp(`^${esc(section)} \\d+ controls?$`) });

/** All control section toggles, in order. */
export const sectionToggles = (page: Page) => controls(page).getByRole("heading", { level: 3 }).getByRole("button", { name: / \d+ controls?$/ });

/** Expand a section by clicking its header, unless it is expanded. */
export async function openSection(page: Page, section: string) {
  const t = sectionToggle(page, section);
  await t.scrollIntoViewIfNeeded();
  if ((await t.getAttribute("aria-expanded")) === "false") await t.click();
  await expect(t).toHaveAttribute("aria-expanded", "true");
}

/** A control's text field by the name a person reads beside it: the label and the key ("Canvas background", "Radius radius"). */
export const field = (page: Page, name: string) => controls(page).getByRole("textbox", { name, exact: true });

/** A behavior or enum value: the button `value` in the group named `group` ("Hover" → "invert"). */
export const choice = (page: Page, group: string, value: string) =>
  controls(page).getByRole("group", { name: group, exact: true }).getByRole("button", { name: value, exact: true });

/** The editing-mode selector's button ("Light", "Dark", "Both"). */
export const editingMode = (page: Page, mode: "Light" | "Dark" | "Both") =>
  controls(page).getByRole("group", { name: "Editing mode" }).getByRole("button", { name: mode, exact: true });

/** The reset beside a control ("Reset Canvas to the bundle's value"). */
export const resetButton = (page: Page, label: string) => controls(page).getByRole("button", { name: `Reset ${label} to the bundle's value`, exact: true });

/** A contrast flag beside a control ("Warning fails contrast: …", "… fails contrast in dark: …"). */
export const contrastFlag = (page: Page, label: string) => controls(page).getByRole("button", { name: new RegExp(`^${esc(label)} fails contrast( in [^:]+)?:`) });

/** The Find field at the top of the controls. */
export const findField = (page: Page) => controls(page).getByRole("textbox", { name: "Find", exact: true });

/**
 * Type into a field like a person: click it, select what is there, type the text with key presses.
 * `enter` presses Enter after the last key (most fields apply as you type, foundry-4ot; Enter is harmless).
 */
export async function typeInto(target: Locator, text: string, opts: { enter?: boolean } = {}) {
  await target.click();
  await target.page().keyboard.press("ControlOrMeta+a");
  await target.page().keyboard.type(text);
  if (opts.enter) await target.page().keyboard.press("Enter");
}

// ---------- The preview ----------

/** A section of a pane, by its heading ("Actions", "Forms", "Pages", …). */
export const paneSection = (page: Page, mode: Mode, name: string) => previewPane(page, mode).getByRole("region", { name, exact: true });

/** The live primary button in a pane's Actions › Buttons group. */
export const primaryButton = (page: Page, mode: Mode) =>
  paneSection(page, mode, "Actions").getByRole("group", { name: "Buttons", exact: true }).getByRole("button", { name: "Primary", exact: true });

/**
 * One cell of a states row, e.g. statesCell(page, "light", "Primary", "hover"): the row is the group
 * "Primary: default, hover, …", the cell the figure named after the state; returns the component inside it.
 */
export function statesCell(page: Page, mode: Mode, row: string, state: string, role: "button" | "textbox" | "checkbox" = "button") {
  return previewPane(page, mode).getByRole("group", { name: new RegExp(`^${esc(row)}: `) }).first()
    .getByRole("figure", { name: state, exact: true }).getByRole(role).first();
}

/** The Forms › Fields › Email input of a pane. */
export const emailInput = (page: Page, mode: Mode) => paneSection(page, mode, "Forms").getByRole("textbox", { name: "Email", exact: true });

/** The dark pane's unset banner (a note "Dark · unset …"). */
export const unsetBanner = (page: Page) => previewPane(page, "dark").getByRole("note").filter({ hasText: /unset/i });

/** The Dashboard page's rail (the complementary "Workspace" inside the Pages section). */
export const pageRail = (page: Page, mode: Mode) =>
  paneSection(page, mode, "Pages").getByRole("group", { name: "Dashboard", exact: true }).getByRole("complementary").first();

/** The background behind the preview panes (the well): the nearest painted ancestor of the light pane. */
export async function wellBackground(page: Page): Promise<string> {
  return previewPane(page, "light").evaluate((el) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const alpha = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return ctx.getImageData(0, 0, 1, 1).data[3]; };
    for (let e = el.parentElement; e; e = e.parentElement) {
      const bg = getComputedStyle(e).backgroundColor;
      if (alpha(bg) > 0) return bg;
    }
    return "transparent";
  });
}

/** A computed custom property of a pane ("--background"), trimmed. */
export const paneVar = (page: Page, mode: Mode, name: string) =>
  themeScope(page, mode).evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);

/** Computed values of every element in a pane (its first `limit` elements), for "nothing changed" comparisons. */
export async function paneLook(page: Page, mode: Mode, props: string[], limit = 400): Promise<string> {
  return previewPane(page, mode).evaluate((root, [ps, n]) => {
    const els = [root, ...Array.from(root.querySelectorAll("*")).slice(0, n as number)];
    return els.map((e) => { const cs = getComputedStyle(e); return (ps as string[]).map((p) => cs.getPropertyValue(p)).join("|"); }).join("\n");
  }, [props, limit] as const);
}

// ---------- Keyboard ----------

/** What has focus now, as a person would describe it: tag, accessible label or text, and the pane it sits in. */
export async function focused(page: Page): Promise<{ tag: string; label: string; text: string; pane: string | null; id: string }> {
  return page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    if (!a) return { tag: "", label: "", text: "", pane: null, id: "" };
    const paneEl = a.closest("[data-foundry-theme][data-mode]");
    return {
      tag: a.tagName.toLowerCase(),
      label: a.getAttribute("aria-label") ?? "",
      text: (a.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 80),
      pane: paneEl ? paneEl.getAttribute("data-mode") : null,
      id: a.id,
    };
  });
}

/** Whether the element has keyboard focus (it, or something inside it). */
export const hasFocus = (loc: Locator) => loc.evaluate((e) => e === document.activeElement || e.contains(document.activeElement));

/** Press Tab and return what took focus. */
export async function tab(page: Page, shift = false) {
  await page.keyboard.press(shift ? "Shift+Tab" : "Tab");
  return focused(page);
}

// ---------- Files ----------

/**
 * Drop a file on a target found by its name (see the header comment: the one synthetic event a walk sends,
 * because Playwright cannot drag a file from the desktop).
 */
export async function dropFileOn(target: Locator, fileName: string, text: string, type = "text/markdown") {
  await expect(target).toBeVisible();
  await target.hover();
  const dt = await target.page().evaluateHandle(
    ([n, t, ty]) => { const d = new DataTransfer(); d.items.add(new File([t], n, { type: ty })); return d; },
    [fileName, text, type] as const,
  );
  for (const ev of ["dragenter", "dragover", "drop"]) await target.dispatchEvent(ev, { dataTransfer: dt });
}

/** Choose a file in the OS file chooser opened by clicking `opener` (a person picking the file in the dialog). */
export async function chooseFile(opener: Locator, fileName: string, text: string, mimeType = "text/markdown") {
  const page = opener.page();
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), opener.click()]);
  await chooser.setFiles({ name: fileName, mimeType, buffer: Buffer.from(text, "utf8") });
}

// ---------- Control rows ----------

/** Every reset affordance in the controls panel ("Reset <Label> to the bundle's value"): one per control. */
export const resetButtons = (page: Page) => controls(page).getByRole("button", { name: /^Reset .+ to the bundle's value$/ });

/** The class the studio gives a control row (read only: rows have no role of their own). */
export const ROW_CLASS = "fc-control";
const ROW_XPATH = `ancestor-or-self::*[contains(concat(" ", normalize-space(@class), " "), " ${ROW_CLASS} ")][1]`;

/** The control row around an element of it (a field, a flag, a badge, its reset). */
export const controlRow = (inside: Locator) => inside.locator(`xpath=${ROW_XPATH}`);

/** The row a reset button belongs to. */
export const rowOfReset = (reset: Locator) => controlRow(reset);

// ---------- Timing, measured in the page ----------

/**
 * Milliseconds from the last user input (input / keydown / pointerdown / change) to the first animation frame where
 * `target` is gone (detached, or no box). Infinity if it is still there after `timeoutMs`.
 */
export async function msUntilGone(target: Locator, action: () => Promise<void>, timeoutMs = 5_000): Promise<number> {
  await target.evaluate((el) => {
    const w = window as unknown as { __fdyG: { start: number; hit: number } };
    w.__fdyG = { start: 0, hit: 0 };
    const mark = () => { if (!w.__fdyG.hit) w.__fdyG.start = performance.now(); };
    for (const ev of ["input", "keydown", "pointerdown", "change"]) window.addEventListener(ev, mark, true);
    const tick = () => { if (!el.isConnected || el.getClientRects().length === 0) { w.__fdyG.hit = performance.now(); return; } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await action();
  const page = target.page();
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const t = await page.evaluate(() => (window as unknown as { __fdyG: { start: number; hit: number } }).__fdyG);
    if (t.hit) return t.hit - t.start;
    await page.waitForTimeout(25);
  }
  return Infinity;
}

/** Milliseconds from the last user input to the first frame where `target`'s text changed. Infinity on timeout. */
export async function msToTextChange(target: Locator, action: () => Promise<void>, timeoutMs = 5_000): Promise<number> {
  await target.evaluate((el) => {
    const w = window as unknown as { __fdyX: { start: number; hit: number } };
    const initial = el.textContent ?? "";
    w.__fdyX = { start: 0, hit: 0 };
    const mark = () => { if (!w.__fdyX.hit) w.__fdyX.start = performance.now(); };
    for (const ev of ["input", "keydown", "pointerdown", "change"]) window.addEventListener(ev, mark, true);
    const tick = () => { if ((el.textContent ?? "") !== initial) { w.__fdyX.hit = performance.now(); return; } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await action();
  const page = target.page();
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const t = await page.evaluate(() => (window as unknown as { __fdyX: { start: number; hit: number } }).__fdyX);
    if (t.hit) return t.hit - t.start;
    await page.waitForTimeout(25);
  }
  return Infinity;
}

// ---------- Fixture cells, driven on an element found by role ----------

/**
 * Put `el` into the cell's state with real input (hover = pointer over it, active = mouse held down on it, focus =
 * click into it, selected = click it then move away) and compare it to an INTERACTION_TABLES fixture cell. The same
 * driving as helpers/proof.ts `driveCell`, on an element a person found by its role and name instead of an id.
 * Transitions may settle for 1.5 s. Returns the mismatches ([] = match).
 */
export async function driveCellOn(el: Locator, cell: import("./tables.ts").Cell): Promise<string[]> {
  const { cellMismatches } = await import("./cells.ts");
  const page = el.page();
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
    case "selected":
      await el.click();
      await page.mouse.move(1, 1);
      break;
    default:
      break;
  }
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
    await el.click(); // put it back so a later cell starts from default
    await page.mouse.move(1, 1);
  }
  return bad;
}
