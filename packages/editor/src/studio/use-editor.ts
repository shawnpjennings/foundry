// React's view of the editor store: `useEditor(store, select)` re-renders a component only when what
// it selects changes. Selectors return a primitive or a reference the reducer keeps (the bundle, a
// sub-object of it), never a new object.
import { useCallback, useSyncExternalStore } from "react";
import type { EditorState, EditorStore } from "./store";

export function useEditor<T>(store: EditorStore, select: (s: EditorState) => T): T {
  const get = useCallback(() => select(store.get()), [store, select]);
  return useSyncExternalStore(store.subscribe, get, get);
}
