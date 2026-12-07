// The editor's state and its actions (U2 CODE PASS "store actions"; U1, U8). A pure reducer: the
// bundle being edited, the bundle it started from (what reset returns to and what "dirty" compares
// against), where it came from, and which mode the controls edit. React holds it with useReducer.
import { type Bundle, type ModeName } from "@foundry/engine";
import { CONTROL_BY_KEY, resetControl, resetCustom, writeControl, writeCustom } from "./controls";
import { designModes, editedModes, unsetTargets, type EditingMode } from "../preview/editing";

/** Where the edited bundle came from: a preset, a `?bundle=` file, or the studio's library (imports, saved copies). */
export type BundleSource = { kind: "preset"; preset: string } | { kind: "file"; path: string } | { kind: "library"; id: string };

export interface EditorState {
  /** The bundle as opened: the reset target and the dirty baseline. */
  base: Bundle;
  /** The bundle as edited. */
  bundle: Bundle;
  source: BundleSource;
  /** Which mode a colour edit goes to (U2 AC 9). */
  editing: EditingMode;
}

export type EditorAction =
  /** Open a bundle: edits start over from it, or from a stored draft of it (U5 AC 6: the dirty flag comes back). */
  | { type: "open"; bundle: Bundle; source: BundleSource; editing?: EditingMode; draft?: Bundle }
  /** Set a schema control (`CONTROLS` key) in the edited modes. */
  | { type: "set"; key: string; value: string }
  /** Put a schema control back to the opened bundle's value in the edited modes (U2 AC 12). */
  | { type: "reset"; key: string }
  /** Choose the editing mode; unset modes it would edit are designed first (the caller confirmed). */
  | { type: "editing"; mode: EditingMode }
  | { type: "set-custom"; key: string; value: string }
  | { type: "reset-custom"; key: string }
  | { type: "delete-custom"; key: string }
  /** Replace the RULE tier: the Do's and Don'ts, in order (U7). */
  | { type: "rules"; rules: string[] }
  /**
   * The bundle was saved: it becomes the dirty baseline. With `bundle` and `source`, the save made a new library
   * entry (a copy of a preset or file) and the editor moves onto it; without, it saved in place (U3 AC 9).
   */
  | { type: "saved"; bundle?: Bundle; source?: BundleSource }
  /** Revert to saved (U5 AC 8): the edits are dropped, the bundle is its baseline again. */
  | { type: "revert" }
  /** The bundle was renamed in the library (U5 AC 7): the name changes in the baseline too, so it is not an edit. */
  | { type: "renamed"; name: string };

export function openState(bundle: Bundle, source: BundleSource, editing: EditingMode = "light", draft?: Bundle): EditorState {
  const shown = draft ?? bundle;
  return { base: bundle, bundle: shown, source, editing: unsetTargets(shown, editing).length ? "light" : editing };
}

/** The id a source is stored and listed under: `preset:<key>`, `file:<path>` or `lib:<id>`. */
export function sourceKey(source: BundleSource): string {
  return source.kind === "preset" ? `preset:${source.preset}` : source.kind === "file" ? `file:${source.path}` : `lib:${source.id}`;
}

/** The modes an edit reaches now: the editing mode's, minus any still unset (they wait for a confirm). */
export function targetModes(state: EditorState): ModeName[] {
  return editedModes(state.editing).filter((m) => state.bundle.modes?.[m]?.unset !== true);
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "open":
      return openState(action.bundle, action.source, action.editing ?? state.editing, action.draft);
    case "set": {
      const def = CONTROL_BY_KEY.get(action.key);
      if (!def) return state;
      const bundle = writeControl(state.bundle, def, action.value, targetModes(state));
      return bundle === state.bundle ? state : { ...state, bundle };
    }
    case "reset": {
      const def = CONTROL_BY_KEY.get(action.key);
      if (!def) return state;
      return { ...state, bundle: resetControl(state.bundle, state.base, def, targetModes(state)) };
    }
    case "editing": {
      const bundle = designModes(state.bundle, unsetTargets(state.bundle, action.mode));
      return { ...state, bundle, editing: action.mode };
    }
    case "set-custom":
      return { ...state, bundle: writeCustom(state.bundle, action.key, action.value) };
    case "reset-custom":
      return { ...state, bundle: resetCustom(state.bundle, state.base, action.key) };
    case "delete-custom":
      return { ...state, bundle: writeCustom(state.bundle, action.key, undefined) };
    case "rules":
      return { ...state, bundle: { ...state.bundle, rules: [...action.rules] } };
    case "saved": {
      const bundle = action.bundle ?? state.bundle;
      return { ...state, base: bundle, bundle, source: action.source ?? state.source };
    }
    case "revert":
      return state.bundle === state.base ? state : { ...state, bundle: state.base, editing: unsetTargets(state.base, state.editing).length ? "light" : state.editing };
    case "renamed":
      if (state.bundle.name === action.name && state.base.name === action.name) return state;
      return { ...state, base: { ...state.base, name: action.name }, bundle: { ...state.bundle, name: action.name } };
    default:
      return state;
  }
}

/** Structural equality, key order ignored (a value put back makes its control clean again). */
export function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a as object).filter((k) => (a as Record<string, unknown>)[k] !== undefined);
  const kb = Object.keys(b as object).filter((k) => (b as Record<string, unknown>)[k] !== undefined);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => sameValue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/** Unsaved edits: the bundle differs from the one opened (U2 AC 7, AC 12). */
export function isDirty(state: EditorState): boolean {
  return !sameValue(state.bundle, state.base);
}

// ---------------------------------------------------------------------------------------------------
// The store: the reducer's state held outside React, so a control subscribes to its own value and an
// edit re-renders that control, the panes and the footer, not the whole editor (U2 AC 3: 100 ms).
// ---------------------------------------------------------------------------------------------------

export interface EditorStore {
  get(): EditorState;
  dispatch(action: EditorAction): void;
  subscribe(listener: () => void): () => void;
}

export function createEditorStore(initial: EditorState): EditorStore {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    dispatch(action) {
      const next = editorReducer(state, action);
      if (next === state) return;
      state = next;
      for (const l of [...listeners]) l();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
