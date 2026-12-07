// HANDOFF.md (E4 AC 4, 5; PRD R6, R15, R18): the instructions an agent follows to use the export — the files,
// the stylesheet import order, the dark toggle, the install list (one `npx shadcn add` line per catalog
// component, from design/registry/, never a stock item), Iconify and its offline path, every component with
// its states (from INTERACTION_TABLES for this bundle's variants), the rules the code cannot enforce, and the
// browser check plus `foundry check --url` with its scope. Scripted by E10 AC 5: every line that starts with
// `npx shadcn` or `npm install` is a command it runs in a fresh project, so only real install commands may
// start a line that way.
import { CATALOG, type CatalogEntry } from "../catalog-list.ts";
import { darkExported, type DesignMdOptions } from "../designmd/export.ts";
import { ICON_WORDS, SIDEBAR_ACCENT_WORDS, SIDEBAR_MENU_WORDS, variantLines } from "../describe.ts";
import { FAMILIES, STATES, cssValue, resolveValue, styleFor, type Family, type State, type Value } from "../interaction.ts";
import { ICONIFY } from "../registry/types.ts";
import type { Bundle } from "../schema.ts";
import { DTCG_EXTENSION_KEY } from "./tokens-json.ts";

/** The shadcn CLI version the catalog was installed with and the scratch proof pins (docs/registries.md). */
export const SHADCN_CLI = "shadcn@4.21.0";
/** The studio's dev address (apps/studio, port 5190). */
export const STUDIO_URL = "http://localhost:5190";

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** The URL-safe name of a bundle: the studio serves its registry at /r/<slug>/ (E7 AC 3). */
export const bundleSlug = (name: string) =>
  str(name).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "bundle";

/**
 * Tailwind's `dark:` variant after the registry is installed (measured in the E10 scratch project): the shadcn CLI
 * adds `@custom-variant dark (&:is(.dark *))` to src/index.css when index.css has none of its own (tailwind.css's is
 * inside an @import it does not read), after the imports, and the last definition wins. The sentence never contains
 * the literal install command: E4 and E10 read every line holding one as an install line.
 */
const DARK_VARIANT_NOTE =
  "Tailwind's `dark:` utilities: tailwind.css defines the `dark` variant for both toggles, but installing the registry items with the shadcn CLI adds its own `@custom-variant dark (&:is(.dark *));` to `src/index.css`, after the imports, and the last definition wins, so from then on `dark:` utilities follow only the class. Use the class `dark`, or replace that line with tailwind.css's `@custom-variant dark (&:where(.dark, .dark *, [data-mode=\"dark\"], [data-mode=\"dark\"] *));` to keep `data-mode=\"dark\"` working for them too.";

/**
 * Recharts and React 19 (foundry-zkn): recharts 2.15 finds its series with react-is, and react-is 18 (what recharts asks
 * for) does not know React 19's fragment, so a series inside a fragment is never drawn. The project pins react-is 19
 * for every package. Never starts with an install command (E4 and E10 run every such line).
 */
export const REACT_IS_OVERRIDE = { "react-is": "^19.0.0" } as const;
export const REACT_IS_NOTE =
  'Charts (React 19): recharts finds its series with `react-is`, and the `react-is` 18 it asks for does not know React 19\'s fragment, so a series inside a fragment (`<>…</>`) is never drawn. Add this override to the project\'s `package.json`: `"overrides": { "react-is": "^19.0.0" }` for npm and Bun (`"resolutions"` with the same value for Yarn, `"pnpm": { "overrides": … }` for pnpm), and run the package manager\'s install once more after the lines below.';

/** The studio URL that serves a bundle's registry items (E7 AC 3): `<STUDIO_URL>/r/<slug>/`. */
export const registryUrl = (b: Bundle) => `${STUDIO_URL}/r/${bundleSlug(str(b.name))}/`;

