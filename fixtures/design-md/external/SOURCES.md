# External DESIGN.md import fixtures — sources

DESIGN.md files from outside Foundry. Three are real files, copied byte-for-byte and never edited. One
(`old-template-lantern-quay.DESIGN.md`) was written for this purpose, for a brand that does not exist. They
exist so "import any DESIGN.md" is testable against the shapes found in the wild: Open Design's nine
sections (two files), an older project template with front matter, and skill-style prose.

| file | shape | source path or URL | date fetched | bytes | sha256 | notes |
|---|---|---|---|---|---|---|
| `open-design-trading-terminal.DESIGN.md` | Open Design nine-section (no front matter; `> Category:` blockquote; numbered `## 1. Visual Theme & Atmosphere` … `## 9. Agent Prompt Guide`) | https://raw.githubusercontent.com/nexu-io/open-design/main/design-systems/trading-terminal/DESIGN.md (latest upstream commit touching it: `343c1080e9aa0f705df2c978526164d7e671f799`, 2026-05-09) | 2026-12-04 | 6524 | `6b4ae69f76fb4f697af01e335c61c4b8d4114a36871d134eec62f665c2170f18` | Apache-2.0 (the repository's LICENSE). A style file, not a company's: a dark trading terminal. A short numbered Do's and Don'ts (six rules). Its colours appear in a palette table and again as CSS variables under "Dark Mode". |
| `old-template-lantern-quay.DESIGN.md` | older project template (YAML front matter `updated`/`read_by`/`status`/`relations`; nine numbered sections `## 1. Brand essence` … `## 9. Anti-patterns` + Changelog) | written for this test | 2026-12-04 | 10095 | `356bc39361c7aff59739675c23557a210c9dcf2d590f84f244196303eba172d5` | **Not a real brand.** "Lantern Quay Ferries" is invented. The file has the template's structure: a token table, a `:root` block of seven base colours, a second `:root` block of aliases (`--surface: var(--quay-chalk)`), type and spacing tables, and no colour named as the page background. |
| `open-design-linear-app.DESIGN.md` | Open Design library file (no front matter; `> Category:` blockquote; `## 1. Visual Theme & Atmosphere` … `## 9. Agent Prompt Guide`) | https://raw.githubusercontent.com/nexu-io/open-design/main/design-systems/linear-app/DESIGN.md (latest upstream commit touching it: `a98096a042388b74e422d4b1a750fce6894f9a5d`) | 2026-09-29 | 22540 | `4c7264d8bc0e26de761c550e9f0445b0e7d92078c1a288f3fdb604b4f6df8fb7` | Hex values and rgba() inline in prose and tables; no token block. |
| `assistant-ui.DESIGN.md` | skill-style (front matter `name` + `description` only; all-prose body: "The governing metaphor", "Register: shape", …; no tokens block, no Google sections) | https://www.assistant-ui.com/design.md (served `text/markdown; charset=utf-8`, no redirect) | 2026-09-29 | 19834 | `1171e784d89eadffe4c8aaa2114540334127da80e4f9786381cb17632ba06acd` | Token values appear as CSS custom-property names (`--radius-page`, `--radius-document`) in prose and tables. |

## Expected import counts

`report.mapped` / `report.unmapped` / `report.warnings` lengths from the importer, recorded when each file was added
(the linear-app and assistant-ui rows 2026-09-30, the other two 2026-12-04). No independent oracle exists, so each
row was checked against the file's unique colour literals before it was recorded: lantern-quay has 7 (its base
palette; five get roles through the aliases, ten entries in all, and the two with no role are reported);
trading-terminal has 11 for 24 entries, because it lists its colours twice; linear-app has 28 for 31, where one
colour fills more than one role; assistant-ui has none (0 + 0, its 3 warnings are the prose-only token names).

| file | tokens imported | unmapped / reported | warnings |
|---|---|---|---|
| `open-design-trading-terminal.DESIGN.md` | 10 | 14 | 0 |
| `old-template-lantern-quay.DESIGN.md` | 10 | 2 | 1 |
| `open-design-linear-app.DESIGN.md` | 16 | 15 | 2 |
| `assistant-ui.DESIGN.md` | 0 | 0 | 3 |
