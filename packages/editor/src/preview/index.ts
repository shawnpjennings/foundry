// The preview (K1 foundry-7dg, K3 foundry-45t): theme-scoped panes rendering the kitchen sink. Import
// from "@foundry/editor/preview" — it loads the catalog stylesheet, so the chrome-only entry
// ("@foundry/editor") stays free of it. The studio (U1, "@foundry/editor/studio") puts the panes into
// the chrome's well; K3's minimal host is retired.
export { PreviewPane, type PreviewPaneProps } from "./PreviewPane";
export { KitchenSink, SECTION_IDS, type SectionId } from "./KitchenSink";
export { parseStudioParams, sourceMode, themeSlug, isAbsolutePath, type StudioParams } from "./params";
export {
  BACKDROPS, BACKDROP_HEX, BACKDROP_INK, BACKDROP_STORAGE_KEY, DEFAULT_BACKDROP, browserStorage, loadBackdrop, parseBackdrop,
  saveBackdrop, usePreviewBackdrop, type Backdrop,
} from "./backdrop";
export {
  EDITING_MODES, designConfirmText, designMode, designModes, editedModes, isUnset, unsetBannerText, unsetTargets,
  type EditingMode,
} from "./editing";
export {
  CONTRACT_STATE_ROWS, FIVE_STATES, FORM_STATE_ROWS, SIX_STATES, stateCellProps, stateRow, stateTestId, type StatesRowSpec,
} from "./states";
