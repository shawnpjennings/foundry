// The import panel (U3, foundry-cxu): a side sheet in the drawer's column. Non-modal, so the preview beside it
// shows the bundle the report would create and a remap is seen there at once (W-U3), and the header stays live.
//
//   source  — drop a DESIGN.md or *.foundry.json, choose one (`foundry-import-file`) or paste text
//             (`foundry-import-paste` + `foundry-import-submit`); an import that fails shows `foundry-import-error`
//             above the form and creates nothing.
//   report  — `foundry-import-report`: what the bundle will be called, the colours that need a role (each with a
//             role chooser, `foundry-remap-<name>`), undefined references (`foundry-report-undefined`), warnings
//             (`foundry-report-warnings`), rules (`foundry-report-rules`), what mapped; Cancel · Create bundle.
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode, type Ref } from "react";
import { ROLE_BY_KEY } from "@foundry/engine";
import { ChromeButton, Flag, Swatch } from "../chrome/parts";
import { roleOptions, unstatedRoles, type ImportSource, type Imported, type Remaps } from "./import-flow";

export type ImportView =
  | { view: "source" }
  | { view: "error"; errors: string[]; fileName: string | null }
  | { view: "report"; imported: Extract<Imported, { kind: "report" }>; remaps: Remaps };

export interface ImportPanelProps {
  state: ImportView;
  /** The name the confirmed bundle gets (the H1, suffixed "(imported)" when taken). */
  targetName: string;
  /** The bundle that stays selected when nothing is created. */
  currentName: string;
  onRead: (text: string, source: ImportSource) => void;
  onRemap: (name: string, role: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Drag-and-drop handlers for a file target: the first dropped file is read as text. */
export function fileDropTarget(onFile: (file: File) => void, onOver?: (over: boolean) => void) {
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
  return {
    onDragEnter: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      onOver?.(true);
    },
    onDragOver: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: () => onOver?.(false),
    onDrop: (e: DragEvent) => {
      const file = e.dataTransfer?.files?.[0];
      onOver?.(false);
      if (!file) return;
      e.preventDefault();
      e.stopPropagation();
      onFile(file);
    },
  };
}

export function ImportPanel(props: ImportPanelProps) {
  const { state, onCancel } = props;
  const headRef = useRef<HTMLDivElement>(null);
  // Focus follows the view: the form's first control, or the report's heading.
  useEffect(() => {
    const root = headRef.current?.closest(".fc-import");
    const target = state.view === "report" ? root?.querySelector<HTMLElement>(".fc-import__title") : root?.querySelector<HTMLElement>("[data-autofocus]");
    // preventScroll: the sheet may still be sliding in; focusing it must not scroll the chrome sideways (foundry-d63).
    target?.focus({ preventScroll: true });
  }, [state.view]);
  return state.view === "report" ? (
    <ReportView {...props} state={state} headRef={headRef} />
  ) : (
    <SourceView {...props} error={state.view === "error" ? state : null} headRef={headRef} onCancel={onCancel} />
  );
}

function Head({ title, sub, onClose, headRef, closeLabel }: { title: string; sub: ReactNode; onClose: () => void; headRef: Ref<HTMLDivElement>; closeLabel: string }) {
  return (
    <div className="fc-drawer__head" ref={headRef}>
      <div className="fc-drawer__title">
        <h2 className="fc-panel-title fc-import__title" id="fc-import-title" tabIndex={-1}>
          {title}
        </h2>
        <span className="fc-overline fc-import__sub">{sub}</span>
      </div>
      <ChromeButton size="icon" quiet icon="close" aria-label={closeLabel} title={`${closeLabel} (Esc)`} onClick={onClose} />
    </div>
  );
}

function SourceView({
  error, currentName, onRead, onCancel, headRef,
}: ImportPanelProps & { error: Extract<ImportView, { view: "error" }> | null; headRef: Ref<HTMLDivElement> }) {
  const [paste, setPaste] = useState("");
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const readFile = (file: File) => void file.text().then((text) => onRead(text, { fileName: file.name }));
  const drop = fileDropTarget(readFile, setOver);
  return (
    <div className="fc-import" role="region" aria-labelledby="fc-import-title">
      <Head title="Import" sub="DESIGN.md or *.foundry.json" onClose={onCancel} headRef={headRef} closeLabel="Close Import" />
      <div className="fc-import__body">
        {error && (
          <div className="fc-import__error" role="alert" data-testid="foundry-import-error">
            <Flag tone="warning" small icon="warning">
              Not imported
            </Flag>
            <p className="fc-import__error-lede">
              {error.fileName ? <span className="fc-value">{error.fileName}</span> : "The pasted text"} did not import. Nothing was created;{" "}
              {currentName} is still selected.
            </p>
            <ul className="fc-import__list">
              {error.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="fc-import__drop" data-over={over || undefined} {...drop}>
          <p className="fc-import__drop-text">Drop a DESIGN.md or a *.foundry.json here, or on Import in the header.</p>
          <ChromeButton icon="import" data-autofocus="" onClick={() => fileRef.current?.click()}>
            Choose file
          </ChromeButton>
          <input
            ref={fileRef}
            type="file"
            className="fc-visually-hidden"
            data-testid="foundry-import-file"
            accept=".md,.markdown,.txt,.json,text/markdown,text/plain,application/json"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) readFile(file);
            }}
          />
        </div>
        <label className="fc-overline" htmlFor="fc-import-paste">
          Or paste DESIGN.md text
        </label>
        <textarea
          id="fc-import-paste"
          className="fc-input fc-import__paste"
          data-testid="foundry-import-paste"
          value={paste}
          spellCheck={false}
          placeholder={"# My Design System\n\n## Colors\n\n- **Canvas** (#FFFFFF): page background"}
          onChange={(e) => setPaste(e.target.value)}
        />
      </div>
      <div className="fc-drawer__actions">
        <ChromeButton onClick={onCancel}>Cancel</ChromeButton>
        <ChromeButton variant="primary" icon="import" testId="foundry-import-submit" disabled={!paste.trim()} onClick={() => onRead(paste, { fileName: null })}>
          Import text
        </ChromeButton>
      </div>
    </div>
  );
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const roleLabel = (key: string) => ROLE_BY_KEY.get(key)?.label ?? key;

function ReportView({
  state, targetName, onRemap, onConfirm, onCancel, headRef,
}: ImportPanelProps & { state: Extract<ImportView, { view: "report" }>; headRef: Ref<HTMLDivElement> }) {
  const { report, bundle } = state.imported.result;
  const { remaps } = state;
  const groups = useMemo(roleOptions, []);
  const fallbacks = useMemo(() => unstatedRoles(bundle, remaps).length, [bundle, remaps]);
  const source = state.imported.source.fileName ?? "pasted text";
  const renamed = targetName !== bundle.name;
  return (
    <div className="fc-import" role="region" aria-labelledby="fc-import-title" data-testid="foundry-import-report">
      <Head title="Import report" sub={source} onClose={onCancel} headRef={headRef} closeLabel="Cancel the import" />
      <div className="fc-import__body">
        <p className="fc-import__lede">
          Creates <strong>{targetName}</strong>
          {renamed ? <> (a bundle named {bundle.name} exists)</> : null}, saved to the library and selected. The preview shows it now;
          Cancel creates nothing.
        </p>
        <dl className="fc-import__counts">
          {(
            [
              ["Mapped", report.mapped.length],
              ["Unmapped", report.unmapped.length],
              ["Undefined", report.undefinedReferences.length],
              ["Warnings", report.warnings.length],
              ["Rules", report.rules.length],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="fc-import__count">
              <dt className="fc-overline">{k}</dt>
              <dd className="fc-value">{v}</dd>
            </div>
          ))}
        </dl>

        <section className="fc-import__section" aria-labelledby="fc-import-unmapped">
          <h3 className="fc-overline" id="fc-import-unmapped">
            Colours with no role · {report.unmapped.length}
          </h3>
          {report.unmapped.length ? (
            <>
              <p className="fc-import__hint">Kept as custom tokens. Give one a role and the preview uses it there.</p>
              <ul className="fc-import__list fc-import__list--rows">
                {report.unmapped.map((u) => {
                  const chosen = remaps[u.name] ?? "";
                  const was = chosen ? bundle.modes.light.roles[chosen] : undefined;
                  return (
                    <li key={u.name} className="fc-import__row">
                      <Swatch value={u.value} label={u.name} />
                      <div className="fc-import__what">
                        <span className="fc-import__name">{u.name}</span>
                        <span className="fc-value">{u.value}</span>
                        {u.note && <span className="fc-import__note">{u.note}</span>}
                        {chosen && (
                          <span className="fc-import__note">
                            {roleLabel(chosen)} ({chosen}){was ? `, replacing ${was}` : ""}
                          </span>
                        )}
                      </div>
                      <select
                        className="fc-input fc-import__remap"
                        data-testid={`foundry-remap-${u.name}`}
                        aria-label={`Role for ${u.name}`}
                        value={chosen}
                        onChange={(e) => onRemap(u.name, e.target.value)}
                      >
                        <option value="">Keep as custom token</option>
                        {groups.map((g) => (
                          <optgroup key={g.group} label={g.title}>
                            {g.roles.map((r) => (
                              <option key={r.key} value={r.key}>
                                {r.label} ({r.key})
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="fc-import__none">None: every colour the source states found a role.</p>
          )}
        </section>

        <section className="fc-import__section" aria-labelledby="fc-import-undefined" data-testid="foundry-report-undefined">
          <h3 className="fc-overline" id="fc-import-undefined">
            Undefined references · {report.undefinedReferences.length}
          </h3>
          {report.undefinedReferences.length ? (
            <>
              <p className="fc-import__hint">Names the source uses but never gives a value. Their roles follow their fallbacks.</p>
              <ul className="fc-import__list">
                {report.undefinedReferences.map((r) => (
                  <li key={r}>
                    <span className="fc-value">{r}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="fc-import__none">None.</p>
          )}
        </section>

        <section className="fc-import__section" aria-labelledby="fc-import-warnings" data-testid="foundry-report-warnings">
          <h3 className="fc-overline" id="fc-import-warnings">
            Warnings · {report.warnings.length}
          </h3>
          {report.warnings.length ? (
            <ul className="fc-import__list">
              {report.warnings.map((w, i) => (
                <li key={i} className="fc-import__warning">
                  <Flag tone="warning" small icon="warning">
                    Check
                  </Flag>
                  <span>{w.message}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="fc-import__none">None: no colour in the prose disagrees with a token, and every font is on Google Fonts.</p>
          )}
        </section>

        <section className="fc-import__section" aria-labelledby="fc-import-rules" data-testid="foundry-report-rules">
          <h3 className="fc-overline" id="fc-import-rules">
            Rules · {report.rules.length}
          </h3>
          <p className="fc-import__none">
            {report.rules.length ? `${plural(report.rules.length, "rule")} from Do's and Don'ts, in source order.` : "No Do's and Don'ts list found."}
          </p>
        </section>

        <details className="fc-import__section fc-import__mapped">
          <summary className="fc-overline">Mapped · {report.mapped.length}</summary>
          <ul className="fc-import__list">
            {report.mapped.map((m, i) => (
              <li key={i} className="fc-import__mapping">
                <span className="fc-import__name">{m.name}</span>
                <span aria-hidden="true">→</span>
                <span>
                  {roleLabel(m.role)} <span className="fc-value">({m.role})</span>
                </span>
                <span className="fc-value">{m.value}</span>
              </li>
            ))}
          </ul>
        </details>
        {fallbacks > 0 && (
          <p className="fc-import__hint">
            {plural(fallbacks, "role")} the source does not state follow their fallbacks (Panel follows Canvas, and so on); edit them after the
            import.
          </p>
        )}
      </div>
      <div className="fc-drawer__actions">
        <ChromeButton testId="foundry-import-cancel" onClick={onCancel}>
          Cancel
        </ChromeButton>
        <ChromeButton variant="primary" icon="import" testId="foundry-import-confirm" onClick={onConfirm}>
          Create bundle
        </ChromeButton>
      </div>
    </div>
  );
}
