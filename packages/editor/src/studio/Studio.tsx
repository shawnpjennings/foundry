// The studio (U1 foundry-qmm, U2 foundry-1i8, U8 foundry-m1m): the live editor at `/`. The Chalk chrome
// shell (header, side rail, controls, preview well, Get Code drawer, status footer) around the two
// preview panes (K3), with the controls writing the bundle the panes render. The chrome is never themed
// by the bundle: nothing here hands a bundle value to the chrome except a swatch's own fill.
//
// URL: `/?bundle=<neutral|rawblock|voicebox|/abs/path.foundry.json>&mode=<light|dark|both>` (U1 AC 9).
//
// State: the bundle lives in an editor store (./store) outside React. Components subscribe to the part
// they show (a control to its value, the panes to the bundle, the header to the dirty flag), so an edit
// re-renders the edited control, the panes and the footer, and reaches the preview within a frame.
//
// Import (U3, foundry-cxu): Import opens a side sheet (./ImportPanel); a file dropped on Import (or anywhere
// on the studio) goes straight to its report. While a report is open the panes show the bundle it would
// create, remaps included. Confirm stores that bundle in the library (./library) and selects it, after
// Save · Discard · Cancel when the current bundle has unsaved edits. Save saves a library bundle in place and
// makes "<Name> copy" of a preset or file.
//
// Library (U5, foundry-jx8): the library, each bundle's unsaved edits (a draft) and what was open live in a
// FoundryStorage (./storage; local storage unless a host passes its own), so a reload comes back to the same bundle,
// with its edits and the dirty flag. Leaving a bundle (Save or Discard) drops its draft. Closing the tab with unsaved
// edits asks first (beforeunload). Beside the switcher: rename, revert to saved, export bundle JSON, delete.
//
// Side panels (U6, U7): the contrast panel (the footer's summary opens it) and the rules panel (the rail's Rules)
// take the drawer's column like Import; one of Get Code, Import, Contrast, Rules at a time.
import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PRESET_NAMES, firstFontFamily, googleFont, presets, type Bundle, type PresetName } from "@foundry/engine";
import { ChromeShell, type ChromeMode } from "../chrome/ChromeShell";
import { ChromeButton, Flag, Segmented } from "../chrome/parts";
import { Icon, type IconName } from "../chrome/icons";
import { PreviewPane } from "../preview/PreviewPane";
import { BACKDROPS, usePreviewBackdrop, type Backdrop } from "../preview/backdrop";
import { designConfirmText, unsetTargets, type EditingMode } from "../preview/editing";
import { parseStudioParams, sourceMode } from "../preview/params";
import { onViewRequest, requestView, type PreviewView } from "../preview/view";
import { gallerySourceRefs } from "../preview/gallery/index";
import { showInPreview } from "../preview/scroll";
import { bundleFileName, bundleJson, downloadText, fetchBundleFile } from "./bundle-file";
import { CodeDrawer } from "./CodeDrawer";
import { loadChromeMode, saveChromeMode } from "./chrome-mode";
import { contrastSummary } from "./contrast";
import { ContrastPanel } from "./ContrastPanel";
import { RulesPanel } from "./RulesPanel";
import { ControlsPanel, type SearchPlace } from "./ControlsPanel";
import { CONTROL_BY_KEY, FONT_KEYS, SECTION_ORDER, SECTION_TITLES, fontStackFrom, withFailedFontsDropped, type Parsed, type SectionId } from "./controls";
import { ChromeDialog } from "./Dialog";
import type { FontStatus } from "./fields";
import { loadGoogleFont, wantsRequest } from "./google-fonts";
import { Header, type BundleActions, type SwitcherEntry } from "./Header";
import { ImportPanel, type ImportView } from "./ImportPanel";
import { importedBundle, readImport, type ImportSource } from "./import-flow";
import { copyName, createLibrary, importedName, uniqueName, type Library } from "./library";
import { createEditorStore, isDirty, openState, sourceKey, type BundleSource, type EditorState, type EditorStore } from "./store";
import { localFoundryStorage, type FoundryStorage } from "./storage";
import { useEditor } from "./use-editor";

// ---------------------------------------------------------------------------------------------------
// Chrome light/dark, persisted (U1 AC 8)
// ---------------------------------------------------------------------------------------------------

function useChromeMode(): [ChromeMode, () => void] {
  const [mode, setMode] = useState<ChromeMode>(() => loadChromeMode());
  const current = useRef(mode);
  current.current = mode;
  const toggle = useCallback(() => {
    const next: ChromeMode = current.current === "light" ? "dark" : "light";
    setMode(next);
    saveChromeMode(next);
  }, []);
  return [mode, toggle];
}

// ---------------------------------------------------------------------------------------------------
// Fonts picked from Google Fonts (U2 AC 6, 13)
// ---------------------------------------------------------------------------------------------------

const facesOf = (b: Bundle | null | undefined) => (b ? FONT_KEYS.map((k) => firstFontFamily(b.tokens?.[k] ?? "")) : []);
const selectFaces = (s: EditorState) => facesOf(s.bundle).join("\n");

/**
 * Google Fonts for the faces a bundle names: the edited one's, and (while an import report is open) the one
 * the report would create. A face Google Fonts does not serve is marked failed without a request, so the
 * preview falls back at once (U3 AC 7); a family a person types still gets its request (U2 AC 13).
 */
function useGoogleFonts(store: EditorStore, extra: Bundle | null) {
  const [state, setState] = useState<Record<string, Exclude<FontStatus, undefined>>>({});
  const asked = useRef(new Set<string>());
  const request = useCallback((family: string, retry: boolean) => {
    const k = family.trim().toLowerCase();
    if (!k) return;
    asked.current.add(k);
    setState((s) => ({ ...s, [k]: "loading" }));
    void loadGoogleFont(family, retry).then((ok) => setState((s) => ({ ...s, [k]: ok ? "loaded" : "failed" })));
  }, []);
  // A bundle that names a face the preview does not carry asks Google Fonts for it once.
  const stored = useEditor(store, selectFaces);
  const faces = [stored, ...facesOf(extra)].join("\n");
  useEffect(() => {
    for (const f of faces.split("\n")) {
      const k = f.trim().toLowerCase();
      if (!wantsRequest(f) || asked.current.has(k)) continue;
      if (googleFont(f)) request(f, false);
      else {
        asked.current.add(k);
        setState((s) => ({ ...s, [k]: "failed" }));
      }
    }
  }, [faces, request]);
  const failed = useMemo(() => new Set(Object.keys(state).filter((k) => state[k] === "failed")), [state]);
  const status = useCallback((family: string): FontStatus => state[family.trim().toLowerCase()], [state]);
  return { request, failed, status };
}

