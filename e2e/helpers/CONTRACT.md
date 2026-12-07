# Test contract — what the locked specs assume (T0, the locked tag)

Written by T0 (`foundry-c7u`), 2026-09-29, with the specs it describes. `the acceptance spec`
names behaviors and some test ids; a test also needs module paths, function names, data shapes and
the rest of the test ids. This file lists those choices so a builder reads them once instead of
reverse-engineering specs. It is locked with the specs: if a choice here is wrong, that is a
question for the owner (re-tag), not an edit.

Where ACCEPTANCE names something, it is used verbatim. Anything else is a T0 choice, marked **(T0)**.

## Where tests live

| Kind | Path | Runner |
|---|---|---|
| Engine unit | `packages/engine/test/<id>-*.test.ts` | `bun test` |
| Catalog unit | `packages/catalog/test/<id>-*.test.ts` | `bun test` |
| CLI unit | `cli/test/<id>-*.test.ts` | `bun test` (some spawn the studio or a browser) |
| Browser spec | `e2e/specs/<id>-<name>.spec.ts` | Playwright, `webServer` on 5190 |
| Walk | `e2e/specs/<id>-walk.spec.ts` | Playwright, one test per walk, `test.step` per walk step |
| Shared helpers | `e2e/helpers/*.ts`, `packages/engine/test/helpers/*.ts`, `cli/test/helpers/*.ts` | imported by the above |

Tests that need the network have `[network]` in their describe title.

**Walks for GUI beads (T0 AC 1).** A GUI bead is one whose AC has a BROWSER PASS line. The walk
for each one comes from the walk script: W-U1 `foundry-qmm` · W-U2 `foundry-1i8` · W-U8 `foundry-m1m` ·
W-U3 `foundry-cxu` · W-U4 `foundry-19l` · W-U5 `foundry-jx8` · W-U6 `foundry-8tt` · W-U7 `foundry-ldf`
· W-K1/K2/K5 → `foundry-7dg`, `foundry-uzl`, `foundry-a5w` · W-K3 `foundry-45t` · W-K4 `foundry-mwz`
· W-export `foundry-3ni` · W-DoD `foundry-dmk` · W-agent `foundry-7fc`. **G1 (`foundry-64q`)
has no walk in the walk script.** It gets `foundry-64q-chrome-render.spec.ts` from its AC. That spec
exists because its BROWSER PASS gate needs a spec at the tag. T0 did not invent a walk for it.

**GUI beads' CODE PASS lines that name neither a file nor an API** get no locked unit file:
K3 "preview helpers", U2 "store actions", U5 "the FoundryStorage local adapter", and U3/U4/U6/U7
"passes". Locking them would mean T0 inventing internal APIs. The gate runs only the Playwright
spec for a bead with both lines. The builder writes those unit tests next to the code, as new
files, and never edits a locked one. Discipline lines are locked: see `foundry-7dg-discipline`.

## Engine — `packages/engine/src/index.ts` (T0)

Tests load it through `packages/engine/test/helpers/engine.ts`. An export that is missing fails
with `not built: @foundry/engine export "<name>"`.

```ts
type Hex = string;                        // "#RRGGBB" (case-insensitive in tests) or any CSS color
interface Mode { roles: Record<string, string>; unset?: boolean }
interface Bundle {
  name: string;
  modes: { light: Mode; dark: Mode };     // dark.unset === true for RawBlock and VoiceBox
  tokens: Record<string, string>;         // shared by both modes (see keys below)
  variants: {
    interaction: "shift" | "invert" | "accent";
    disabled: "opacity" | "muted-fill";
    focus: "ring" | "double-ring" | "border-grow";
    emphasis: "shadow" | "heavy-border" | "accent-top" | "accent-bottom";
    labelCase: "none" | "uppercase";
    labelFont: "body" | "heading";
    inputFont: "body" | "mono";
  };
  components: { tooltip: { arrow: string; delay: string }; [k: string]: unknown };
  sidebar: { width: string; menu: "solid" | "translucent" | "inverted"; menuAccent: "subtle" | "bold" };
  header: { height: string; sticky: boolean };
  icons: { library: "lucide" | "tabler" | "ph" | "none" };
  custom: Record<string, string>;         // custom token map (import leftovers, user-added)
  rules: string[];                        // Do's and Don'ts, in order
  prose: Record<string, string>;          // source section text keyed by heading text
}
```

