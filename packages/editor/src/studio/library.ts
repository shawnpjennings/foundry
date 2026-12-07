// The bundles the studio has saved (U3 AC 9: an import is created saved; U5: Save saves in place or makes a copy,
// rename, delete). Backed by a FoundryStorage (./storage): the entries load from it when the library is made and
// every change writes them back, so the library survives a reload. Without a storage it lives for the page.
// `list()` keeps one array per change (useSyncExternalStore needs a stable snapshot).
import type { Bundle } from "@foundry/engine";
import type { FoundryStorage, LibraryEntry } from "./storage";

export type { LibraryEntry } from "./storage";

export interface Library {
  list(): readonly LibraryEntry[];
  get(id: string): LibraryEntry | undefined;
  /** Store a new bundle; returns its entry. */
  add(bundle: Bundle): LibraryEntry;
  /** Replace a stored bundle (Save in place). */
  put(id: string, bundle: Bundle): void;
  /** Rename a stored bundle (the caller makes the name unique). */
  rename(id: string, name: string): void;
  /** Remove a stored bundle. */
  remove(id: string): void;
  subscribe(listener: () => void): () => void;
}

export function createLibrary(storage?: FoundryStorage): Library {
  let entries: readonly LibraryEntry[] = storage?.loadLibrary() ?? [];
  // Ids stay unique across reloads: b1, b2, … continuing from the highest stored.
  let next = 1 + entries.reduce((n, e) => Math.max(n, Number(/^b(\d+)$/.exec(e.id)?.[1] ?? 0)), 0);
  const listeners = new Set<() => void>();
  const changed = () => {
    storage?.saveLibrary(entries);
    for (const l of [...listeners]) l();
  };
  return {
    list: () => entries,
    get: (id) => entries.find((e) => e.id === id),
    add(bundle) {
      const entry = { id: `b${next++}`, bundle };
      entries = [...entries, entry];
      changed();
      return entry;
    },
    put(id, bundle) {
      if (!entries.some((e) => e.id === id)) return;
      entries = entries.map((e) => (e.id === id ? { id, bundle } : e));
      changed();
    },
    rename(id, name) {
      const e = entries.find((x) => x.id === id);
      if (!e || e.bundle.name === name) return;
      entries = entries.map((x) => (x.id === id ? { id, bundle: { ...x.bundle, name } } : x));
      changed();
    },
    remove(id) {
      if (!entries.some((e) => e.id === id)) return;
      entries = entries.filter((e) => e.id !== id);
      changed();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

const lower = (s: string) => s.trim().toLowerCase();

/** `base`, else `base (2)`, `base (3)`…: the first name not taken (case-insensitive). */
export function uniqueName(base: string, taken: Iterable<string>): string {
  const t = new Set([...taken].map(lower));
  if (!t.has(lower(base))) return base;
  for (let n = 2; ; n++) if (!t.has(lower(`${base} (${n})`))) return `${base} (${n})`;
}

/** An import's name: the source's H1, or "<H1> (imported)" when a bundle has that name (U3 AC 9), then "(2)"… */
export function importedName(name: string, taken: Iterable<string>): string {
  const list = [...taken];
  const t = new Set(list.map(lower));
  return t.has(lower(name)) ? uniqueName(`${name} (imported)`, list) : name;
}

/** Save on a preset or an opened file keeps the original: "<Name> copy", then "<Name> copy (2)" (U5 AC 2, 7). */
export function copyName(name: string, taken: Iterable<string>): string {
  return uniqueName(`${name} copy`, taken);
}
