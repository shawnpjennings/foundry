// Which mode the controls edit, and what happens to an `unset` mode (R2; K3 AC 7; U2 AC 9).
// An unset mode is the undesigned copy of the other one, stored in the bundle when the mode was created (a
// preset, an import): its pane shows that copy under a banner, and an edit to the other mode does not reach it
// (W-DoD step 4). Choosing to edit it asks first; confirming designs it, starting from the copy on screen.
//
// Pure helpers, shared by the minimal host (K3) and the controls (U2), which replace the host's mode
// select but keep this behaviour.
import type { Bundle, ModeName } from "@foundry/engine";
import { sourceMode } from "./params";

export type EditingMode = ModeName | "both";
export const EDITING_MODES: readonly EditingMode[] = ["light", "dark", "both"];

/** The modes an edit goes to under an editing mode ("both" is linked: light and dark). */
export function editedModes(editing: EditingMode): ModeName[] {
  return editing === "both" ? ["light", "dark"] : [editing];
}

export function isUnset(bundle: Bundle, mode: ModeName): boolean {
  return bundle.modes?.[mode]?.unset === true;
}

/** The unset modes an editing mode would edit: choosing it needs a confirmation when non-empty. */
export function unsetTargets(bundle: Bundle, editing: EditingMode): ModeName[] {
  return editedModes(editing).filter((m) => isUnset(bundle, m));
}

/**
 * The bundle with `mode` designed: `unset` cleared, its roles the copy the preview was showing (the copy the
 * mode stores; a role it lacks comes from the mode it copies). A designed mode is returned as is. Never mutates.
 */
export function designMode(bundle: Bundle, mode: ModeName): Bundle {
  if (!isUnset(bundle, mode)) return bundle;
  const from = sourceMode(bundle, mode);
  const roles = { ...(bundle.modes[from]?.roles ?? {}), ...(bundle.modes[mode]?.roles ?? {}) };
  return { ...bundle, modes: { ...bundle.modes, [mode]: { roles, unset: false } } };
}

export function designModes(bundle: Bundle, modes: readonly ModeName[]): Bundle {
  return modes.reduce(designMode, bundle);
}

const title = (m: ModeName) => (m === "light" ? "Light" : "Dark");

/** The banner an unset pane carries (K3 AC 7). `source` is the mode it copies. */
export function unsetBannerText(source: ModeName): string {
  return `undesigned copy of ${source} — edit to design it`;
}

/** The confirmation asked before editing unset modes. */
export function designConfirmText(bundle: Bundle, modes: readonly ModeName[]): { title: string; body: string; ok: string } {
  const names = modes.map(title);
  const which = names.join(" and ");
  const copies = modes.map((m) => `${title(m)} is an undesigned copy of ${sourceMode(bundle, m)}.`).join(" ");
  return {
    title: `Design ${which.toLowerCase()}?`,
    body: `${copies} Editing it designs it: it starts from the copy you see, is edited on its own from then on, and is exported with ${bundle.name}.`,
    ok: `Design ${which.toLowerCase()}`,
  };
}
