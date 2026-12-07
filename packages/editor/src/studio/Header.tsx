// The header band (U1, foundry-qmm; DESIGN.md § Layout): wordmark, bundle switcher, the bundle's own actions (U5:
// rename, revert to saved, export bundle JSON, delete), the unsaved flag, Import, Save, Get Code and the chrome's
// light/dark toggle. Black in both chrome modes. The bundle actions sit beside the switcher, always in reach; the
// ones that do not apply are disabled with a title that says why (a preset cannot be renamed or deleted; there is
// nothing to revert without edits).
//
// Finding them by name (foundry-h7r): the switcher's menu lists the same four actions with their words under "This
// bundle" (Rename…, Revert to saved, Export bundle JSON, Delete…), so "rename it from the switcher" is literally so.
// The kind beside the name says where the bundle lives (Preset, File, Library), never "Saved" (foundry-f0a).
// At 1024 nothing is cut (foundry-cw0): the wordmark keeps its F mark only, and a long bundle name gives way first.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChromeButton } from "../chrome/parts";
import { Icon } from "../chrome/icons";
import { restartFocusOrder, type ChromeMode } from "../chrome/ChromeShell";
import { fileDropTarget } from "./ImportPanel";

export interface SwitcherEntry {
  id: string;
  name: string;
  /** "Preset", "File" or "Library". */
  kind: string;
}

/** What the bundle actions can do now, and do. */
export interface BundleActions {
  canRename: boolean;
  canDelete: boolean;
  /** Whether there are unsaved edits to drop (the switcher menu's Revert to saved), asked when the menu opens. */
  canRevert: () => boolean;
  /** Revert is enabled while there are unsaved edits: a component that subscribes to the dirty flag itself. */
  revert: ReactNode;
  /** Commit a new name (the studio makes it unique). */
  onRename: (name: string) => void;
  onRevert: () => void;
  onExport: () => void;
  onDelete: () => void;
}

export interface HeaderProps {
  name: string;
  kind: string;
  entries: SwitcherEntry[];
  current: string | null;
  onPick: (id: string) => void;
  actions: BundleActions;
  /** The unsaved flag (it subscribes to the store itself). */
  dirtyFlag: ReactNode;
  drawerOpen: boolean;
  /** The import panel is open. */
  importOpen: boolean;
  onImport: () => void;
  /** A file dropped on Import (the drop target, CONTRACT § Studio → Import). */
  onImportFile: (file: File) => void;
  onSave: () => void;
  onToggleDrawer: () => void;
  chrome: ChromeMode;
  onToggleChrome: () => void;
}

export function Header({ name, kind, entries, current, onPick, actions, dirtyFlag, drawerOpen, importOpen, onImport, onImportFile, onSave, onToggleDrawer, chrome, onToggleChrome }: HeaderProps) {
  const next = chrome === "light" ? "dark" : "light";
  const [over, setOver] = useState(false);
  const [renaming, setRenaming] = useState(false);
  return (
    <>
      <div className="fc-brand" data-testid="foundry-wordmark">
        <span className="fc-brand__mark" aria-hidden="true">
          <span className="fc-brand__glyph">F</span>
        </span>
        <span className="fc-wordmark-text">Foundry</span>
      </div>
      <span className="fc-header__divider" aria-hidden="true" />
      {renaming ? (
        <RenameField
          name={name}
          onDone={(to) => {
            setRenaming(false);
            if (to !== null && to.trim() && to.trim() !== name) actions.onRename(to.trim());
          }}
        />
      ) : (
        <Switcher name={name} kind={kind} entries={entries} current={current} onPick={onPick} actions={actions} onRename={() => setRenaming(true)} />
      )}
      <div className="fc-bundle-actions" role="group" aria-label="This bundle">
        <ChromeButton
          size="icon"
          quiet
          icon="pencil"
          testId="foundry-switcher-rename"
          aria-label={`Rename ${name}`}
          title={actions.canRename ? "Rename" : "A preset keeps its name: Save makes a copy you can rename"}
          disabled={!actions.canRename || renaming}
          onClick={() => setRenaming(true)}
        />
        {actions.revert}
        <ChromeButton
          size="icon"
          quiet
          icon="download"
          testId="foundry-export-json"
          aria-label={`Export ${name} as bundle JSON`}
          title="Export bundle JSON (*.foundry.json)"
          onClick={actions.onExport}
        />
        <ChromeButton
          size="icon"
          quiet
          icon="trash"
          testId="foundry-switcher-delete"
          aria-label={`Delete ${name}`}
          title={actions.canDelete ? "Delete from the library" : "Presets cannot be deleted"}
          disabled={!actions.canDelete}
          onClick={actions.onDelete}
        />
      </div>
      {dirtyFlag}
      <span className="fc-header__spacer" />
      <div className="fc-header__group">
        <ChromeButton
          icon="import"
          testId="foundry-import"
          className={over ? "fc-drop-over" : undefined}
          aria-expanded={importOpen}
          aria-controls="fc-sheet"
          title="Import a DESIGN.md or *.foundry.json: click, or drop the file here"
          onClick={onImport}
          {...fileDropTarget(onImportFile, setOver)}
        >
          Import
        </ChromeButton>
        <ChromeButton variant="primary" icon="save" testId="foundry-save" onClick={onSave}>
          Save
        </ChromeButton>
        <ChromeButton icon="code" testId="foundry-open-code" aria-pressed={drawerOpen} aria-expanded={drawerOpen} aria-controls="fc-drawer" onClick={onToggleDrawer}>
          Get code
        </ChromeButton>
      </div>
      <span className="fc-header__divider" aria-hidden="true" />
      <ChromeButton icon="contrast" testId="foundry-chrome-toggle" aria-label={`Chrome: ${chrome}. Switch to ${next}.`} title={`Switch the chrome to ${next}`} onClick={onToggleChrome}>
        {chrome}
      </ChromeButton>
    </>
  );
}