// ---------------------------------------------------------------------------------------------------
// A status line for the buttons whose feature lands with a later bead
// ---------------------------------------------------------------------------------------------------

function useStatus(): [string | null, (s: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const say = useCallback((s: string) => {
    setMsg(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 6000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [msg, say];
}

// ---------------------------------------------------------------------------------------------------

const PRESET_ENTRIES: SwitcherEntry[] = PRESET_NAMES.map((p) => ({ id: `preset:${p}`, name: presets[p].name, kind: "Preset" }));
// "Library", not "Saved" (foundry-f0a): the tag says where a bundle lives, so it never reads as a state beside UNSAVED.
const KIND: Record<BundleSource["kind"], string> = { preset: "Preset", file: "File", library: "Library" };

/** The side panel in the drawer's column: contrast (U6, with the rows to mark; `at` changes per flag click) or rules (U7). */
type SidePanel = { kind: "contrast"; focus: string | null; at: number } | { kind: "rules" };

/** An action waiting on Save · Discard · Cancel because the current bundle has unsaved edits (U3 AC 8, U5 AC 5). */
interface DirtyPrompt {
  /** What happens after Save or Discard ("Switching to Neutral", "Creating RawBlock Design System"). */
  doing: string;
  then: () => void;
}

/** A question for foundry-confirm (delete, revert): OK runs `then`. */
interface Confirm {
  title: string;
  body: string;
  ok: string;
  then: () => void;
}

const NEUTRAL: BundleSource = { kind: "preset", preset: "neutral" };

/**
 * Keep the address in step with the open bundle (foundry-hg9s). A preset or a file is named by `?bundle=`; a library
 * bundle has no address of its own, so the parameter is dropped and a reload opens what was open last, with its
 * draft (`boot`). Other parameters stay. Called when the open bundle changes, never on the first load.
 */
function followBundle(source: BundleSource) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const want = source.kind === "preset" ? source.preset : source.kind === "file" ? source.path : null;
  if (url.searchParams.get("bundle") === want) return;
  if (want === null) url.searchParams.delete("bundle");
  else url.searchParams.set("bundle", want);
  window.history.replaceState(window.history.state, "", url.toString().replace(/%2F/gi, "/"));
}

/** What the studio opens on: the URL's bundle, else what was open last (with its draft), else Neutral. */
function boot(search: string, params: ReturnType<typeof parseStudioParams>, storage: FoundryStorage, library: Library) {
  const q = new URLSearchParams(search);
  const urlMode = q.has("mode") ? params.mode : undefined;
  const session = q.has("bundle") ? null : storage.loadSession();
  const open = (bundle: Bundle, source: BundleSource) => {
    const draft = storage.loadDraft(sourceKey(source));
    const state = openState(bundle, source, urlMode ?? draft?.editing ?? session?.editing ?? "light", draft?.bundle);
    return { state, file: undefined as string | undefined, ask: urlMode && unsetTargets(state.bundle, urlMode).length ? urlMode : null };
  };
  const later = (path: string) => ({ state: openState(presets.neutral, NEUTRAL, urlMode ?? session?.editing ?? "light"), file: path, ask: null });
  if (params.file) return later(params.file);
  if (q.has("bundle")) return open(params.bundle, { kind: "preset", preset: params.preset });
  const cur = session?.current ?? "";
  const lib = cur.startsWith("lib:") ? library.get(cur.slice("lib:".length)) : undefined;
  if (lib) return open(lib.bundle, { kind: "library", id: lib.id });
  const preset = cur.startsWith("preset:") ? (PRESET_NAMES as readonly string[]).find((p) => p === cur.slice("preset:".length)) : undefined;
  if (preset) return open(presets[preset as PresetName], { kind: "preset", preset });
  if (cur.startsWith("file:")) return later(cur.slice("file:".length));
  return open(presets.neutral, NEUTRAL);
}

const RAIL_ICON: Record<SectionId, IconName> = {
  color: "color", type: "type", shape: "shape", space: "space", elevation: "elevation", behavior: "behavior",
  icons: "icons", sidebar: "sidebar", header: "header", custom: "custom",
};
/** The rail's visible labels (foundry-h7r): the section titles, "Custom" for Custom tokens to fit the rail. */
const RAIL_LABEL: Record<SectionId, string> = { ...SECTION_TITLES, custom: "Custom" };

/** The kitchen sink's sections, as the preview's navigation names them (CONTRACT § Sections, K3 AC 6). */
const PREVIEW_SECTIONS: readonly { id: string; title: string }[] = [
  { id: "actions", title: "Actions" }, { id: "forms", title: "Forms" }, { id: "status", title: "Status" }, { id: "surfaces", title: "Surfaces" },
  { id: "navigation", title: "Navigation" }, { id: "overlays", title: "Overlays" }, { id: "data", title: "Data" }, { id: "type", title: "Type" },
  { id: "registries", title: "Registries" }, { id: "pages", title: "Pages" },
];

/**
 * Bring a kitchen-sink section into view in the preview (foundry-h7r), at the top of the stage; with `focus`, move
 * focus to its heading so the next Tab is its first control (foundry-clx). Off-screen sections render at an estimated
 * height until they are seen, so the scroll is corrected over a few frames as they settle.
 */
function showPreviewSection(id: string, focus: boolean) {
  const stage = document.querySelector<HTMLElement>('.foundry-chrome [data-testid="foundry-preview-well"]');
  const section = () => stage?.querySelector<HTMLElement>(`[data-testid="foundry-preview-light"] [data-testid="foundry-section-${id}"]`) ?? null;
  if (!stage || !section()) return;
  const place = () => {
    const el = section();
    if (!el) return 0;
    const delta = el.getBoundingClientRect().top - stage.getBoundingClientRect().top - 8;
    if (Math.abs(delta) > 1) stage.scrollTop += delta;
    return delta;
  };
  place();
  let frames = 0;
  const settle = () => {
    if (Math.abs(place()) > 1 && ++frames < 12) requestAnimationFrame(settle);
  };
  requestAnimationFrame(settle);
  if (focus) {
    const heading = section()!.querySelector<HTMLElement>("h2") ?? section()!;
    heading.setAttribute("tabindex", "-1");
    heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
    heading.focus({ preventScroll: true });
  }
}

const selectName = (s: EditorState) => s.bundle.name;
const selectSource = (s: EditorState) => s.source;
const selectDirty = (s: EditorState) => isDirty(s);
const selectEditing = (s: EditorState) => s.editing;
const selectBundle = (s: EditorState) => s.bundle;

export interface StudioProps {
  /** The query string to read; the page's by default. */
  search?: string;
  /** Where the library, drafts and session are kept (U5); this browser's local storage by default. */
  storage?: FoundryStorage;
}

export function Studio({ search, storage: hostStorage }: StudioProps) {
  // The page's own query is read once, at load. The studio rewrites it afterwards (the view, and the open bundle:
  // foundry-hg9s), and a rewrite must not read as a new request: the file effect below would fetch the address's file
  // again and reopen it over whatever the person had switched to.
  const [pageQuery] = useState(() => (typeof window === "undefined" ? "" : window.location.search));
  const query = search ?? pageQuery;
  const params = useMemo(() => parseStudioParams(query), [query]);
  const sayRef = useRef<(s: string) => void>(() => {});
  const [storage] = useState(() => hostStorage ?? localFoundryStorage(undefined, { onError: (m) => sayRef.current(m) }));
  const [library] = useState(() => createLibrary(storage));
  const saved = useSyncExternalStore(library.subscribe, library.list, library.list);
  const [start] = useState(() => boot(query, params, storage, library));
  const [store] = useState(() => createEditorStore(start.state));
  const [opening, setOpening] = useState<string | null>(start.file ?? null);
  const [file, setFile] = useState<{ path: string; bundle: Bundle } | null>(null);
  const [notice, setNotice] = useState<string | null>(params.notice ?? null);
  // A mode waiting on "design it?" (U2 AC 9); `?mode=dark` on an unset bundle asks on open.
  const [asking, setAsking] = useState<EditingMode | null>(start.ask);
  const [prompt, setPrompt] = useState<DirtyPrompt | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [importing, setImporting] = useState<ImportView | null>(null);
  const [chrome, toggleChrome] = useChromeMode();
  const [backdrop, setBackdrop] = usePreviewBackdrop();
  // The kitchen sink or the Registries gallery (decision 20, foundry-6as): from `?view=`, switched by the well's
  // view switch, the Go-to bar and the sink's Registries section (requestView); kept in the URL so a reload (and
  // `foundry check --url`) lands on the same view.
  const [view, setView] = useState<PreviewView>(params.view);
  const viewRef = useRef(view);
  viewRef.current = view;
  const showView = useCallback((next: PreviewView) => {
    if (viewRef.current === next) return;
    viewRef.current = next;
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (next === "sink") url.searchParams.delete("view");
      else url.searchParams.set("view", next);
      window.history.replaceState(window.history.state, "", url);
      const stage = document.querySelector<HTMLElement>('[data-testid="foundry-preview-well"]');
      if (stage) stage.scrollTop = 0;
    }
    setView(next);
  }, []);
  useEffect(() => onViewRequest(showView), [showView]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // A side panel in the drawer's column (U6 contrast, U7 rules); Get Code and Import close it and it closes them.
  const [panel, setPanel] = useState<SidePanel | null>(null);
  // Colour, shape, behavior and the icon library start open: colour, corners and borders, and how components
  // answer a pointer are the first things a theme is (W-DoD steps 4–5 go straight to Canvas, radius and hover
  // style); the icon switch is a one-control, whole-preview choice (U7). The rest open from their headers.
  const [openSections, setOpenSections] = useState<ReadonlySet<SectionId>>(() => new Set<SectionId>(["color", "shape", "behavior", "icons"]));
  const [railAt, setRailAt] = useState<SectionId>("color");
  const [navigated, setNavigated] = useState(0);
  const [status, say] = useStatus();
  sayRef.current = say;
  // The bundle an open import report would create: the preview shows it (W-U3).
  const pending = useMemo(
    () => (importing?.view === "report" ? importedBundle(importing.imported.result.bundle, importing.remaps) : null),
    [importing],
  );
  const fonts = useGoogleFonts(store, pending);

  const name = useEditor(store, selectName);
  const source = useEditor(store, selectSource);

  // ?bundle=/abs/path.foundry.json (or the file that was open last): its draft comes back with it.
  useEffect(() => {
    const path = start.file;
    if (!path) return;
    let live = true;
    void fetchBundleFile(path).then((r) => {
      if (!live) return;
      if (r.ok) {
        setFile({ path, bundle: r.bundle });
        const draft = storage.loadDraft(`file:${path}`);
        const editing = draft?.editing ?? params.mode;
        store.dispatch({ type: "open", bundle: r.bundle, source: { kind: "file", path }, editing, draft: draft?.bundle });
        if (unsetTargets(draft?.bundle ?? r.bundle, editing).length) setAsking(editing);
      } else {
        setNotice(r.reason);
      }
      setOpening(null);
    });
    return () => {
      live = false;
    };
  }, [start, params, store, storage]);

  // ---- persistence (U5 AC 1, 6): the open bundle's draft and the session, on every change ----
  useEffect(() => {
    let last: { key: string; bundle: Bundle; base: Bundle; editing: EditingMode } | null = null;
    const persist = () => {
      const s = store.get();
      const key = sourceKey(s.source);
      if (last && last.key === key && last.bundle === s.bundle && last.base === s.base && last.editing === s.editing) return;
      if (last && last.key !== key) {
        storage.saveDraft(last.key, null); // left it: Save kept the edits or Discard dropped them
        followBundle(s.source); // a reload reopens what is shown, not what the address named at first (foundry-hg9s)
      }
      last = { key, bundle: s.bundle, base: s.base, editing: s.editing };
      storage.saveDraft(key, isDirty(s) ? { bundle: s.bundle, editing: s.editing } : null);
      storage.saveSession({ current: key, editing: s.editing });
    };
    if (!start.file) persist(); // a file being fetched is not open yet: keep what was stored until it is
    return store.subscribe(persist);
  }, [store, storage, start]);

  // ---- closing the tab with unsaved edits asks first (U5 AC 6) ----
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (!isDirty(store.get())) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [store]);

  // ---- actions (stable, so memoised controls re-render only when their value moves) ----
  const actions = useMemo(
    () => ({
      set: (key: string, value: string) => store.dispatch({ type: "set", key, value }),
      reset: (key: string) => store.dispatch({ type: "reset", key }),
    }),
    [store],
  );
  const custom = useMemo(
    () => ({
      set: (key: string, value: string) => store.dispatch({ type: "set-custom", key, value }),
      reset: (key: string) => store.dispatch({ type: "reset-custom", key }),
      remove: (key: string) => store.dispatch({ type: "delete-custom", key }),
    }),
    [store],
  );
  const request = fonts.request;
  const pickFont = useCallback(
    (key: string, text: string): Parsed => {
      const r = fontStackFrom(key, text, store.get().bundle.tokens[key] ?? "");
      if (!r.ok) return r;
      store.dispatch({ type: "set", key, value: r.value });
      request(firstFontFamily(r.value), true);
      return r;
    },
    [store, request],
  );
  const chooseMode = useCallback(
    (m: EditingMode) => {
      const s = store.get();
      if (m === s.editing) return;
      if (unsetTargets(s.bundle, m).length) setAsking(m);
      else store.dispatch({ type: "editing", mode: m });
    },
    [store],
  );
  const toggleSection = useCallback((id: SectionId) => {
    setOpenSections((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }, []);
  const goToSection = (id: SectionId, control?: string) => {
    setRailAt(id);
    setNavigated((n) => n + 1); // a search in the controls clears, so the section shows (foundry-h7r)
    setOpenSections((s) => (s.has(id) ? s : new Set(s).add(id)));
    requestAnimationFrame(() => {
      const el = control ? document.querySelector<HTMLElement>(`.foundry-chrome [data-testid="foundry-control-${control}"]`) : null;
      if (el) {
        el.scrollIntoView({ block: "center" });
        el.querySelector<HTMLInputElement>("input.fc-input")?.focus();
      } else document.getElementById(`fc-sec-${id}`)?.scrollIntoView({ block: "start" });
    });
  };

  // ---- side panels (U6 contrast, U7 rules) ----
  const openContrast = useCallback((focus: string | null = null) => {
    setImporting(null);
    setDrawerOpen(false);
    setPanel({ kind: "contrast", focus, at: Date.now() });
  }, []);
  const toggleContrast = () => (panel?.kind === "contrast" ? setPanel(null) : openContrast(null));
  const toggleRules = () => {
    if (panel?.kind === "rules") return setPanel(null);
    setImporting(null);
    setDrawerOpen(false);
    setPanel({ kind: "rules" });
  };
  /** A contrast row's "show me": the control of a role, or the Behavior section for the states. */
  const goToContrastTarget = (target: string) => {
    if (target === "states") return goToSection("behavior", "interaction");
    const section = CONTROL_BY_KEY.get(target)?.section;
    if (section && section !== "custom") goToSection(section as SectionId, target);
  };
  const showInPreview = useCallback((id: string) => showPreviewSection(id, false), []);

  // ---- bundles: the switcher lists the presets, an opened file and the library ----
  const entries: SwitcherEntry[] = [
    ...PRESET_ENTRIES,
    ...(file ? [{ id: `file:${file.path}`, name: file.bundle.name, kind: "File" }] : []),
    ...saved.map((e) => ({ id: `lib:${e.id}`, name: e.bundle.name, kind: "Library" })),
  ];
  const takenNames = () => [...PRESET_ENTRIES.map((e) => e.name), ...(file ? [file.bundle.name] : []), ...library.list().map((e) => e.bundle.name)];
  /**
   * Open a switcher entry. Unsaved edits stored for it on an earlier visit come back with it, flagged (U5 AC 6;
   * foundry-hg9s: a reload can open another bundle than the one being edited, and picking the edited one then lost
   * its draft). `fresh` opens the saved state instead: the person chose to drop the edits on this same bundle.
   */
  const openEntry = (id: string, fresh = false) => {
    setNotice(null); // a bundle the person picked answers whatever the URL could not
    const stored = fresh ? null : storage.loadDraft(id);
    const back = stored ? { draft: stored.bundle, editing: stored.editing } : {};
    if (id.startsWith("preset:")) {
      const p = id.slice("preset:".length) as PresetName;
      store.dispatch({ type: "open", bundle: presets[p], source: { kind: "preset", preset: p }, ...back });
    } else if (file && id === `file:${file.path}`) {
      store.dispatch({ type: "open", bundle: file.bundle, source: { kind: "file", path: file.path }, ...back });
    } else if (id.startsWith("lib:")) {
      const entry = library.get(id.slice("lib:".length));
      if (entry) store.dispatch({ type: "open", bundle: entry.bundle, source: { kind: "library", id: entry.id }, ...back });
    }
  };
  /** Run `then` now, or after Save · Discard · Cancel when the current bundle has unsaved edits. */
  const guard = (doing: string, then: () => void) => (isDirty(store.get()) ? setPrompt({ doing, then }) : then());
  /** Pick from the switcher. The open bundle again is a no-op, or, with unsaved edits, a reopen that asks first. */
  const pick = (id: string) => {
    const s = store.get();
    const same = id === sourceKey(s.source);
    if (same && !isDirty(s)) return;
    guard(same ? `Reopening ${s.bundle.name}` : `Switching to ${entries.find((e) => e.id === id)?.name ?? "that bundle"}`, () => openEntry(id, same));
  };

  // ---- Save: a library bundle in place; a preset or a file as "<Name> copy" (the original stays) ----
  const save = () => {
    const s = store.get();
    if (s.source.kind === "library") {
      if (!isDirty(s)) {
        say(`${s.bundle.name} has no unsaved edits.`);
        return;
      }
      library.put(s.source.id, s.bundle);
      store.dispatch({ type: "saved" });
      say(`Saved ${s.bundle.name}.`);
      return;
    }
    const was = s.bundle.name;
    const bundle = { ...s.bundle, name: copyName(was, takenNames()) };
    const entry = library.add(bundle);
    store.dispatch({ type: "saved", bundle, source: { kind: "library", id: entry.id } });
    say(`Saved as ${bundle.name}; the ${s.source.kind === "preset" ? "preset" : "file"} ${was} is unchanged.`);
  };

  // ---- the bundle's own actions, beside the switcher (U5 AC 3, 4, 7, 8) ----
  const bundleActions: BundleActions = {
    canRename: source.kind === "library",
    canDelete: source.kind === "library",
    // Read when the switcher's menu opens: the studio itself does not re-render on the dirty flag (U2 AC 3's 100 ms).
    canRevert: () => isDirty(store.get()),
    revert: <RevertButton store={store} name={name} onRevert={() => bundleActions.onRevert()} />,
    onRename: (to) => {
      const s = store.get();
      if (s.source.kind !== "library") return;
      const id = s.source.id;
      // Unique against every other bundle; its own name does not count (U5 AC 7: a name in use gets "(2)").
      const others = [...PRESET_ENTRIES.map((e) => e.name), ...(file ? [file.bundle.name] : []), ...library.list().filter((e) => e.id !== id).map((e) => e.bundle.name)];
      const name = uniqueName(to, others);
      library.rename(id, name);
      store.dispatch({ type: "renamed", name });
      say(name === to ? `Renamed to ${name}.` : `Renamed to ${name}: ${to} is taken.`);
    },
    onRevert: () =>
      setConfirm({
        title: "Revert to saved?",
        body: `The unsaved edits to ${store.get().bundle.name} are dropped; it goes back to how it was last saved.`,
        ok: "Revert",
        then: () => {
          store.dispatch({ type: "revert" });
          say(`Reverted ${store.get().bundle.name} to saved.`);
        },
      }),
    onExport: () => {
      const b = store.get().bundle;
      downloadText(bundleFileName(b), bundleJson(b));
      say(`Exported ${bundleFileName(b)}. Drop it on Import to bring it back.`);
    },
    onDelete: () => {
      const s = store.get();
      if (s.source.kind !== "library") return;
      const id = s.source.id;
      setConfirm({
        title: `Delete ${s.bundle.name}?`,
        body: `${s.bundle.name} is removed from the library${isDirty(s) ? ", unsaved edits included" : ""}. This cannot be undone; Export bundle JSON first to keep a copy. The studio opens Neutral.`,
        ok: "Delete",
        then: () => {
          const gone = store.get().bundle.name;
          library.remove(id);
          store.dispatch({ type: "open", bundle: presets.neutral, source: NEUTRAL });
          say(`Deleted ${gone}. Showing Neutral.`);
        },
      });
    },
  };

  // ---- Import (U3) ----
  const openImport = () => {
    setDrawerOpen(false);
    setPanel(null);
    setImporting({ view: "source" });
  };
  const closeImport = useCallback(() => {
    setImporting(null);
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.foundry-chrome [data-testid="foundry-import"]')?.focus());
  }, []);
  const createBundle = (bundle: Bundle, what: string) => {
    const entry = library.add(bundle);
    setNotice(null);
    store.dispatch({ type: "open", bundle: entry.bundle, source: { kind: "library", id: entry.id } });
    setImporting(null);
    say(`Created ${bundle.name} from ${what}, saved to the library and selected.`);
  };
  const readText = (text: string, src: ImportSource) => {
    const r = readImport(text, src);
    setDrawerOpen(false);
    if (r.kind === "report") setImporting({ view: "report", imported: r, remaps: {} });
    else if (r.kind === "error") setImporting({ view: "error", errors: r.errors, fileName: src.fileName });
    else {
      // A *.foundry.json is a bundle already: no report; a name in use gets "(2)" (U5 AC 9).
      const bundle = { ...r.bundle, name: uniqueName(r.bundle.name, takenNames()) };
      setImporting(null);
      guard(`Creating ${bundle.name}`, () => createBundle(bundle, src.fileName ?? "the pasted bundle"));
    }
  };
  const readFile = (f: File) => void f.text().then((text) => readText(text, { fileName: f.name }));
  const importName = importing?.view === "report" ? importedName(importing.imported.result.bundle.name, takenNames()) : "";
  const confirmImport = () => {
    if (importing?.view !== "report" || !pending) return;
    const bundle = { ...pending, name: importName };
    guard(`Creating ${bundle.name}`, () => createBundle(bundle, importing.imported.source.fileName ?? "the pasted text"));
  };
  const remap = (name: string, role: string) =>
    setImporting((v) => (v?.view === "report" ? { ...v, remaps: { ...v.remaps, [name]: role } } : v));

  // A file dropped anywhere on the studio imports it (and never replaces the page with the file).
  const readFileRef = useRef(readFile);
  readFileRef.current = readFile;
  useEffect(() => {
    const files = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const over = (e: DragEvent) => {
      if (files(e)) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      if (!files(e) || e.defaultPrevented) return;
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f) readFileRef.current(f);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, []);
  // Escape closes the import sheet (the report's Cancel), unless a dialog or a menu took the key, or the key
  // belongs to a field (closing a role menu, leaving the paste box must not drop the import).
  useEffect(() => {
    if (!importing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      closeImport();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [importing, closeImport]);

  // ---- a side panel closes on Escape, unless a dialog, a menu or a field took the key ----
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [panel]);

  // ---- the drawer: Get Code opens and closes it; Escape closes it (U1 AC 1) ----
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      setDrawerOpen(false);
      document.querySelector<HTMLButtonElement>('.foundry-chrome [data-testid="foundry-open-code"]')?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // ---- the search's places (foundry-h7r): the panels, the bundle's actions, the editing mode, the preview's sections ----
  // Stable for the memoised controls; each runs the studio's latest handler.
  const run = useRef<Record<string, () => void>>({});
  const clickChrome = (testId: string) => document.querySelector<HTMLButtonElement>(`.foundry-chrome [data-testid="${testId}"]:not(:disabled)`)?.click();
  run.current = {
    rules: () => {
      if (panel?.kind !== "rules") toggleRules();
    },
    contrast: () => openContrast(null),
    import: openImport,
    code: () => {
      setImporting(null);
      setPanel(null);
      setDrawerOpen(true);
    },
    mode: () => document.querySelector<HTMLElement>('.foundry-chrome [data-testid="foundry-mode-select"] button[aria-pressed="true"]')?.focus(),
    save,
    rename: () => clickChrome("foundry-switcher-rename"),
    revert: () => clickChrome("foundry-revert"),
    export: () => clickChrome("foundry-export-json"),
    delete: () => clickChrome("foundry-switcher-delete"),
    backdrop: () => document.querySelector<HTMLElement>('.foundry-chrome .fc-backdrop-switch button[aria-pressed="true"]')?.focus(),
    chrome: toggleChrome,
  };
  const places = useMemo<SearchPlace[]>(() => {
    const go = (k: string) => () => run.current[k]?.();
    return [
      { id: "rules", label: "Open Rules", words: "rules do's don'ts dos donts do don't rule tier", run: go("rules") },
      { id: "contrast", label: "Open Contrast", words: "contrast wcag ratio failing pairs accessibility", run: go("contrast") },
      { id: "import", label: "Open Import", words: "import design.md designmd upload drop file paste foundry.json", run: go("import") },
      { id: "code", label: "Open Get Code", words: "get code export css theme.css tailwind tokens.json handoff install registry download zip", run: go("code") },
      { id: "mode", label: "Editing mode: Light · Dark · Both", words: "mode editing selector light dark both", run: go("mode") },
      { id: "save", label: "Save", words: "save keep library", run: go("save") },
      { id: "rename", label: "Rename this bundle", words: "rename name bundle", run: go("rename") },
      { id: "revert", label: "Revert to saved", words: "revert discard bundle saved", run: go("revert") },
      { id: "export", label: "Export bundle JSON", words: "export json download bundle foundry.json", run: go("export") },
      { id: "delete", label: "Delete this bundle", words: "delete remove bundle library", run: go("delete") },
      { id: "backdrop", label: "Preview backdrop", words: "backdrop well white black gray grey", run: go("backdrop") },
      { id: "chrome", label: "Chrome light / dark", words: "chrome editor dark light toggle", run: go("chrome") },
      ...PREVIEW_SECTIONS.map((p) => ({
        id: `preview-${p.id}`,
        label: `Show ${p.title} in the preview`,
        words: `preview kitchen sink ${p.id} ${PREVIEW_WORDS[p.id] ?? ""}`,
        run: () => (p.id === "registries" ? requestView("registries") : showPreviewSection(p.id, true)),
      })),
    ];
  }, []);

  const shownName = opening ? "Opening…" : name;
  const kind = opening ? "File" : KIND[source.kind];

  return (
    <ChromeShell
      chrome={chrome}
      backdrop={backdrop}
      drawerOpen={drawerOpen}
      header={
        <Header
          name={shownName}
          kind={kind}
          entries={entries}
          current={opening ? null : sourceKey(source)}
          onPick={pick}
          actions={bundleActions}
          dirtyFlag={<DirtyFlag store={store} />}
          drawerOpen={drawerOpen}
          importOpen={importing !== null}
          onImport={openImport}
          onImportFile={readFile}
          onSave={save}
          onToggleDrawer={() => {
            setImporting(null);
            setDrawerOpen((o) => !o || importing !== null || panel !== null);
            setPanel(null);
          }}
          chrome={chrome}
          onToggleChrome={toggleChrome}
        />
      }
      rail={
        <>
          {SECTION_ORDER.map((id) => (
            <button key={id} type="button" className="fc-rail__item" aria-label={SECTION_TITLES[id]} title={SECTION_TITLES[id]} aria-current={railAt === id ? "true" : undefined} onClick={() => goToSection(id)}>
              <Icon name={RAIL_ICON[id]} />
              <span className="fc-rail__label" aria-hidden="true">
                {RAIL_LABEL[id]}
              </span>
            </button>
          ))}
          <span className="fc-rail__spacer" />
          <button
            type="button"
            className="fc-rail__item"
            data-testid="foundry-rules-open"
            aria-label="Rules: Do's and Don'ts"
            title="Rules: Do's and Don'ts"
            aria-expanded={panel?.kind === "rules"}
            aria-controls="fc-sheet"
            aria-current={panel?.kind === "rules" ? "true" : undefined}
            onClick={toggleRules}
          >
            <Icon name="rules" />
            <span className="fc-rail__label" aria-hidden="true">
              Rules
            </span>
          </button>
        </>
      }
      controls={
        opening ? (
          <p className="fc-controls__opening fc-overline">Opening the bundle…</p>
        ) : (
          <ControlsPanel
            store={store}
            open={openSections}
            onToggle={toggleSection}
            onEditing={chooseMode}
            actions={actions}
            custom={custom}
            pickFont={pickFont}
            fontStatus={fonts.status}
            onContrast={openContrast}
            onShowInPreview={showInPreview}
            places={places}
            navigated={navigated}
          />
        )
      }
      wellBar={<WellBar name={pending ? `Import preview · ${importName}` : shownName} backdrop={backdrop} onBackdrop={setBackdrop} view={view} onView={showView} />}
      wellNav={opening ? null : <PreviewNav view={view} onView={showView} />}
      notice={
        notice && (
          <div className="fc-notice" role="status" data-testid="foundry-notice">
            <Flag tone="warning" small icon="warning">
              Notice
            </Flag>
            <span className="fc-notice__text">{notice}</span>
            <ChromeButton size="icon" quiet icon="close" aria-label="Dismiss the notice" title="Dismiss" onClick={() => setNotice(null)} />
          </div>
        )
      }
      well={opening ? <p className="fc-well__opening fc-overline">Opening {opening}…</p> : <Panes store={store} failed={fonts.failed} override={pending} view={view} />}
      drawer={<CodeDrawer store={store} onClose={() => setDrawerOpen(false)} onStatus={say} />}
      sheet={
        importing ? (
          <ImportPanel
            state={importing}
            targetName={importName}
            currentName={name}
            onRead={readText}
            onRemap={remap}
            onConfirm={confirmImport}
            onCancel={closeImport}
          />
        ) : panel?.kind === "contrast" ? (
          <ContrastPanel store={store} focus={panel.focus} focusAt={panel.at} onClose={() => setPanel(null)} onGoTo={goToContrastTarget} />
        ) : panel?.kind === "rules" ? (
          <RulesPanel store={store} onClose={() => setPanel(null)} confirm={setConfirm} />
        ) : null
      }
      sheetLabel={importing ? "Import" : panel?.kind === "contrast" ? "Contrast" : panel?.kind === "rules" ? "Rules" : undefined}
      footer={<Footer store={store} name={shownName} status={status} contrastOpen={panel?.kind === "contrast"} onContrast={toggleContrast} />}
      overlays={
        <>
          {asking && <DesignConfirm store={store} mode={asking} onDone={() => setAsking(null)} />}
          {confirm && (
            <ChromeDialog
              testId="foundry-confirm"
              title={confirm.title}
              onCancel={() => setConfirm(null)}
              actions={[
                { label: "Cancel", testId: "foundry-confirm-cancel", onClick: () => setConfirm(null), initial: true },
                {
                  label: confirm.ok,
                  testId: "foundry-confirm-ok",
                  primary: true,
                  onClick: () => {
                    setConfirm(null);
                    confirm.then();
                  },
                },
              ]}
            >
              <p>{confirm.body}</p>
            </ChromeDialog>
          )}
          {prompt && (
            <ChromeDialog
              testId="foundry-dirty-prompt"
              title="Save your edits first?"
              onCancel={() => setPrompt(null)}
              actions={[
                { label: "Cancel", testId: "foundry-prompt-cancel", onClick: () => setPrompt(null), initial: true },
                {
                  label: "Discard",
                  testId: "foundry-prompt-discard",
                  onClick: () => {
                    setPrompt(null);
                    prompt.then();
                  },
                },
                {
                  label: "Save",
                  testId: "foundry-prompt-save",
                  primary: true,
                  onClick: () => {
                    setPrompt(null);
                    save();
                    prompt.then();
                  },
                },
              ]}
            >
              <p>
                {name} has edits that are not saved. {prompt.doing} leaves it:{" "}
                {source.kind === "library" ? "Save keeps the edits in it" : `Save keeps them as ${copyName(name, takenNames())}`}, Discard drops them, Cancel
                stays here.
              </p>
            </ChromeDialog>
          )}
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------------------------------
// Parts that subscribe to the bundle
// ---------------------------------------------------------------------------------------------------

/** Revert to saved (U5 AC 8), beside the switcher: enabled while there are unsaved edits. */
function RevertButton({ store, name, onRevert }: { store: EditorStore; name: string; onRevert: () => void }) {
  const dirty = useEditor(store, selectDirty);
  return (
    <ChromeButton
      size="icon"
      quiet
      icon="reset"
      testId="foundry-revert"
      aria-label={`Revert ${name} to saved`}
      title={dirty ? "Revert to saved: drop the unsaved edits" : "Nothing to revert: no unsaved edits"}
      disabled={!dirty}
      onClick={onRevert}
    />
  );
}

/** The orange unsaved flag in the header (U2 AC 7): shown while the bundle differs from the one opened. */
function DirtyFlag({ store }: { store: EditorStore }) {
  const dirty = useEditor(store, selectDirty);
  return dirty ? (
    <Flag tone="dirty" testId="foundry-dirty">
      Unsaved
    </Flag>
  ) : null;
}

/** The well's views (decision 20): the kitchen sink, and the Registries gallery beside it. */
const VIEWS: readonly { value: PreviewView; label: string }[] = [
  { value: "sink", label: "Kitchen sink" },
  { value: "registries", label: "Registries" },
];

function WellBar({ name, backdrop, onBackdrop, view, onView }: { name: string; backdrop: Backdrop; onBackdrop: (b: Backdrop) => void; view: PreviewView; onView: (v: PreviewView) => void }) {
  return (
    <>
      <div className="fc-well__title">
        <h2 className="fc-panel-title">Preview</h2>
        <span className="fc-overline">{name}</span>
      </div>
      <Segmented
        label="Preview view"
        value={view}
        testId="foundry-view-switch"
        onChoose={(v) => onView(v as PreviewView)}
        options={VIEWS.map((v) => ({ value: v.value, testId: `foundry-view-${v.value}`, label: v.label }))}
      />
      <Segmented
        label="Preview backdrop"
        value={backdrop}
        className="fc-backdrop-switch"
        onChoose={(b) => onBackdrop(b as Backdrop)}
        options={BACKDROPS.map((b) => ({
          value: b,
          testId: `foundry-backdrop-${b}`,
          label: (
            <>
              <span className={`fc-swatch-chip fc-swatch-chip--${b}`} aria-hidden="true" />
              {b}
            </>
          ),
        }))}
      />
    </>
  );
}

/** Words the search finds a preview section by, beyond its name. */
const PREVIEW_WORDS: Readonly<Record<string, string>> = {
  actions: "buttons chips states hover",
  forms: "input field checkbox radio switch slider select textarea",
  status: "alert badge chip success warning destructive info",
  surfaces: "card ladder canvas panel elevation shadow",
  navigation: "tabs list nav menu items",
  overlays: "dialog tooltip dropdown popover",
  data: "chart table avatar progress",
  type: "specimen typography heading font",
  registries: "origin kibo tremor assistant chat thread",
  pages: "dashboard article auth pricing empty rail sidebar page header",
};

/**
 * The preview's own navigation (foundry-h7r, foundry-clx): one button per kitchen-sink section. It brings that section
 * to the top of the well and moves focus to its heading, so the next Tab is its first control. From a fresh page: Tab
 * (Skip to preview), Enter, Tab (Forms), Enter, Tab, and the preview's first input has focus — three Tabs.
 */
function PreviewNav({ view, onView }: { view: PreviewView; onView: (v: PreviewView) => void }) {
  if (view === "registries") {
    // The gallery's sources, and the way back to the sink.
    return (
      <nav className="fc-well__sections" aria-label="Preview sections">
        <span className="fc-overline fc-well__sections-label" aria-hidden="true">
          Go to
        </span>
        <button type="button" className="fc-linkbtn fc-well__section" data-skip-target="" onClick={() => onView("sink")}>
          Kitchen sink
        </button>
        {gallerySourceRefs().map((s) => (
          <button key={s.id} type="button" className="fc-linkbtn fc-well__section" onClick={() => showInPreview(`foundry-gallery-${s.id}`, true)}>
            {s.title}
          </button>
        ))}
      </nav>
    );
  }
  return (
    <nav className="fc-well__sections" aria-label="Preview sections">
      <span className="fc-overline fc-well__sections-label" aria-hidden="true">
        Go to
      </span>
      {PREVIEW_SECTIONS.map((p, i) => (
        // "Skip to preview" lands on the first of these (data-skip-target): one Tab on is Forms. Registries opens the
        // gallery (decision 20).
        <button
          key={p.id}
          type="button"
          className="fc-linkbtn fc-well__section"
          data-skip-target={i === 0 ? "" : undefined}
          onClick={() => (p.id === "registries" ? onView("registries") : showPreviewSection(p.id, true))}
        >
          {p.title}
        </button>
      ))}
    </nav>
  );
}

/** The two preview panes (K3), light and dark, captioned with which one an edit reaches. */
const Panes = memo(function Panes({ store, failed, override, view }: { store: EditorStore; failed: ReadonlySet<string>; override?: Bundle | null; view: PreviewView }) {
  const stored = useEditor(store, selectBundle);
  const bundle = override ?? stored;
  const editing = useEditor(store, selectEditing);
  const preview = useMemo(() => withFailedFontsDropped(bundle, failed), [bundle, failed]);
  return (
    <>
      {(["light", "dark"] as const).map((mode) => {
        const src = sourceMode(bundle, mode);
        return (
          <div key={mode} className="fc-well__pane" role="region" aria-label={`${mode === "light" ? "Light" : "Dark"} preview`}>
            <p className="fc-well__caption">
              <span className="fc-overline">{src !== mode ? `${mode} · unset (copy of ${src})` : mode}</span>
              {(editing === "both" || editing === mode) && <span className="fc-well__editing">Editing</span>}
            </p>
            <PreviewPane bundle={preview} mode={mode} view={view} />
          </div>
        );
      })}
    </>
  );
});

/** The status footer: bundle, editing mode, a status line, the contrast summary (a button: the panel) and the source. */
function Footer({ store, name, status, contrastOpen, onContrast }: { store: EditorStore; name: string; status: string | null; contrastOpen: boolean; onContrast: () => void }) {
  const bundle = useEditor(store, selectBundle);
  const editing = useEditor(store, selectEditing);
  const source = useEditor(store, selectSource);
  const contrast = contrastSummary(bundle);
  const n = contrast.failing;
  return (
    <>
      <div className="fc-footer__item fc-overline">
        Bundle <span className="fc-value">{name}</span>
      </div>
      <div className="fc-footer__item fc-overline">
        Editing <span className="fc-value">{editing}</span>
      </div>
      <div className="fc-footer__item fc-footer__status" role="status" aria-live="polite">
        {status && <span className="fc-value">{status}</span>}
      </div>
      <span className="fc-footer__spacer" />
      <div className="fc-footer__item fc-footer__item--end">
        {/* E5's report: the number is failing colour pairs (a state painting a failing role pair's colours counts once). */}
        <button
          type="button"
          className="fc-footer__contrast"
          data-testid="foundry-contrast-summary"
          aria-expanded={contrastOpen}
          aria-controls="fc-sheet"
          aria-label={`${n} colour ${n === 1 ? "pair" : "pairs"} failing contrast. ${contrastOpen ? "Close" : "Open"} the contrast panel.`}
          title={`${n} colour ${n === 1 ? "pair fails" : "pairs fail"}, in ${contrast.failingRows} of ${contrast.checked} checked rows${contrast.skipped.length ? ` · ${contrast.skipped.join(", ")} unset, not checked` : ""}`}
          onClick={onContrast}
        >
          {n ? (
            <Flag tone="warning" icon="warning">
              {n} {n === 1 ? "pair" : "pairs"} failing
            </Flag>
          ) : (
            <span className="fc-overline">Contrast · 0 failing</span>
          )}
        </button>
      </div>
      {/* Where the bundle comes from, worded as a place (foundry-f0a): never "Saved" beside unsaved edits. */}
      <div className="fc-footer__item fc-footer__item--end fc-overline">
        Source{" "}
        <span className="fc-value fc-footer__source">{source.kind === "file" ? `file ${source.path}` : source.kind === "preset" ? `preset ${source.preset}` : "library"}</span>
      </div>
    </>
  );
}

/** Asks before an unset mode is edited (R2, U2 AC 9); confirming designs it from the copy on screen. */
function DesignConfirm({ store, mode, onDone }: { store: EditorStore; mode: EditingMode; onDone: () => void }) {
  const bundle = useEditor(store, selectBundle);
  const text = designConfirmText(bundle, unsetTargets(bundle, mode));
  return (
    <ChromeDialog
      testId="foundry-confirm"
      title={text.title}
      onCancel={onDone}
      actions={[
        { label: "Cancel", testId: "foundry-confirm-cancel", onClick: onDone, initial: true },
        {
          label: text.ok,
          testId: "foundry-confirm-ok",
          primary: true,
          onClick: () => {
            store.dispatch({ type: "editing", mode });
            onDone();
          },
        },
      ]}
    >
      <p>{text.body}</p>
    </ChromeDialog>
  );
}
