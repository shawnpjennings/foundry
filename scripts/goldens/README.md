# Golden capture scripts (foundry-65g, 2026-10-12/13)

Run with node (not bun) while the studio runs on 5190 (`bun run dev`). Output dir is the first argument.

- `sink.mjs <out>`: whole kitchen sink per preset at 1440 px (viewport grown until `.fc-well__stage` stops scrolling;
  stays under Chromium's ~32k px paint limit) → `sink-<preset>.png`, the golden candidates.
- `aui.mjs <out>`: the assistant-ui group of the Registries view per preset, screen by screen with exact continuation
  (no overlap), first screen anchored on the group heading → `aui-<preset>/NNN.png`.
- `reg-tiles.mjs <out>`: the whole Registries view as screens (reference only; ~118 per preset).
- `pairs.mjs`: lists every States-row pair of states that look alike (borders the colour of their fill ignored).
- `clipcheck.mjs`: every slider thumb against its nearest clipping ancestor.
- `review-page.html`: the source of the review page (slices are
  `img/sink-<preset>-NN.jpg` 1440 wide, 2400 tall; `img/aui-<preset>-NN.jpg`).