- **Role keys** are the export keys from the interaction tables, plus shadcn's
  (`card`, `popover`, `secondary`, `accent`, `muted-foreground`, …, `chart-1`…`chart-5`).
  The **sidebar colours** are the roles `sidebar`, `sidebar-foreground`, `sidebar-accent`,
  `sidebar-border` and `sidebar-ring`. The **page-header colours** are `header`,
  `header-foreground` and `header-border`. The **code roles** are `code-background`,
  `code-foreground`, `code-keyword`, `code-string`, `code-comment`, `code-function` and
  `code-number`. All of these live in every mode's `roles`.
- **Token keys** (`bundle.tokens`): `radius`, `bw-thin`, `bw-default`, `bw-heavy`, `shadow`,
  `shadow-sm`, `shadow-md`, `shadow-lg`, `tracking-label`, `tracking-button`, `disabled-opacity`,
  `spacing-base`, `density`, `font-size-base`, `type-ratio`, `font-heading`, `font-body`,
  `font-mono`.
- `presets: { neutral: Bundle; rawblock: Bundle; voicebox: Bundle }`.
- `validateBundle(x: unknown): { ok: boolean; missing: string[]; errors: string[] }`. Each
  `missing` entry is `"<mode>.<role>"`, for example `"dark.primary"`.
- `toCssVars(bundle, mode): { vars: [string, string][]; attrs: Record<string, string> }`.
  `vars` holds `["--<key>", value]` for every role of that mode, every token and every custom
  token. `attrs` holds the variant attribute names and their values, for example
  `{ "data-interaction": "invert", … }`, and it must include `data-icons` for `icons.library`.
- `importDesignMd(text: string): { bundle?: Bundle; report: ImportReport }`, where

  ```ts
  interface ImportReport {
    mapped: { name: string; role: string; value: string }[];
    unmapped: { name: string; value: string; note?: string }[];   // kept as bundle.custom[name]
    undefinedReferences: string[];
    rules: string[];
    warnings: { message: string; [k: string]: unknown }[];
    errors: string[];                                              // non-empty ⇒ bundle undefined
  }
  ```

- `exportDesignMd(bundle, opts?: { includeUnset?: boolean }): string`.
- **The `foundry` block in the exported DESIGN.md (T0, E3 AC 6; first named `x-foundry`).** A top-level front-matter key `foundry:`. Its keys are named after the Bundle
  fields: `foundry.variants`, `.sidebar`, `.header` and `.components` each deep-equal the bundle's.
  `foundry.dark` holds the dark roles and is present only when dark is not `unset`, or when the
  export uses `includeUnset`. Token values, border widths and shadows included, sit under their
  token keys inside `foundry`.
- **The Agent Prompt Guide names the block (E3 AC 8).** The exported
  `## Agent Prompt Guide` writes the name as `` `foundry` `` (or `` `foundry:` ``); it calls the
  block Foundry's extension (the word "extension") and a sentence says it is not part of the Google
  spec (that sentence has "Google" and a negation); it mentions dark, border widths, shadows, behaviors, sidebar, header and
  components; and it names every top-level key the block actually has.
- **`$extensions` in `tokens.json` (E4 AC 3).** `tokens.json` has a top-level
  `$extensions` with exactly one key in reverse-domain style (at least one dot, e.g.
  `dev.foundry`). Somewhere inside it are the icon prefix (under a key naming "icon"), and objects
  deep-equal (key order ignored) to `bundle.variants`, `bundle.sidebar` and `bundle.header`. No
  token leaf outside it sits under an `icon`/`icons`/`variants`/`behaviors` path segment, has a
  boolean `$value`, or has the icon prefix or the interaction/focus variant value as its `$value`.
