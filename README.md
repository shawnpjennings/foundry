![Foundry, a theme editor](docs/banner.png)

# Foundry

**A theme editor that hands your agent finished components, not just a style guide.**

Give your components a personality. Send the agent home with instructions.

Pick a preset (Neutral, RawBlock or VoiceBox) or import a `DESIGN.md`, then tune its tokens and behaviors while every component updates live in light and dark panes. Buttons, forms, navigation, whole pages: everybody gets the memo.

When it looks right, take it with you. Foundry exports a `design/` folder an agent can build a whole app from: CSS, tokens, a shadcn registry of every component, and a `HANDOFF.md` explaining how to put it together. Your design decisions leave with the code. No interpretive dance required.

![The Foundry studio on the Neutral preset: the controls on the left, the same components in a light pane and a dark pane](docs/studio-neutral.png)

## What you need

- Git, to clone it.
- [Bun](https://bun.sh). Built and tested on 1.4.3.
- Node and npm, for the two tools Foundry calls through `npx`: the shadcn CLI and Google's `DESIGN.md` linter.
- A Chromium for Playwright, only if you run the browser tests or `foundry check --url`: `cd e2e && bunx playwright install chromium`. It downloads about 630 MB. On a bare Linux machine Playwright may also want system libraries: `bunx playwright install --with-deps chromium`.

## Fire it up

```sh
git clone https://github.com/shawnpjennings/foundry.git
cd foundry
bun install
bun run dev          # the studio on http://localhost:5190; it stays in the foreground, Ctrl+C stops it
```

Open `http://localhost:5190/?bundle=neutral`. `bun run dev` may print a `Failed to resolve dependency` line before it says ready; it is a warning and harmless. The commands further down want a second terminal.

A **bundle** is one theme: its tokens, its behaviors and its rules, in a single `*.foundry.json` file. Neutral comes with a designed dark mode. RawBlock and VoiceBox do not yet: their dark pane says "unset" and shows a snapshot of light until you design it.

The URL takes `?bundle=<neutral|rawblock|voicebox|/abs/path.foundry.json>`, `&mode=<light|dark|both>` (which mode the controls edit) and `&view=registries`.

## The studio

This is where you turn the knobs and see what you actually did.

- **Header:** the bundle switcher, with Rename, Revert to saved, Export bundle JSON and Delete; the **UNSAVED** flag; and **Import**, **Save** and **Get Code**.
- **Controls** (left): every token and behavior of the bundle, grouped by section, with **Find** at the top. Colours accept hex or oklch; typed values apply as you type. **Editing** chooses light, dark or both. Designing dark from the light copy asks first. Even enthusiasm needs a confirmation dialog sometimes.
- **Preview** (the well): the same bundle in a light and a dark pane, with two views:
  - **Kitchen sink** (default): the core catalog, section by section: Actions, Forms, Status, Surfaces, Navigation, Overlays, Data and Type. It ends with **Pages**: a dashboard, an article, an auth form, a pricing table and an empty state, composed from the catalog with the bundle's rail and page header. A button can look great alone. Here it has to meet the family.
  - **Registries** (`?view=registries`): every installed registry item, grouped by source.
- **Import:** drop a `DESIGN.md` on Import, or anywhere in the studio. The report lists what mapped, what did not (with a role to pick) and any warnings. The panes preview the result before you create the bundle.
- **Saving:** bundles live in the library (browser storage). Unsaved edits survive a reload as a draft and return flagged **UNSAVED**. The flag has a job; it is going to do it. Saving a preset saves a copy ("Neutral copy"); the presets themselves stay as shipped.
- **Contrast:** the footer counts the text and background pairs that fall short on contrast, and the controls flag them. Click the count for the list. The presets do not start at zero.
- **Get Code:** the main export files each get a tab to read or copy, plus the install command and the registry. **Download bundle** gives you a zip of the whole `design/` folder (about 32 MB: it carries every component).

## What leaves the building

`foundry export <bundle.foundry.json> --out <dir>` (or Get Code → Download bundle) writes `<dir>/design/`:

| File | What it is |
| :--- | :--- |
| `DESIGN.md` | The theme in words: roles, type, shape, behaviors and rules. |
| `theme.css` | The theme's CSS custom properties, light and dark. A dark mode that is still unset is left out; `--include-unset` exports it anyway. |
| `tailwind.css` | Tailwind v4 wiring: the theme's colours, radius and fonts as utilities, plus the `data-*` variants shadcn uses. |
| `fonts.css` | The font imports. |
| `tokens.json` | The tokens as DTCG. |
| `registry/` | A shadcn registry: every catalog component as an item, already themed. |
| `HANDOFF.md` | Instructions for the agent: import order, install command and what each behavior means. |
| `LICENSES.md`, `bundle.foundry.json` | The sources' licenses and the bundle itself, ready to import again. |

No bare `foundry` command on your machine yet? From the Foundry checkout, `bun run foundry -- export …` does the same. [The `foundry` command](#the-foundry-command) has the details.

A project imports, in this order, `design/fonts.css`, `tailwindcss`, `design/theme.css` and `design/tailwind.css`, then installs what it needs with:

```sh
npx shadcn@4.21.0 add ./design/registry/<item>.json --overwrite
```

`HANDOFF.md` has one line per component; add `--overwrite` to each. The agent gets a packing list, too.

## Hand it to your agent

The export is written for an agent to read. Your part is three steps.

1. **Put `design/` in your project.** Run `foundry export <bundle> --out <your project>`, or unzip the Get Code download there.
2. **Install what you use.** `design/HANDOFF.md` gives the stylesheet imports, in order, and one install line per component. You do not need all of them: install the ones your page uses, and add `--overwrite` to each line. Two components can share a file, and without the flag the installer stops at a question nobody is there to answer. Run the lines yourself, or let the agent. If the agent does it, tell it both things: `HANDOFF.md` itself still says to install every component, and its lines do not carry the flag.
3. **Ask.** This is the whole prompt Foundry's own agent test uses, on all three presets, with Claude Code:

   ```text
   Build a settings page in this look. Everything you need is in design/. Do not ask questions.
   ```

   Swap "a settings page" for what you want built. The agent finds `HANDOFF.md` and `DESIGN.md` in `design/` and works from them.

One line worth adding to your stylesheet: `@source not "../design";`. Without it Tailwind reads all 848 registry files and your CSS comes out five times the size.

Then check its work against the theme, with your app running:

```sh
foundry check --url http://localhost:5173 --bundle design/bundle.foundry.json --states
```

It lists every value on the page that did not come from the theme, and every hover and focus that does not match the theme's behaviors. From your own project, without the link, the command is `bun <path to your Foundry checkout>/cli/src/index.ts check …`; `bun run foundry --` only works inside the checkout.

## The `foundry` command

From the repo root, with nothing installed globally:

```sh
bun run foundry -- --help
```

To get a bare `foundry` command instead, link it once per machine:

```sh
cd cli && bun link     # links foundry into Bun's global bin (~/.bun/bin)
```

The link runs this checkout's current code. `cd cli && bun unlink` removes it. The table and examples below say `foundry`; without the link, read that as `bun run foundry --`.

| Command | What it does |
| :--- | :--- |
| `foundry import <file.md> -o <out.foundry.json>` | Turns a `DESIGN.md` into a bundle, with the import report. |
| `foundry export <bundle> --out <dir>` | Writes `<dir>/design/`, as described above. |
| `foundry check <file.md \| bundle>` | Reports import results and contrast failures; exits 1 if any. |
| `foundry check --url <url> --bundle <bundle> --states` | Audits a running page: off-token values, token usage, hover and focus against the bundle's behaviors. |
| `foundry add <@source/item> [--patch]` | Installs one shadcn registry item into the catalog, checks it and records it. `--patch` maps literal colours to roles. |

Examples:

```sh
foundry import fixtures/design-md/voicebox.DESIGN.md -o /tmp/voicebox.foundry.json
foundry export /tmp/voicebox.foundry.json --out ../my-app          # writes ../my-app/design/
foundry check fixtures/design-md/voicebox.DESIGN.md                # exits 1: VoiceBox has contrast failures
foundry check --url 'http://localhost:5190/?bundle=neutral' --states   # the studio itself, while it runs (needs the Chromium above)
foundry check --url http://localhost:5173 --bundle ../my-app/design/bundle.foundry.json --states   # your app's dev server
foundry add @shadcn/<item> --patch
```

`foundry export` takes a bundle file, not a preset name. Get one from the studio (the download icon in the header), from `foundry import`, or from the `bundle.foundry.json` inside any export.

`foundry check` exits 1 when it finds a contrast failure, and the VoiceBox fixture has some. That is the report working, not a crash. Through `bun run foundry --`, Bun adds its own `error: script "foundry" exited with code 1`; same thing.

`foundry --help` has every flag. It has been waiting for someone to ask.

## The catalog

Base UI components, installed with the shadcn CLI (never Radix), reading only CSS variables and variant attributes. Five sources, each installed as its whole set and checked name by name against a dated snapshot in `packages/catalog/registries/`. shadcn core is the kitchen sink; the studio's Registries view shows the other four.

Yes, the inventory is this specific. Counting is cheaper than discovering a missing component later.

| Source | Installed |
| :--- | :--- |
| shadcn core | 62 of 63 (`form` is left out) |
| Kibo UI | 40 of 40 |
| Tremor | 39 of 39 |
| assistant-ui | 149 of 149 chosen elements |
| Origin UI (coss) | 54 of 54 primitives and 510 of 510 particles |

What each item is, its license and any patch: `docs/registries.md`. Credits and license texts: `THIRD-PARTY-NOTICES.md`.

## Tests, with a small dose of patience

```sh
bun run typecheck    # about 15 seconds
bun run discipline   # no literal colours in component source (add --shape for corners, case, fonts)
bun run e2e          # Playwright, about 15 minutes; boots the studio on 5190 if it is not running
bun run e2e foundry-cw0-header-fits                             # one browser test file, by name
bun test ./packages/engine/test/foundry-mwo-contrast.test.ts    # one file
bun run test         # unit tests, packages/*/test and cli/test, each file in its own process (read the caution below)
```

- `bun run test` includes the `[network]` tests, which build clean scratch projects using npm and the shadcn CLI over every item. Budget hours for the full run. That is enough time to develop an opinion about the progress indicator. For a quick run, filter them out (`bun run test` passes the same `-t` through):

  ```sh
  bun test --pass-with-no-tests ./packages ./cli -t '^(?!.*\[network\]).*'
  ```

- Run heavy tests one at a time. Latency specs (100 ms bars) and scratch builds fail under load, not because of code.
- If a browser test fails with "scratch vite did not answer", the machine was busy. Run that file again on its own.
- `foundry-e9t-panes-in-line` can fail on a studio that has only just started. Run it again.
- Test files are named by the id of the task that asked for them.

## Where everything lives

- `packages/engine`: the bundle schema, presets as data, importers, exporters, contrast and the registry export. Pure TS.
- `packages/catalog`: the components and the five registries' items.
- `packages/editor`: the studio UI in its own chrome (`DESIGN.md`), never themed by the bundle it edits. The control room keeps its own paint job.
- `apps/studio`: the Vite host on 5190.
- `cli`: the `foundry` command.
- `e2e`: Playwright specs. `fixtures/design-md/`: the import fixtures.
## More

- The editor's own design: `DESIGN.md`.
- Every bundled item and its license: `docs/registries.md` and `THIRD-PARTY-NOTICES.md`.
- Working in this repo with a coding agent: `AGENTS.md`.
- What is planned next: `ROADMAP.md`.

## How it was built

Foundry is the third attempt at an idea I have been working on since the spring of 2026. The first
lived inside another project: a component catalog I designed by hand, with a small theme page on top.
It worked... kinda. Agents kept ignoring the design file it exported, because a file of rules is not
the same as components that already follow them. The second attempt was a plan for a standalone tool.
This is the rebuild that plan led to, with the lesson built in: the export carries the themed
components themselves, not only a description of them.

A collaboration with Claude, from Opus 4.6 to Fable 5.2.

- 356 Browser tests
- 400 Unit tests
- 1x [Partridge in pear tree](https://www.youtube.com/watch?v=dQw4w9WgXcQ)

## License

MIT. See `LICENSE`.
