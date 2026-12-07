// Get Code (U4, foundry-19l; PRD R16): the drawer's tabs, Copy and Download bundle, in the layout of the G1
// chrome render — head (title, bundle, close), seven tabs, the meta line (path · format), the code, the actions.
// Every tab is the engine's export for the bundle being edited (./code-tabs); Copy writes the shown text to the
// clipboard; Download bundle zips the whole `design/` folder (exportFiles + exportRegistry, ./zip). While dark
// is unset every tab carries the unset note (U4 AC 6).
//
// Edits reach the open tab through a deferred copy of the bundle: the preview repaints first, then the drawer
// re-renders only the tab on screen. The registry export (the slow one) runs only for the Registry tab and the
// download.
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { bundleSlug, exportRegistry, type Bundle } from "@foundry/engine";
import { ChromeButton, Flag } from "../chrome/parts";
import { CODE_TABS, REGISTRY_OVERVIEW, UNSET_NOTE, bundleFiles, darkUnset, once, registryFiles, tabText, type CodeTabId } from "./code-tabs";
import type { EditorState, EditorStore } from "./store";
import { useEditor } from "./use-editor";
import { zipFiles } from "./zip";

const selectBundle = (s: EditorState) => s.bundle;

/** Bold keys (`name:`, `--var:`, `"key":`), the way the G1 render shows DESIGN.md. Inline only, so the text is unchanged. */
const KEY = /^(\s*)((?:--)?[\w$.-]+|"[^"\n]+")(:)/;
const HIGHLIGHT_LIMIT = 250_000;

function highlight(text: string): ReactNode[] {
  if (text.length > HIGHLIGHT_LIMIT) return [text];
  const out: ReactNode[] = [];
  let plain = "";
  text.split("\n").forEach((line, i) => {
    if (i) plain += "\n";
    const m = KEY.exec(line);
    if (!m) {
      plain += line;
      return;
    }
    out.push(plain + m[1]);
    out.push(
      <span className="fc-code__key" key={i}>
        {m[2]}
      </span>,
    );
    plain = line.slice(m[1]!.length + m[2]!.length);
  });
  out.push(plain);
  return out;
}

/** Lines in a file; a final newline ends the last line rather than starting another. */
const lineCount = (text: string) => (text.endsWith("\n") ? text.split("\n").length - 1 : text.split("\n").length);

/** The code: a line-number gutter beside the text, so the text element holds exactly the file (innerText, selection, copy). */
const CodeView = memo(function CodeView({ text, label }: { text: string; label: string }) {
  const count = lineCount(text);
  const gutter = useMemo(() => Array.from({ length: Math.max(1, count) }, (_, i) => i + 1).join("\n"), [count]);
  const body = useMemo(() => highlight(text), [text]);
  const frame = useRef<HTMLDivElement>(null);
  // A new file starts at its top.
  useEffect(() => {
    frame.current?.scrollTo({ top: 0, left: 0 });
  }, [label]);
  return (
    <div className="fc-code fc-code--live" ref={frame} tabIndex={0} role="region" aria-label={`${label}, ${count} lines`}>
      <pre className="fc-code__gutter" aria-hidden="true">
        {gutter}
      </pre>
      <pre className="fc-code__text" data-testid="foundry-code-content">
        <code>{body}</code>
      </pre>
    </div>
  );
});

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // No clipboard permission (or an insecure context): the selection path browsers still honour on a click.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

function download(name: string, bytes: Uint8Array) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/zip" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export interface CodeDrawerProps {
  store: EditorStore;
  onClose: () => void;
  /** A line for the status footer ("Copied …", "Downloaded …"). */
  onStatus?: (message: string) => void;
}

