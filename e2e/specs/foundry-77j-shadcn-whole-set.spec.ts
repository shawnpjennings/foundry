// foundry-77j — shadcn core, the whole set in the kitchen sink, name by name (BROWSER PASS).
// Codifies the acceptance criteria of foundry-77j:
//   BROWSER PASS — spec for this bead: every added component visible in both previews for all three presets and follows
//   a token edit.
//   4. Played by hand: the kitchen sink walk reaches each new component by its visible name.
// decisions 15, 16 and 20: every name in packages/catalog/registries/shadcn/items-2026-10-02.txt
// (read from the file) but `form` (excluded by name, "empty upstream") is checked by name, after both panes read
// data-sink="complete". shadcn core lives in the kitchen sink, not the Registries gallery (decision 20: the sink keeps
// the core catalog and Pages). A person finds each component by the name the sink shows over it: the sub-heading (or
// the Type specimen's label) of the group that holds it, e.g. "Input OTP", "Alert dialog"; the 24 that K1/K2 placed
// sit in family groups ("Buttons", "Fields", "Choices", …) and `separator` in the Pricing table page. Inside that named
// group the component itself is read by its contract id (`foundry-cmp-<name>`, CONTRACT § Studio) or, for the three
// with none (field, label, separator), by shadcn's own `data-slot`: a read, never an action. Each is scrolled to the
// middle of the well and must be drawn there: a box on screen, visible, not covered.
// "Follows a token edit": the person types new Text, Border and Accent colours and a new Radius into the controls
// (editing Light); each component in the light pane then shows a typed value (a colour, fill, stroke or border colour
// equal to a typed colour, or a 13px corner) or, holding still on its own, computes a different look than before.
// Written 2026-10-04.
import { test, expect, type Page } from "@playwright/test";
import { approvedNames, EXCLUSIONS, snapshotNames } from "../helpers/snapshots";
import { waitForSink } from "../helpers/sink";
import { field, openSection, typeInto } from "../helpers/person";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const MODES = ["light", "dark"] as const;
const cmp = (id: string) => `[data-testid="foundry-cmp-${id}"]`;
const slot = (s: string) => `[data-slot="${s}"]`;

/** Where the sink shows each core name: the visible name over its group, and the component inside it. */
const WHERE: Record<string, [heading: string, selector: string]> = {
  accordion: ["Accordion", cmp("accordion")], alert: ["Alerts", cmp("alert")], "alert-dialog": ["Alert dialog", cmp("alert-dialog")],
  "aspect-ratio": ["Aspect ratio", cmp("aspect-ratio")], attachment: ["Attachment", cmp("attachment")], avatar: ["Avatar", cmp("avatar")],
  badge: ["Badges", cmp("badge")], breadcrumb: ["Breadcrumb", cmp("breadcrumb")], bubble: ["Bubble", cmp("bubble")],
  button: ["Buttons", cmp("button-primary")], "button-group": ["Button group", cmp("button-group")], calendar: ["Calendar", cmp("calendar")],
  card: ["Cards", cmp("card")], carousel: ["Carousel", cmp("carousel")], chart: ["Chart", cmp("chart")], checkbox: ["Choices", cmp("checkbox")],
  collapsible: ["Collapsible", cmp("collapsible")], combobox: ["Combobox", cmp("combobox")], command: ["Command", cmp("command")],
  "context-menu": ["Context menu", cmp("context-menu")], dialog: ["Dialog", cmp("dialog")], direction: ["Direction", cmp("direction")],
  drawer: ["Drawer", cmp("drawer")], "dropdown-menu": ["Dropdown menu", cmp("dropdown-menu")], empty: ["Empty", cmp("empty")],
  field: ["Fields", slot("field")], "hover-card": ["Hover card", cmp("hover-card")], input: ["Fields", cmp("input")],
  "input-group": ["Input group", cmp("input-group")], "input-otp": ["Input OTP", cmp("input-otp")], item: ["List items", cmp("list-item")],
  kbd: ["Kbd", cmp("kbd")], label: ["Choices", slot("label")], marker: ["Marker", cmp("marker")], menubar: ["Menubar", cmp("menubar")],
  message: ["Message", cmp("message")], "message-scroller": ["Message scroller", cmp("message-scroller")],
  "native-select": ["Native select", cmp("native-select")], "navigation-menu": ["Navigation menu", cmp("navigation-menu")],
  pagination: ["Pagination", cmp("pagination")], popover: ["Popover", cmp("popover")], progress: ["Progress", cmp("progress")],
  questionnaire: ["Questionnaire", cmp("questionnaire")], "radio-group": ["Choices", cmp("radio")], resizable: ["Resizable", cmp("resizable")],
  "scroll-area": ["Scroll area", cmp("scroll-area")], select: ["Fields", cmp("select")], separator: ["Pricing table", slot("separator")],
  sheet: ["Sheet", cmp("sheet")], sidebar: ["Sidebar", cmp("sidebar")], skeleton: ["Skeleton", cmp("skeleton")], slider: ["Range", cmp("slider")],
  sonner: ["Sonner", cmp("sonner")], spinner: ["Spinner", cmp("spinner")], switch: ["Choices", cmp("switch")], table: ["Table", cmp("table")],
  tabs: ["Tabs", cmp("tabs")], textarea: ["Fields", cmp("textarea")], toast: ["Toast", cmp("toast")], toggle: ["Filter chips", cmp("chip-filter")],
  "toggle-group": ["Toggle group", cmp("toggle-group")], tooltip: ["Tooltip", cmp("tooltip")],
};

const all = snapshotNames("shadcn");
const approved = approvedNames("shadcn");
const TYPED = ["rgb(122, 31, 92)", "rgb(31, 122, 92)", "rgb(92, 31, 122)", "13px"];

