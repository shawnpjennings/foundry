// FoundryStorage (U5, foundry-jx8; PRD R17): where the studio keeps what outlives a page load. The library (saved
// bundles), one draft per bundle (its unsaved edits, restored on reload with the dirty flag set, #8) and the
// session (which bundle was open, in which editing mode). Hosts that embed the editor pass their own adapter; the
// studio uses the local-storage one. Presets are never stored: they are code, and Save on one makes a copy.
//
// The interface is synchronous so the studio can open on the right bundle in its first frame; an adapter backed by
// a server keeps a local copy and syncs behind it. Every read tolerates missing or corrupt data (a bundle that no
// longer validates is dropped, never shown half-read); every write reports failure (quota, private mode) through
// `onError` instead of throwing into the editor.
import { validateBundle, type Bundle } from "@foundry/engine";
import type { EditingMode } from "../preview/editing";

export interface LibraryEntry {
  id: string;
  bundle: Bundle;
}

/** A bundle's unsaved edits: the edited bundle and the mode being edited. */
export interface StoredDraft {
  bundle: Bundle;
  editing?: EditingMode;
}

/** What was open: a source id (`preset:<key>`, `lib:<id>`, `file:<abs path>`) and the editing mode. */
export interface StoredSession {
  current: string;
  editing?: EditingMode;
}

export interface FoundryStorage {
  loadLibrary(): LibraryEntry[];
  saveLibrary(entries: readonly LibraryEntry[]): void;
  /** The draft for a source id, or null. */
  loadDraft(id: string): StoredDraft | null;
  /** Store a draft; null removes it. */
  saveDraft(id: string, draft: StoredDraft | null): void;
  loadSession(): StoredSession | null;
  saveSession(session: StoredSession): void;
}

/** The Web Storage shape (window.localStorage), or anything that acts like it. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_PREFIX = "foundry:v1";
const EDITING: readonly EditingMode[] = ["light", "dark", "both"];

const isBundle = (x: unknown): x is Bundle => validateBundle(x).ok;
const editingOf = (x: unknown): EditingMode | undefined => (EDITING.includes(x as EditingMode) ? (x as EditingMode) : undefined);

/**
 * The local-storage adapter. Keys: `<prefix>:library` (the entries, in order), `<prefix>:draft:<source id>`,
 * `<prefix>:session`. With no store (no window, storage disabled) it keeps everything in memory for the page.
 */
export function localFoundryStorage(
  kv: KeyValueStore | null = browserStore(),
  opts: { prefix?: string; onError?: (message: string) => void } = {},
): FoundryStorage {
  const store = kv ?? memoryStore();
  const prefix = opts.prefix ?? STORAGE_PREFIX;
  const key = (k: string) => `${prefix}:${k}`;
  const read = (k: string): unknown => {
    try {
      const raw = store.getItem(key(k));
      return raw === null ? null : (JSON.parse(raw) as unknown);
    } catch {
      return null; // unreadable JSON reads as absent
    }
  };
  const write = (k: string, value: unknown) => {
    try {
      if (value === null) store.removeItem(key(k));
      else store.setItem(key(k), JSON.stringify(value));
    } catch (e) {
      opts.onError?.(`Could not save to this browser's storage: ${(e as Error)?.message ?? String(e)}`);
    }
  };
  return {
    loadLibrary() {
      const list = read("library");
      if (!Array.isArray(list)) return [];
      const seen = new Set<string>();
      const out: LibraryEntry[] = [];
      for (const e of list as { id?: unknown; bundle?: unknown }[]) {
        if (!e || typeof e.id !== "string" || seen.has(e.id) || !isBundle(e.bundle)) continue;
        seen.add(e.id);
        out.push({ id: e.id, bundle: e.bundle });
      }
      return out;
    },
    saveLibrary(entries) {
      write("library", entries.map((e) => ({ id: e.id, bundle: e.bundle })));
    },
    loadDraft(id) {
      const d = read(`draft:${id}`) as { bundle?: unknown; editing?: unknown } | null;
      if (!d || !isBundle(d.bundle)) return null;
      const editing = editingOf(d.editing);
      return editing ? { bundle: d.bundle, editing } : { bundle: d.bundle };
    },
    saveDraft(id, draft) {
      write(`draft:${id}`, draft);
    },
    loadSession() {
      const s = read("session") as { current?: unknown; editing?: unknown } | null;
      if (!s || typeof s.current !== "string" || !s.current) return null;
      const editing = editingOf(s.editing);
      return editing ? { current: s.current, editing } : { current: s.current };
    },
    saveSession(session) {
      write("session", session);
    },
  };
}

/** A store that lives as long as the page (tests; hosts without storage). */
export function memoryStore(): KeyValueStore {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  };
}

/** window.localStorage when the page may use it; null otherwise (then the adapter keeps memory). */
function browserStore(): KeyValueStore | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const probe = `${STORAGE_PREFIX}:probe`;
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}