/**
 * The install commands (E4 AC 5): one `npx shadcn add` line per catalog component, from design/registry/
 * (never a stock shadcn item), then Iconify's React component. HANDOFF.md § 3 and the studio's Install tab
 * (U4) print the same lines.
 */
export function installCommands(): string[] {
  return [...CATALOG.map((c) => `npx ${SHADCN_CLI} add ./design/registry/${c.name}.json`), `npm install ${ICONIFY}`];
}

/**
 * The install list as one pasteable shell script (the studio's Install tab, U4): the commands above, with the
 * Iconify prefix, the stylesheet order and the studio's /r/<bundle>/ alternative as comments.
 */
export function installList(b: Bundle): string {
  const name = str(b.name);
  const lib = str(b.icons?.library);
  const prefix = lib === "none" || !lib ? "lucide" : lib;
  const url = registryUrl(b);
  const icons =
    lib === "none"
      ? `# Icons: the setting is none (decorative icons left out); functional icons use Iconify's "${prefix}" set: <Icon icon="${prefix}:check" />.`
      : `# Icons: Iconify, prefix "${prefix}" (${ICON_WORDS[lib] ?? lib}): \`import { Icon } from "@iconify/react"\`, then <Icon icon="${prefix}:search" />.`;
  return [
    `# Install "${name}" into a project: the shadcn CLI and Iconify.`,
    "# Put the design/ folder (Download bundle) at the project root, then run these lines from the project root.",
    "# Each component comes from design/registry/, compiled for this theme; never install the stock shadcn item.",
    `# Charts (React 19): add to package.json  "overrides": ${JSON.stringify(REACT_IS_OVERRIDE).replace(/:/g, ": ")}  (Yarn: "resolutions") and install once more, so recharts draws a series inside a fragment (HANDOFF.md § 3).`,
    "",
    ...installCommands(),
    "",
    icons,
    "# Stylesheets, in this order: design/fonts.css, then tailwindcss, design/theme.css, design/tailwind.css (HANDOFF.md § 1).",
    `# Alternative while Foundry's studio runs: the same items at ${url}<component>.json, for example`,
    `#   npx ${SHADCN_CLI} add ${url}button.json`,
    "",
  ].join("\n");
}

const BUTTONS: readonly Family[] = ["button-primary", "button-secondary", "button-ghost", "button-destructive"];
/** Catalog `family` → the INTERACTION_TABLES families whose rows style it (K1's data-family bindings, J9). */
const FAMILY_ROWS: Readonly<Record<string, readonly Family[]>> = {
  button: BUTTONS, "button-ghost": ["button-ghost"], card: ["card", "card-elevated"], input: ["input"], textarea: ["input"],
  select: ["input"], checkbox: ["checkbox"], switch: ["checkbox"], radio: ["radio"], chip: ["chip-filter"],
  badge: ["chip-status"], "chip-status": ["chip-status"], list: ["list-item"],
};
/** Components whose rows differ from their catalog family's. */
const NAME_ROWS: Readonly<Record<string, readonly Family[]>> = { label: ["label"], field: ["label", "input"] };

export function rowsFor(c: CatalogEntry): readonly Family[] {
  return NAME_ROWS[c.name] ?? FAMILY_ROWS[c.family] ?? [];
}

const PSEUDO: Record<string, string> = { "mark-color": "check mark / dot colour" };

/**
 * A family's name as a person (or an agent reading HANDOFF.md) calls it, and the catalog components that borrow
 * its rows (J9): `button-secondary` is "Button, secondary", also styling the outline button.
 */
