# AGENTS.md

Instructions for a coding agent working in this repository. `CLAUDE.md` is a link to this file.

## Commands

```bash
# install
bun install
# type check: seconds, safe to run every turn
bun run typecheck
# no literal colours in component source (add --shape for corners, case and fonts)
bun run discipline
# one test file
bun test ./packages/engine/test/<file>.test.ts
# unit tests without the slow network builds
bun run test -t '^(?!.*\[network\]).*'
# browser tests: about 15 minutes, never every turn
bun run e2e
# the studio on http://localhost:5190 (stays in the foreground; start it yourself, not inside a bounded turn)
bun run dev
# the command line without installing it globally
bun run foundry -- --help
```

## Command rules

- The full `bun run test` includes `[network]` tests that build clean projects with npm and the shadcn CLI. Budget hours.
- Run heavy tests one at a time. The latency specs (100 ms bars) and the scratch-project builds fail under load, not because of the code.
- The studio uses port 5190 and will not start on another one. Several tests need that port free.
- No long-running commands inside a bounded turn: no dev server, no full e2e, no full `bun run test`.

## Project shape

A theme editor for one component catalog. Bun workspaces:

- `packages/engine`: pure TypeScript. The bundle schema, presets, importers, exporters, contrast.
- `packages/catalog`: the components. Base UI, installed with the shadcn CLI, driven by tokens.
- `packages/editor`: the studio's interface and its own look (`DESIGN.md`).
- `apps/studio`: the Vite host on port 5190.
- `cli`: the `foundry` command (import, export, check, add).
- `e2e`: Playwright specs. `fixtures/design-md/`: import fixtures.

## Conventions

- TypeScript and ESM everywhere. `bun test` for unit tests, Playwright for browser specs.
- Test ids in markup are `data-testid="foundry-*"`.
- Components read only CSS variables and variant attributes. No hex, rgb, hsl or named colours in component source; `bun run discipline` enforces it.
- Base UI through the shadcn CLI. Never Radix.
- Commit subjects are imperative.

## Guardrails

- The editor's own interface is never themed by the theme being edited. `DESIGN.md` is its design authority; read it before touching `packages/editor` or `apps/studio`.
- Do not edit a test to make it pass. If a test looks wrong, say so and stop.
- A new registry item goes in through `foundry add`, which records it in `docs/registries.md` with its license.
- Do not write generated files, exports or screenshots into this repository.

## Done means

1. The change's tests pass, in a real browser where there is an interface.
2. `bun run typecheck` and `bun run discipline` pass.
3. `README.md` still tells the truth.
