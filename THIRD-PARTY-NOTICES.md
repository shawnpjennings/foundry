# Third-party notices

Foundry is MIT-licensed (see `LICENSE`). Its catalog is built from other people's open-source
components, installed with the shadcn CLI into `packages/catalog/src/components/` and then adapted to
read Foundry's theme tokens. This file names each source, its license and where its files live. The
item-by-item record, with every patch, is `docs/registries.md`.

Licenses below were read from each project's repository on 2026-12-02.

## Components bundled in this repository

| Source | License | Copyright | Where in this repo |
| :--- | :--- | :--- | :--- |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | MIT | Copyright (c) 2023 shadcn | `packages/catalog/src/components/ui/` |
| [Kibo UI](https://github.com/haydenbleasel/kibo) | MIT | Copyright (c) 2023 — Present shadcnblocks | `packages/catalog/src/components/kibo-ui/` |
| [assistant-ui](https://github.com/assistant-ui/assistant-ui) | MIT | Copyright (c) 2026 AgentbaseAI Inc. | `packages/catalog/src/components/assistant-ui/` |
| [coss ui](https://github.com/cosscom/ui) (formerly Origin UI) | MIT | Copyright (c) 2025 coss.com and Origin UI | `packages/catalog/src/components/origin/` |
| [Tremor Raw](https://github.com/tremorlabs/tremor) | Apache-2.0 | the Tremor authors (the project's LICENSE carries no copyright line) | `packages/catalog/src/components/tremor/` |

The components are built on [Base UI](https://github.com/mui/base-ui) (MIT, Copyright (c) 2019
Material-UI SAS), which is installed as a dependency and not copied here.

### Tremor (Apache License 2.0)

The Tremor components are used under the Apache License, Version 2.0. A copy of the license is in
`licenses/Apache-2.0.txt`. **Every Tremor file in this repository has been modified** from Tremor Raw
at commit `ca4d588`: literal colours became theme tokens, and where a component used a Radix primitive
it was ported to Base UI. `docs/registries.md` lists the change made to each file.

### MIT-licensed sources

The MIT License requires that its copyright notice and permission notice travel with the software. The
copyright lines are in the table above; the permission notice is the standard MIT text, the same text
as this repository's `LICENSE`.

## Import fixtures from outside Foundry

`fixtures/design-md/external/` holds `DESIGN.md` files used to test the importer: three real ones, listed
here, and one written for Foundry (`old-template-lantern-quay.DESIGN.md`, an invented brand, under Foundry's
own license). Their sources, dates and checksums are in `fixtures/design-md/external/SOURCES.md`.

| File | Source | License |
| :--- | :--- | :--- |
| `open-design-linear-app.DESIGN.md` | [Open Design](https://github.com/nexu-io/open-design), `design-systems/linear-app/DESIGN.md` | Apache-2.0, Copyright 2026 Open Design contributors |
| `open-design-trading-terminal.DESIGN.md` | [Open Design](https://github.com/nexu-io/open-design), `design-systems/trading-terminal/DESIGN.md` | Apache-2.0, Copyright 2026 Open Design contributors |
| `assistant-ui.DESIGN.md` | [assistant-ui](https://github.com/assistant-ui/assistant-ui), `apps/docs/content/design.md` | MIT, Copyright (c) 2026 AgentbaseAI Inc. |

All three are copied unmodified. Open Design describes its brand-referencing files as "aesthetic
inspirations, not official assets of the brands they reference". Foundry is not affiliated with Linear,
with any product those files mention, or with any project named in this file.

## Fonts

Foundry does not ship font files. The studio installs these families from npm through
[Fontsource](https://fontsource.org/), each under the SIL Open Font License 1.1: Archivo Black, Work
Sans, Space Mono, Geist and Geist Mono.

## Dependencies

Everything else arrives through `bun install` and stays under its own license. `bun.lock` names every
package and version.