export const FAMILY_TITLES: Readonly<Record<Family, { title: string; also?: string }>> = {
  "button-primary": { title: "Button, primary" },
  "button-secondary": { title: "Button, secondary", also: "outline" },
  "button-ghost": { title: "Button, ghost", also: "link" },
  "button-destructive": { title: "Button, destructive" },
  card: { title: "Card" },
  "card-elevated": { title: "Card, elevated" },
  input: { title: "Input", also: "textarea, select trigger" },
  "list-item": { title: "List item" },
  "chip-filter": { title: "Chip, filter", also: "toggle" },
  "chip-status": { title: "Chip, status", also: "badge" },
  checkbox: { title: "Checkbox", also: "switch" },
  radio: { title: "Radio", also: "slider thumb" },
  "nav-item": { title: "Nav item" },
  label: { title: "Label" },
};

function declText(b: Bundle, prop: string, v: Value): string {
  const css = cssValue(v);
  const resolved = resolveValue(b, "light", v);
  return `${PSEUDO[prop] ?? prop} \`${css}\`${resolved !== css ? ` (${resolved})` : ""}`;
}

/** One family's states under the bundle's variants: the default look, then what each state changes. */
export function familyStates(b: Bundle, family: Family): { state: State; text: string }[] {
  const def = styleFor(b.variants, family, "default").style;
  const out: { state: State; text: string }[] = [];
  const all = Object.entries(def).map(([p, v]) => declText(b, p, v));
  out.push({ state: "default", text: all.length ? all.join("; ") : "stock look from the roles" });
  for (const s of STATES) {
    if (s === "default") continue;
    const r = styleFor(b.variants, family, s);
    const cells = r.trace.filter((t) => t.state === s);
    if (!cells.length) continue;
    const delta = Object.entries(r.style).filter(([p, v]) => def[p] === undefined || cssValue(def[p]!) !== cssValue(v));
    const notes = cells.filter((c) => c.source === "none-given").map((c) => c.note ?? "the source gives none");
    const note = notes[0] ?? "same as default";
    const text = delta.length ? delta.map(([p, v]) => declText(b, p, v)).join("; ") : /^no change/i.test(note) ? note : `no change (${note})`;
    out.push({ state: s, text });
  }
  return out;
}