export function CodeDrawer({ store, onClose, onStatus }: CodeDrawerProps) {
  const live = useEditor(store, selectBundle);
  const bundle: Bundle = useDeferredValue(live);
  const [tab, setTab] = useState<CodeTabId>("designmd");
  const [item, setItem] = useState<string>(REGISTRY_OVERVIEW);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const registry = useMemo(() => once(() => exportRegistry(bundle)), [bundle]);
  const text = useMemo(() => tabText(tab, bundle, registry, item), [tab, bundle, registry, item]);
  const current = CODE_TABS.find((t) => t.id === tab)!;
  const path = tab === "registry" && item ? item : current.path;
  const unset = darkUnset(bundle);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const choose = (id: CodeTabId, focus = false) => {
    setTab(id);
    setCopied(false);
    if (focus) tabRefs.current[id]?.focus();
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = CODE_TABS.findIndex((t) => t.id === tab);
    const to =
      e.key === "ArrowRight" ? (i + 1) % CODE_TABS.length
      : e.key === "ArrowLeft" ? (i - 1 + CODE_TABS.length) % CODE_TABS.length
      : e.key === "Home" ? 0
      : e.key === "End" ? CODE_TABS.length - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    choose(CODE_TABS[to]!.id, true);
  };

  const copy = useCallback(async () => {
    const ok = await writeClipboard(text);
    setCopied(ok);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
    const what = tab === "registry" && item ? item : tab === "install" ? "the install list" : current.path;
    onStatus?.(ok ? `Copied ${what} (${lineCount(text)} lines).` : "Copy failed: the browser refused the clipboard. Select the code and copy it by hand.");
  }, [text, tab, item, current, onStatus]);

  const downloadBundle = useCallback(() => {
    const b = store.get().bundle; // what is on screen now, not the deferred copy
    const files = bundleFiles(b);
    const name = `${bundleSlug(String(b.name ?? ""))}-design.zip`;
    download(name, zipFiles(files));
    onStatus?.(`Downloaded ${name}: ${Object.keys(files).length} files in design/.`);
  }, [store, onStatus]);

  return (
    <>
      <div className="fc-drawer__head">
        <div className="fc-drawer__title">
          <h2 className="fc-panel-title">Get code</h2>
          <span className="fc-overline">{live.name}</span>
        </div>
        <ChromeButton size="icon" quiet icon="close" aria-label="Close Get Code" title="Close (Esc)" onClick={onClose} />
      </div>
      <div className="fc-tabs" role="tablist" aria-label="Export format" onKeyDown={onTabKey}>
        {CODE_TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`fc-code-tab-${t.id}`}
            className="fc-tab"
            aria-selected={t.id === tab}
            aria-controls="fc-code-panel"
            tabIndex={t.id === tab ? 0 : -1}
            data-testid={`foundry-code-${t.id}`}
            onClick={() => choose(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="fc-drawer__body" role="tabpanel" id="fc-code-panel" aria-labelledby={`fc-code-tab-${tab}`}>
        {unset && (
          <p className="fc-drawer__unset" role="note" data-testid="foundry-unset-note">
            <Flag tone="warning" small icon="warning">
              Dark unset
            </Flag>
            <span>{UNSET_NOTE}</span>
          </p>
        )}
        <div className="fc-drawer__meta">
          <span className="fc-value fc-drawer__path">{path}</span>
          {tab === "registry" ? (
            <select
              className="fc-input fc-drawer__pick"
              aria-label="Registry file to show"
              data-testid="foundry-code-registry-item"
              value={item}
              onChange={(e) => {
                setItem(e.target.value);
                setCopied(false);
              }}
            >
              <option value={REGISTRY_OVERVIEW}>Overview</option>
              {registryFiles(registry()).map((p) => (
                <option key={p} value={p}>
                  {p.slice(p.lastIndexOf("/") + 1)}
                </option>
              ))}
            </select>
          ) : (
            <span className="fc-overline">{current.kind}</span>
          )}
        </div>
        <CodeView text={text} label={path} />
      </div>
      <div className="fc-drawer__actions">
        <ChromeButton icon="copy" testId="foundry-code-copy" onClick={() => void copy()} aria-label={`Copy ${path}`}>
          {copied ? "Copied" : "Copy"}
        </ChromeButton>
        <ChromeButton variant="primary" icon="download" testId="foundry-download-bundle" onClick={downloadBundle} title="design/ as a zip: the export set and the registry">
          Download bundle
        </ChromeButton>
      </div>
    </>
  );
}