- `exportFiles(bundle, opts?: { includeUnset?: boolean }): Record<string, string>` returns the
  whole `design/` set, keyed by path (see "The export set"), **except** `design/registry/**`.
- `exportRegistry(bundle): Record<string, string>` returns `design/registry/registry.json`, one
  `design/registry/<name>.json` per catalog component, one `registry:theme` item, and
  `design/registry/foundry-proof.json` (see E10).
- `contrastRatio(fg, bg): number` computes the WCAG 2.2 ratio, unrounded.
- `checkContrast(bundle): { pairs: ContrastPair[]; skipped: { mode: string; reason: string }[] }`,
  where

  ```ts
  interface ContrastPair {
    mode: "light" | "dark"; fg: string; bg: string;          // role (or state) names
    fgValue: string; bgValue: string; ratio: number;          // ratio rounded to 2 decimals
    threshold: number; kind: "text" | "large" | "ui"; pass: boolean;
    group: "roles" | "states"; state?: string;                // e.g. "button-primary:hover"
  }
  ```

## Catalog — `packages/catalog/src/index.ts` (T0)

- `catalog: { name: string; family: string; source: "core" | "origin" | "kibo" | "tremor" | "assistant-ui"; license: string }[]`
  lists one entry per component in the catalog. E7 compares the registry to this list.
- `bun run discipline [paths…]` is a root script. With no paths it scans `packages/catalog/src`.
  It exits non-zero when it finds a hex, rgb(a), hsl(a) or named CSS colour, and prints one line
  per finding: `<file>:<line> <value>`.

## CLI — `bun cli/src/index.ts …` (the `foundry` bin)

| Command | Contract |
|---|---|
| `foundry import <file.md> -o <out.foundry.json>` | Writes the bundle as JSON (`JSON.stringify(bundle)`) and exits 0. |
| `foundry export <bundle.foundry.json> --out <dir>` | Writes `<dir>/design/…`, which is the export set below. **(T0)** `--out` is the parent of `design/`, per E6 AC 2 and W-DoD step 11. E10's `--out design/` is read as "into the project's design folder". |
| `foundry check <file.md \| file.foundry.json>` | Prints the import report (for `.md`) and the contrast failures. Exits non-zero when there are failures and 0 when there are none. |
| `foundry check --url <u> --bundle <f> [--scope <sel>] [--states] [--min-usage n] [--max-offtoken n] [--json]` | Line 1 of the text report is the sentence from E8 AC 5, verbatim. **(T0)** `--json` prints `{ scope, offToken: {selector, property, value}[], usage: number, states: {family, state, property, expected, actual}[] }` and nothing else; `states` lists **mismatches only** (empty = every driven state matched). With no threshold flags, the exit code is 0 when nothing is flagged. |
| `foundry add <item\|url> [--patch] [--root <dir>]` | **(T0)** `--root` is the Foundry checkout to add into; the default is the repo containing the cwd. The report block has lines starting `installed:`, `flavor:`, `flagged:`, `manifest:` and `sink:`. **(E9 AC 3)** The `sink:` value names exactly one group test id `foundry-reg-<source>` (`foundry-reg-item` aside). A source K4 already shows keeps its group: `@kibo-ui/*` → `foundry-reg-kibo`. Any other `@name/item` → `foundry-reg-name`. A raw URL → its hostname with dots as dashes, port dropped: `http://127.0.0.1:<port>/…` → `foundry-reg-127-0-0-1`. **(E9 AC 2 and AC 6)** `--patch` converts every single literal colour (hex, rgb/rgba, hsl/hsla, oklch, named) to the nearest role; the tests check a named colour (`rebeccapurple`) installs patched, with no literal left and a `var(--` in its place. **(decision 29)** A painted gradient's colour stops map onto `chart-1`…`chart-5` in order; the tests check a three-stop `linear-gradient` installs with `var(--chart-1)`, `var(--chart-2)`, `var(--chart-3)` in order and no literal left. A value that is still not a single colour (`color-mix()` over a literal, a colour inside an inline SVG or data-URI string) cannot be patched: the run exits non-zero, leaves `packages/catalog` and `docs/registries.md` byte-identical, and prints `<file>:<line> <value>` for each, where `<value>` is the value or one of its colours. The tests check a `color-mix(in oklab, #ff0000 40%, transparent)` and an inline SVG string whose `<style>` fills a rect `#0000ff`, each listed on its own line (batch 7–8 checked a `linear-gradient`). |