export function handoffMd(b: Bundle, opts: DesignMdOptions = {}): string {
  const name = str(b.name);
  const slug = bundleSlug(name);
  const lib = str(b.icons?.library);
  const dark = darkExported(b, opts);
  const iconPrefix = lib === "none" ? "lucide" : lib;
  const L: string[] = [];
  const p = (...lines: string[]) => L.push(...lines);

  p(`# HANDOFF — ${name}`, "");
  p(
    `A theme exported by Foundry. Install its components from the registry in this folder, import its stylesheets, then open the page in a browser and check every component in the states listed below.`,
    "",
  );

  p("## Files", "");
  p(
    "- `design/DESIGN.md` — the design system in Google's DESIGN.md format: tokens in the front matter, how to use them in the prose. Its `foundry` block (Foundry's extension, explained in its Agent Prompt Guide) carries the dark values, behaviors, sidebar, header and component settings.",
    "- `design/fonts.css` — the web fonts: one Google Fonts `@import` per family.",
    `- \`design/theme.css\` — every colour role and token as a CSS variable on \`:root\`${dark ? ", the dark roles under `.dark` and `[data-mode=\"dark\"]`" : ""}, and base styles for body, headings and code. It imports fonts.css.`,
    "- `design/tailwind.css` — the Tailwind v4 `@theme` mapping: `bg-primary`, `text-muted-foreground`, `border-border`, `rounded-lg`, `font-heading` and the spacing scale all read the theme. Headings: `text-h1`, `text-h2`, `text-h3` and `text-h4` are the type scale's sizes (base size × ratio⁴, ³, ², ¹, DESIGN.md's h1–h4), with their line heights; use them instead of `text-4xl` and the like, and the heading font comes with any `h1`–`h6` (or add `font-heading`). It also defines the `data-*` variants shadcn's components are written against (`data-horizontal:`, `data-vertical:`, `data-open:`, `data-checked:` …, as in shadcn's own tailwind.css), so the separator, slider and tabs have their size in a project that does not import that file.",
    `- \`design/tokens.json\` — the same tokens in the DTCG 2025.10 format; Foundry's non-token settings under \`$extensions\` → \`${DTCG_EXTENSION_KEY}\`.`,
    "- `design/registry/` — shadcn registry items: every catalog component, its CSS compiled for this theme's behaviors (no `data-*` attribute is needed anywhere), its dependencies and its license.",
    "- `design/LICENSES.md` — each component's source and license.",
    "- `design/bundle.foundry.json` — the theme itself: reopen it in Foundry or pass it to `foundry check`.",
    "",
  );

  p("## 1. Stylesheets", "");
  p(
    "Import the stylesheets in this order: fonts.css, then theme.css, then tailwind.css. In a Tailwind v4 app's `src/index.css`, fonts.css goes first, before Tailwind itself:",
    "",
    "```css",
    '@import "../design/fonts.css";',
    '@import "tailwindcss";',
    '@import "../design/theme.css";',
    '@import "../design/tailwind.css";',
    "```",
    "",
    "Why fonts.css comes before Tailwind: it loads Google Fonts through remote `@import` rules, and a browser honours those only at the very top of the final stylesheet. Imported after `tailwindcss`, they land behind Tailwind's rules and are dropped (Vite warns \"@import rules must precede all rules\"), so the fonts never load. theme.css imports fonts.css too, so theme.css also works on its own; in the setup above that inner copy is the late one and its warning is harmless. If you cannot put fonts.css first, add the URLs in fonts.css as `<link rel=\"stylesheet\">` tags in `index.html` instead.",
    "",
  );

  p("## 2. Dark mode", "");
  if (dark && !b.modes.dark.unset)
    p(`Dark mode is designed. Turn it on with the class \`dark\` on \`<html>\` (or any ancestor): theme.css swaps every colour role under \`.dark\` and \`[data-mode="dark"]\`, so \`data-mode="dark"\` switches the colours too. ${DARK_VARIANT_NOTE}`, "");
  else if (dark)
    p(`Dark mode is \`unset\` (not designed); this export includes its undesigned copy because it was asked for (\`--include-unset\`). It is toggled with the class \`dark\` (\`.dark\`) or \`data-mode="dark"\` on \`<html>\`. ${DARK_VARIANT_NOTE}`, "");
  else
    p("Dark mode is `unset` (not designed) and is not in this export: the theme is light only, and theme.css has no dark block. Exporting with `--include-unset` adds the undesigned copy, toggled with the class `dark` (`.dark`) or `data-mode=\"dark\"` on `<html>`.", "");

  p("## 3. Install the components", "");
  p(
    "Install every component from `design/registry/` with the shadcn CLI, one line per component. Never install the stock shadcn item of the same name: the registry items carry this theme's compiled behaviors. Then install Iconify's React component.",
    "",
    REACT_IS_NOTE,
    "",
    "```bash",
    ...installCommands(),
    "```",
    "",
    `Alternative: while Foundry's studio runs, it serves the same items at \`${STUDIO_URL}/r/${slug}/<component>.json\` (for example \`${STUDIO_URL}/r/${slug}/button.json\`); give that URL to \`shadcn add\` instead of the file path.`,
    "",
  );

  p("## 4. Icons", "");
  if (lib === "none")
    p(
      `The icon setting is \`none\`: ${ICON_WORDS.none}. Draw those functional icons with \`@iconify/react\` from the \`${iconPrefix}\` set, the catalog's default: \`import { Icon } from "@iconify/react"\`, then \`<Icon icon="${iconPrefix}:check" />\`.`,
      "",
    );
  else
    p(
      `Icons come from Iconify through \`@iconify/react\`, prefix \`${lib}\` (${ICON_WORDS[lib] ?? lib}): \`import { Icon } from "@iconify/react"\`, then \`<Icon icon="${lib}:search" />\`. Decorative icons sit beside text; functional icons carry meaning on their own.`,
      "",
    );
  p(
    `Offline path: \`@iconify/react\` fetches icon data from \`api.iconify.design\` at runtime. Without that network, install the data locally, either the one set as \`@iconify-json/${iconPrefix}\` or every set as \`@iconify/json\` (large), and register it with \`addCollection\` from \`@iconify/react\`; or run a self-hosted \`@iconify/api\` and point \`addAPIProvider\` at it.`,
    "",
  );

  p("## 5. Components and their states", "");
  p("Behaviors in this theme:", "", ...variantLines(b).map((l) => `- ${l}`), "");
  p(
    `Sidebar: width \`${str(b.sidebar?.width)}\`; ${SIDEBAR_MENU_WORDS[str(b.sidebar?.menu)] ?? `menu \`${str(b.sidebar?.menu)}\``}; ${SIDEBAR_ACCENT_WORDS[str(b.sidebar?.menuAccent)] ?? `accent \`${str(b.sidebar?.menuAccent)}\``}. Page header: height \`${str(b.header?.height)}\`, ${b.header?.sticky ? "sticky" : "not sticky"}.`,
    "",
  );
  p("Every catalog component, with the state tables that style it:", "", "| Component | Source | States |", "|---|---|---|");
  const used = new Set<Family>();
  for (const c of CATALOG) {
    const rows = rowsFor(c);
    rows.forEach((f) => used.add(f));
    const states =
      c.name === "slider"
        ? "default; focus as `radio` (the thumb)"
        : rows.length
          ? rows.map((f) => `\`${f}\``).join(", ")
          : "default look from the roles (no Foundry state table)";
    p(`| \`${c.name}\` | ${c.source} | ${states} |`);
  }
  p("");
  p(
    "State by state, light mode (dark reads the same variables). Hover is a pointer over the element, active is the pointer held down, focus is keyboard focus (Tab), disabled is the `disabled` attribute, selected is checked, pressed or current.",
    "",
  );
  for (const f of FAMILIES) {
    if (!used.has(f) && f !== "radio") continue;
    const t = FAMILY_TITLES[f];
    p(`### ${t.title} — \`${f}\`${t.also ? ` (also ${t.also})` : ""}`, "");
    for (const { state, text } of familyStates(b, f)) p(`- **${state}** — ${text}`);
    p("");
  }

  p("## 6. Rules the code cannot enforce", "");
  if (b.rules?.length) p(...b.rules.map((r, i) => `${i + 1}. ${str(r).replace(/\s*\n\s*/g, " ").trim()}`), "");
  else p("None are recorded for this theme.", "");

  p("## 7. Verify in a browser", "");
  p(
    "Run the app, open it in a browser, and check each component above in each listed state: hover it, press it, Tab to it, disable it, select it, and compare what you see with the values listed. Check the fonts too (headings, body and code). Then run Foundry's audit. It proves token discipline and the driven state colours; it does not prove layout or feel, which is what the browser walk is for.",
    "",
    "The audit is the `foundry` command, which comes with a Foundry checkout (it needs Bun). If `foundry --help` does not run, put it on your PATH once from the checkout, or call it by path the same way:",
    "",
    "```bash",
    "cd <foundry checkout>/cli && bun link    # once: puts `foundry` in Bun's global bin (~/.bun/bin)",
    "bun <foundry checkout>/cli/src/index.ts --help    # or, without linking: the same command by path",
    "```",
    "",
    "Then, from this project's root:",
    "",
    "```bash",
    `foundry check --url http://localhost:5173 --bundle design/bundle.foundry.json --scope body --states`,
    "```",
    "",
    "`--scope` is the CSS selector of the part of the page to audit. theme.css sets the variables on `:root`, so `body` covers the whole page; pass a narrower selector (for example `#root`) to audit one region. Change the URL to wherever the app runs.",
  );
  return `${L.join("\n")}\n`;
}
