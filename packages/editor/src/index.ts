// @foundry/editor — the editor UI and its Chalk chrome (root DESIGN.md).
// G1 (foundry-64q, 2026-09-29): the chrome frame, its parts and the static chrome render.
// K1 (foundry-7dg): the preview panes live in "@foundry/editor/preview", and U1 (foundry-qmm) the live
// studio in "@foundry/editor/studio" (separate entries: they load the catalog stylesheet, which the
// chrome-only pages must not).
export { ChromeShell, type ChromeShellProps, type ChromeMode, type Backdrop } from "./chrome/ChromeShell";
export { ChromeRender, type ChromeRenderProps } from "./chrome/ChromeRender";
export { ChromeButton, TierBadge, Flag, Segmented, Section, Swatch, ColorControl, ScalarControl, EnumControl, type Tier } from "./chrome/parts";
export { Icon, type IconName } from "./chrome/icons";
export type { PreviewPaneProps, StudioParams } from "./preview";