/** For each name: "" when drawn under its visible name in the pane, else why not. Each is brought to the middle of the well. */
async function readSink(page: Page, mode: "light" | "dark", where: [string, string, string][]) {
  return page.evaluate(async ([m, w]) => {
    const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`)!;
    const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    const heading = (g: Element) => (g.classList.contains("fks-spec") ? g.querySelector(".fks-spec__meta .fks-swatch__label") : g.querySelector(":scope > .fks-sub__title"))?.textContent?.trim() ?? "";
    const groups = Array.from(pane.querySelectorAll(".fks-sub, .fks-spec"));
    const out: Record<string, string> = {};
    for (const [name, head, sel] of w as [string, string, string][]) {
      const named = groups.filter((g) => heading(g) === head);
      if (!named.length) { out[name] = `no group named "${head}"`; continue; }
      const el = named.map((g) => g.querySelector(sel)).find(Boolean) as HTMLElement | undefined;
      if (!el) { out[name] = `nothing matching ${sel} under "${head}"`; continue; }
      const group = named.find((g) => g.contains(el))!;
      let why = "";
      for (let k = 0; k < 5; k++) {
        el.scrollIntoView({ block: "center", inline: "nearest" });
        await frame();
        await frame();
        const r = el.getBoundingClientRect();
        const h = (group.querySelector(".fks-sub__title, .fks-swatch__label") as HTMLElement).getBoundingClientRect();
        const vis = (el as HTMLElement & { checkVisibility?: (o: object) => boolean }).checkVisibility?.({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) ?? true;
        const cx = r.left + Math.min(r.width / 2, 20), cy = r.top + Math.min(r.height / 2, 10);
        const hit = document.elementFromPoint(cx, cy);
        why = r.width === 0 || r.height === 0 ? "no box"
          : r.bottom <= 0 || r.top >= window.innerHeight ? "off screen"
          : !vis ? "hidden"
          : h.width === 0 || h.height === 0 ? `its name "${head}" is not drawn`
          : !hit || !group.contains(hit) ? `covered by <${hit?.tagName.toLowerCase() ?? "nothing"}>`
          : "";
        if (!why) break;
      }
      out[name] = why;
    }
    return out;
  }, [mode, where] as const);
}

/** Each name's component look in the light pane (its subtree's colours, corners and shadows). */
async function looks(page: Page, where: [string, string, string][]) {
  return page.evaluate((w) => {
    const pane = document.querySelector('[data-foundry-theme][data-mode="light"][data-sink]')!;
    const heading = (g: Element) => (g.classList.contains("fks-spec") ? g.querySelector(".fks-spec__meta .fks-swatch__label") : g.querySelector(":scope > .fks-sub__title"))?.textContent?.trim() ?? "";
    const groups = Array.from(pane.querySelectorAll(".fks-sub, .fks-spec"));
    const props = ["color", "background-color", "border-top-color", "border-top-left-radius", "fill", "stroke", "box-shadow", "outline-color"];
    const out: Record<string, string> = {};
    for (const [name, head, sel] of w as [string, string, string][]) {
      const el = groups.filter((g) => heading(g) === head).map((g) => g.querySelector(sel)).find(Boolean);
      if (!el) continue;
      out[name] = [el, ...Array.from(el.querySelectorAll("*")).slice(0, 400)].map((e) => { const cs = getComputedStyle(e); return props.map((p) => cs.getPropertyValue(p)).join("|"); }).join("\n");
    }
    return out;
  }, where);
}

test.describe.configure({ mode: "parallel" });

for (const preset of PRESETS) {
  test(`BROWSER PASS: ${preset}: every shadcn core name but form is drawn under its name in both panes, and follows a token edit`, async ({ page }) => {
    test.setTimeout(6 * 60_000);
    expect(all.length, "names in shadcn/items-2026-10-02.txt").toBe(63);
    expect(Object.keys(EXCLUSIONS.shadcn ?? {}), "named exclusions (decision 16)").toEqual(["form"]);
    const unmapped = approved.filter((n) => !WHERE[n]);
    expect(unmapped, "snapshot names this spec does not know where to look for (a new name needs a row in WHERE)").toEqual([]);
    const where = approved.map((n) => [n, ...WHERE[n]!] as [string, string, string]);

    await page.goto(`/?bundle=${preset}`);
    await waitForSink(page);
    const bad: string[] = [];
    for (const mode of MODES) for (const [n, why] of Object.entries(await readSink(page, mode, where))) if (why) bad.push(`${preset} ${mode}: ${n} — ${why}`);
    expect(bad, `shadcn core names not drawn (offered 63, approved 62, form excluded by name)`).toEqual([]);

    const before = await looks(page, where);
    await page.waitForTimeout(500);
    const again = await looks(page, where);
    await openSection(page, "Color");
    await typeInto(field(page, "Text foreground"), "#7a1f5c");
    await typeInto(field(page, "Border border"), "#1f7a5c");
    await typeInto(field(page, "Accent primary"), "#5c1f7a");
    await openSection(page, "Shape");
    await typeInto(field(page, "Radius radius"), "13");
    const still: string[] = [];
    await expect.poll(async () => {
      const after = await looks(page, where);
      still.length = 0;
      for (const [n] of where) {
        const a = after[n] ?? "";
        const steady = before[n] === again[n];
        if (!TYPED.some((v) => a.includes(v)) && !(steady && a !== before[n])) still.push(`${n}${steady ? "" : " (moves on its own)"}`);
      }
      return still.length;
    }, { timeout: 15_000 }).toBe(0).catch(() => {});
    expect(still, `${preset}: components whose light look did not follow the Text, Border, Accent and Radius edit`).toEqual([]);
  });
}