A `*.foundry.json` file is `JSON.stringify(bundle)`, and tests write preset files that way.

## The export set (T0: reconciles ACCEPTANCE)

`design/DESIGN.md`, `design/fonts.css`, `design/theme.css`, `design/tailwind.css`,
`design/tokens.json`, `design/HANDOFF.md`, `design/LICENSES.md`, `design/bundle.foundry.json`,
plus `design/registry/**`.

E6 AC 2 ("exactly the six") and U4 AC 4 predate the blind review, which added `fonts.css` (#2)
and `LICENSES.md` (#16). W-DoD step 10 and E4 AC 4 name the full set, so the specs assert it.
**Flagged to the owner in the T0 close.**

## Studio — test ids and URL (T0 unless ACCEPTANCE names it)

- **URL.** `/?bundle=<neutral|rawblock|voicebox|/abs/path.foundry.json>&mode=<light|dark>` (U1 AC 9).
  Every browser spec opens the studio this way. **K1's spec needs only this URL and the two
  preview panes**, so the minimal host that satisfies it can land with K1, before U1's shell.
- **Preview.** `foundry-preview-well` › `foundry-preview-light` / `foundry-preview-dark`. Each pane
  is a theme scope carrying `data-foundry-theme`. Specs resolve expected colours *inside* a pane
  as `var(--<role>)`, so the values come from the bundle, not from hard-coding.
- **Components.** `foundry-cmp-<name>`, from the names in K1 and K2, inside each pane. States rows
  use `foundry-state-<variant>-<state>` (K3). The variants are `primary`, `secondary`, `ghost`,
  `destructive`, `chip-filter` and `list-item`; the states are `default`, `hover`, `active`,
  `focus`, `disabled` and `selected`. K1 specs set `data-force-state` on `foundry-cmp-*`
  themselves. The tooltip's trigger is `foundry-cmp-tooltip`, its popup is
  `foundry-cmp-tooltip-popup` and its arrow is `foundry-cmp-tooltip-arrow`. Overlays portal
  inside their own pane.
- **Component ids per family (T0).** K1 core families:
  - buttons: `button-primary`, `button-secondary`, `button-ghost`, `button-destructive`, `button-disabled`
  - cards: `card`, `card-elevated`
  - forms: `input`, `textarea`, `select`, `checkbox`, `radio`, `switch`, `slider`
  - `chip-filter`, `chip-status`, `badge`, `alert`, `tooltip`, `list-item`

  Label, helper and error text are part of `input`; button sizes get no ids.
  K2: `tabs`, `list`, `table`, `dialog`, `dropdown-menu`, `chart`, `avatar`, `progress`, `blockquote`.
  Overlays follow the tooltip pattern. `foundry-cmp-dialog` and `foundry-cmp-dropdown-menu` are the
  triggers; the open overlays are `foundry-cmp-dialog-popup` and `foundry-cmp-dropdown-menu-popup`,
  portaled inside their own pane. `foundry-cmp-input` may be the `<input>` or a wrapper around one.
- **Sections** (K3 AC 6): `foundry-section-actions`, `-forms`, `-status`, `-surfaces`,
  `-navigation`, `-overlays`, `-data`, `-type`, `-registries`, `-pages`. The type specimen's H1
  is `foundry-specimen-h1`. The backdrop buttons are `foundry-backdrop-white`, `-black` and
  `-gray` (`-bone` until the C2 re-tag). The banner is `foundry-unset-banner`.
- **Registries** (K4): `foundry-reg-origin`, `-kibo`, `-tremor` and `-assistant`. Each item in
  them is `foundry-reg-item`. The chat pieces are `foundry-ai-thread`, `-code`, `-approval`,
  `-composer` and `foundry-ai-send`. The code block contains the keyword `const`. The Tremor
  chart is `foundry-tremor-chart`.
- **Pages** (K5): `foundry-page-dashboard`, `-article`, `-auth`, `-pricing` and `-empty`. The
  rail is `foundry-page-sidebar`, the header is `foundry-page-header` and the article's active
  nav item is `foundry-page-nav-active`. The pull quote is `foundry-cmp-blockquote` inside the
  article.
- **Shell** (U1): `foundry-header`, `foundry-controls`, `foundry-drawer`, `foundry-open-code`,
  `foundry-footer`, `foundry-wordmark`, `foundry-switcher`, `foundry-import`, `foundry-save`,
  `foundry-chrome-toggle` and `foundry-notice` (the bad-`?bundle` notice). The primary chrome
  button used for forced states is `foundry-save`. The chrome root has the class
  `.foundry-chrome` and carries `data-chrome="light|dark"`.
- **Controls** (U2):
  - Sections are `foundry-ctl-<section>`; clicking a section's header `foundry-ctl-<section>-toggle`
    expands or collapses it.
  - Each control is `foundry-control-<key>`, with the schema key: `background` (Canvas), `card`
    (Panel), `radius`, `bw-default`, `font-heading`, `interaction`, `sidebar-menu`, … It contains
    one badge, `foundry-tier-token` or `foundry-tier-variant`, and `foundry-reset-<key>`.
  - Colour controls hold `foundry-hex-<key>`, `foundry-oklch-<key>` and `foundry-picker-<key>`,
    with `foundry-invalid` and `foundry-clamped` shown inside the control.
  - Scalar controls take their input in `foundry-input-<key>` (fill it, then press Enter). The
    radius control also has `foundry-slider-radius`, which contains a `role=slider`.
  - Enum controls show one button per value, `foundry-option-<key>-<value>`: the seven behavior
    keys, `sidebar-menu`, `sidebar-menu-accent`, `header-sticky` (`true`/`false`) and `icons`
    (`foundry-icons-<prefix>` per U7). The chosen option, like the chosen `foundry-mode-*`,
    carries `aria-pressed="true"` (or `aria-checked` / `aria-selected`).
  - Font controls, `foundry-input-font-heading|body|mono`, take a family name and Enter.
    `foundry-font-warning` appears beside a font that failed to load.
  - The rest: `foundry-ctl-custom` for custom tokens, with `foundry-delete-<key>`;
    `foundry-mode-select` holding `foundry-mode-light|dark|both`; and `foundry-dirty` for the
    dirty flag.
- **Prompts.** A confirmation is `foundry-confirm`, with `foundry-confirm-ok` and
  `foundry-confirm-cancel`. The dirty prompt is `foundry-dirty-prompt`, with
  `foundry-prompt-save`, `foundry-prompt-discard` and `foundry-prompt-cancel`.
- **Switcher** (U5):
  - `foundry-switcher` shows the current bundle's name. Clicking it opens
    `foundry-switcher-list`, whose items have the bundle names as their text.
  - `foundry-switcher-rename` opens `foundry-rename-input` (commit with Enter).
    `foundry-switcher-delete` asks for confirmation.
  - `foundry-revert` reverts the bundle. `foundry-export-json` downloads it as
    `*.foundry.json`.
- **Import** (U3):
  - `foundry-import` is the header button and also the drop target. Clicking it shows
    `foundry-import-file` (a file input), `foundry-import-paste` (a textarea) and
    `foundry-import-submit`.
  - The report is `foundry-import-report`, with `foundry-import-confirm` and
    `foundry-import-cancel`.
  - `foundry-report-undefined` lists undefined references, one per `li`.
    `foundry-report-warnings` holds the warnings, and `foundry-report-rules` shows the rule count.
  - `foundry-remap-<name>` is a role chooser: a native `<select>`, or a button that opens options
    named by role label or key. `foundry-import-error` is the error banner.
- **Get Code** (U4):
  - The tab triggers are `foundry-code-designmd`, `-css`, `-tailwind`, `-tokens`, `-handoff`,
    `-install` and `-registry`. The active tab's text is `foundry-code-content`.
  - The actions are `foundry-code-copy` and `foundry-download-bundle`, which downloads a zip.
  - `foundry-unset-note` is the unset note.
- **Contrast** (U6): `foundry-contrast-summary` sits in the footer and shows the failing count as
  its first integer; clicking it opens `foundry-contrast-panel`. Each pair is a
  `foundry-contrast-row` with its text in this order: mode, pair, ratio, threshold,
  PASS/FAIL. The state pairs are grouped under `foundry-contrast-group-states`. A flag is
  `foundry-contrast-flag`, sitting inside the control it flags or inside `foundry-ctl-behavior`.
- **Rules** (U7): `foundry-rules-open` opens `foundry-rules`. Each rule is `foundry-rule`, with
  `foundry-rule-badge` (text `RULE`), `foundry-rule-edit` and `foundry-rule-delete`. New rules go
  in `foundry-rule-new` and are added with `foundry-rule-add`.
- **Resolved while writing U3–U7 (T0).**
  - Clicking `foundry-rule-edit` focuses an editable field holding the rule text; the user selects
    all, types and presses Enter.
  - `foundry-switcher-rename`, `-delete`, `foundry-revert` and `foundry-export-json` may sit
    inside the open switcher list or beside it. Specs open the switcher when the button is not
    visible.
  - Revert and rule delete may ask for confirmation through `foundry-confirm`; specs accept
    either.
  - Escape closes the switcher list.
- **Icons.** Preview icons are Iconify SVGs, so their class includes `iconify--<prefix>`. Each
  icon carries `data-foundry-icon="decorative|functional"`. A blocked icon renders
  `data-foundry-icon-placeholder`.
- **Resolved while writing U1/U2/U8/G1 (T0).**
  - The U8 scalar controls are `foundry-input-sidebar-width` and `foundry-input-header-height`.
  - Behavior controls keep the schema's camelCase keys: `foundry-control-labelCase`,
    `foundry-option-labelCase-uppercase`, and so on. The icons control is
    `foundry-control-icons`.
  - A custom token edits through `foundry-hex-<key>` or `foundry-input-<key>`.
  - A scalar field of type `number` receives `12`, not `12px`.
- **Chrome render** (G1): `/chrome-render`. It uses the same shell ids as U1, rendered static. `/chrome-render?chrome=dark`
  renders the dark chrome. The spec writes a reference image and
  `chrome-1440-dark.png`.

## E10 / W-export / V2 — the scratch project (T0)

`e2e/helpers/scratch.ts` builds a clean project in a temp dir: Vite, React, Tailwind v4 and
`shadcn@4.21.0` (pinned). There is no Foundry package in its dependencies. The helper:

1. runs `foundry export <preset>.foundry.json --out <project>`;
2. runs `npx shadcn add ./design/registry/<item>.json` for every item, then installs `@iconify/react`;
3. mounts `design/registry/foundry-proof.json`, a `registry:block` item whose
   `components/foundry-proof.tsx` default-exports a page with every catalog component on it.

Why a proof block: the exporter is the only party that knows every component's API. The proof
page identifies elements by `id`, not `data-*`:

- `proof-h1` and `proof-body`;
- `proof-button-primary|secondary|ghost|destructive` and `proof-button-disabled`;
- `proof-input`, `proof-input-disabled`, `proof-checkbox`, `proof-radio`, `proof-chip-filter` and
  `proof-list-item`;
- `proof-card` and `proof-card-elevated`;
- `proof-dialog-trigger` → `proof-dialog`;
- `proof-icon`, an Iconify svg.

"No `data-*` attributes" (#1) is read as "no Foundry attribute". No element may carry a
`data-foundry*` attribute, `data-force-state`, `data-mode`, or any attribute name that
`toCssVars` returns in `attrs`. Base UI's own state attributes (`data-checked`, …) are part of the
component, not of the theme.

V2's runs live outside the repo, at `$FOUNDRY_V2_RUNS` (default
`~/.local/share/foundry/v2-runs`). Each preset has `<preset>/project/` (the built project, which
`bun run dev -- --port <p>` serves) and `<preset>/transcript.jsonl`.

## 2026-10-04 — what the batch 7 specs assume

- **The sink and the gallery are whole when `data-sink="complete"`** (decisions 18, 20). Each preview pane showing
  the kitchen sink or the Registries gallery carries `data-sink` (`loading` → `complete`). Specs that snapshot a pane,
  compare it later, type to measure latency, or read the registries wait for it: `e2e/helpers/sink.ts` `waitForSink`.
- **The Registries gallery** is `?view=registries` (or "Registries" in the preview's "Preview sections" bar). Each
  source is a group named `<Title> items` (Origin UI, Kibo UI, Tremor, assistant-ui); each item a figure whose caption
  shows its name and, under it, the registry item it is drawn from (`@coss/<name>`, `@kibo-ui/<name>`,
  `tremor/<name>`, assistant-ui's item names). Specs identify items by that caption, never by test id
  (`e2e/helpers/registries.ts`). K4's own items keep their K4 test ids there.
- **The approved install sets** are the dated snapshots in `packages/catalog/registries/` (README-snapshots.md), read
  by `e2e/helpers/snapshots.ts`; named exclusions (shadcn `form`, decision 16) are listed there with their reason.
  A catalog name is the snapshot name, or `<source>-<name>` where shadcn core has the name (`origin-`, `kibo-`,
  `tremor-`; assistant-ui's from `chosen-elements-map.md`).
- **E9's example item** is the local fixture `fixtures/registry/e9-sample-card.json` (decision 19), in no install set,
  served by the test and addressed as `@kibo-ui/e9-sample-card` through the throwaway copy's `components.json`
  `registries`.
- **Scratch projects** report what they make to a watchdog (`e2e/helpers/scratch.ts` `reaper`, `buildScratch(…, {
  track })`) that removes folders and kills process groups when the test process is gone (foundry-svb).

## 2026-10-10 — what the batch 9 specs assume

- **Grammar downloads (foundry-p8c, decision 27: "load" = downloaded)** are read from the responses the Registries gallery
  gets: a Vite dependency pre-bundle (`/node_modules/.vite/deps/…`) carries one module per esbuild `// <path>` comment, so a
  highlight.js grammar is a module `highlight.js@<version>/…/languages/<name>.js` and a Shiki grammar
  `@shikijs/langs/dist/<name>.mjs`, whether pre-bundled or served on its own. What lowlight shows is read from the page
  (`code.language-<x>` blocks with `hljs-*` spans); what Shiki shows is named in the spec from its specimens (its blocks
  carry no language). One lowlight test per lowlight installed, held to its own highlight.js.
- **A failed specimen import (foundry-2ym)** is made with `page.route(…).abort()` on the module's or its dependency's URL
  (`kibo-specimens.tsx`, `kibo-ui/choicebox/index.tsx`), as net::ERR_NETWORK_CHANGED does. The bounds are the ones
  `later.tsx` names (`LOAD_RETRY_DELAYS_MS`, `MAX_SINK_RELOADS`), read from its source. "Complete only after they mount"
  is read in the same in-page check that first sees both panes' `data-sink="complete"`.
- **Input-group buttons (foundry-ffd, decision 26)**: a catalog Button inside `data-slot="input-group"` reads 0.4 × the
  radius on every corner (5.2px at Radius 13), beside a button group's inner joins (not read).
- **Window sizes (foundry-i4u)**: the gallery's color picker is read at the suite's 1440 × 900 and again at 1680 × 1050
  (the same page resized), since the gallery's grid gives each figure less room on a wider window.
- **Host load (foundry-t14)**: tests that export the whole catalog state a timeout measured at load 6+ instead of bun's 5 s.