/**
 * The bundle switcher: the current bundle's name; its menu holds the presets, any opened file and the library, then
 * this bundle's actions by name.
 */
function Switcher({ name, kind, entries, current, onPick, actions, onRename }: Pick<HeaderProps, "name" | "kind" | "entries" | "current" | "onPick" | "actions"> & { onRename: () => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    (wrap.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]') ?? wrap.current?.querySelector<HTMLButtonElement>('[role="option"]'))?.focus();
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const canRevert = open && actions.canRevert();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(wrap.current?.querySelectorAll<HTMLButtonElement>('[role="option"], .fc-menu__action:not(:disabled)') ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div className="fc-switcher-wrap" ref={wrap} onKeyDown={open ? onKey : undefined}>
      <ChromeButton
        ref={button}
        testId="foundry-switcher"
        className="fc-switcher"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Bundle: ${name} (${kind}). Choose another.`}
        onClick={() => setOpen((o) => !o)}
      >
        {/* The button's text is the bundle's name alone (CONTRACT § Switcher); the kind is drawn by CSS. */}
        <span className="fc-switcher__name">
          <span className="fc-switcher__text">{name}</span>
          <span className="fc-switcher__kind" data-kind={kind} aria-hidden="true" />
        </span>
        <Icon name="chevron-down" size={16} />
      </ChromeButton>
      {open && (
        <div className="fc-menu" data-testid="foundry-switcher-list">
          <div role="listbox" aria-label="Bundles" className="fc-menu__list">
            {entries.map((e) => (
              <button
                key={e.id}
                type="button"
                role="option"
                className="fc-menu__item"
                aria-selected={e.id === current}
                onClick={(ev) => {
                  setOpen(false);
                  // A keyboard pick (Enter, Space: detail 0) returns focus to the switcher; a pointer pick starts the
                  // keyboard order again at the top, as a new page would (foundry-clx).
                  if (ev.detail === 0) button.current?.focus();
                  else restartFocusOrder();
                  // The studio decides: the current bundle again is a no-op, or (with unsaved edits) a reopen that asks first.
                  onPick(e.id);
                }}
              >
                <span className="fc-menu__name">{e.name}</span>
                <span className="fc-menu__kind">{e.kind}</span>
              </button>
            ))}
          </div>
          <div className="fc-menu__group" role="group" aria-labelledby="fc-menu-this">
            <p className="fc-menu__heading fc-overline" id="fc-menu-this">
              This bundle
            </p>
            {(
              [
                ["Rename…", "pencil", actions.canRename, actions.canRename ? `Rename ${name}` : "A preset keeps its name: Save makes a copy you can rename", onRename],
                ["Revert to saved", "reset", canRevert, canRevert ? "Drop the unsaved edits" : "Nothing to revert: no unsaved edits", actions.onRevert],
                ["Export bundle JSON", "download", true, "Download this bundle as *.foundry.json", actions.onExport],
                ["Delete…", "trash", actions.canDelete, actions.canDelete ? "Delete from the library" : "Presets cannot be deleted", actions.onDelete],
              ] as const
            ).map(([label, icon, can, title, act]) => (
              <button
                key={label}
                type="button"
                className="fc-menu__item fc-menu__action"
                disabled={!can}
                title={title}
                onClick={() => {
                  setOpen(false);
                  button.current?.focus();
                  act();
                }}
              >
                <Icon name={icon} size={16} />
                <span className="fc-menu__name">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** The bundle's name as a field (rename, U5 AC 7): Enter keeps it, Escape drops it, leaving the field keeps it. */
function RenameField({ name, onDone }: { name: string; onDone: (name: string | null) => void }) {
  const [text, setText] = useState(name);
  const done = useRef(false);
  const finish = (to: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(to);
  };
  return (
    <input
      autoFocus
      className="fc-input fc-rename"
      data-testid="foundry-rename-input"
      aria-label={`New name for ${name}`}
      value={text}
      spellCheck={false}
      autoComplete="off"
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
          e.preventDefault();
          finish(text);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(null);
        }
      }}
      onBlur={() => finish(text)}
    />
  );
}
