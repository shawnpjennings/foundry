# Registry snapshots (the install-set oracles)

Item lists fetched from each source's live registry index on 2026-10-02 06:31 CDT. Each is the
**approved install set's denominator**: the registry beads' tests compare what the catalog
installed against these names, item by item. A count is never the oracle; the list is.

| file | source | entries |
|---|---|---|
| `coss/particles-2026-10-02.txt` | coss.com/ui/r/registry.json, `registry:block` (Origin's comps) | 510 (2026-10-02: all 510) |
| `coss/ui-2026-10-02.txt` | same, `registry:ui` (empty meta items `ui`, `fonts` removed) | 54 |
| `coss/particle-titles-2026-10-04.tsv` | same index, refetched 2026-10-04 (the same 510 particle names): each particle's `description`, `<name>\t<title>` (the Registries gallery's captions) | 510 |
| `shadcn/items-2026-10-02.txt` | ui.shadcn.com/r/styles/base-vega/registry.json, `registry:ui` | 63 |
| `kibo/items-2026-10-02.txt` | www.kibo-ui.com/r/registry.json, `registry:ui` | 40 |
| `assistant-ui/chosen-elements-2026-10-02.txt` | the owner's list, `<slug>\t<title>` | 149 (120 registry items by slug; 29 variants/compositions of elements-composer, elements-voice, generative-ui) |
| `assistant-ui/items-2026-10-02.txt` | r.assistant-ui.com/styles/base-vega/registry.json, `registry:ui` + `registry:component` | 154 (the owner's set: `foundry-d16`) |
| `tremor/components-ca4d588.txt` | github.com/tremorlabs/tremor, the directories of `src/components/` in the tree at commit `ca4d588` (GitHub's git trees API, 2026-10-03) | 39 |

Tremor has no index; its set is the repo tree's `src/components/` at the pinned commit `ca4d588` (39 components,
`foundry-eh9`, whole set under the owner's rule), snapshotted 2026-10-03 as `tremor/components-ca4d588.txt`, one directory
name per line.
A later fetch that differs is a new dated file, not an edit to these.
