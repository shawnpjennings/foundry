// The contrast panel and its flags (U6, foundry-8tt). The footer's summary (`foundry-contrast-summary`) is a
// button that opens this panel in the drawer's column (a non-modal sheet, like Import: the controls and the
// preview stay live beside it, so fixing a pair is seen here at once). Every checked pair is a row
// (`foundry-contrast-row`): mode, the pair (a sample of the two colours, the roles, their values), the ratio to
// two decimals, the threshold, PASS or FAIL. Role pairs sit under "Roles"; the pairs the interaction tables paint
// sit under "States" (`foundry-contrast-group-states`, U6 AC 5). Failing rows come first in each group, worst first.
//
// Flags (`foundry-contrast-flag`): saffron with black text (DESIGN.md § Components, "Flags"), beside the control
// a failing pair belongs to, on the section headers that hold one, and in the footer. A flag is a button: it opens
// this panel with that control's rows marked.
import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ROLE_BY_KEY, type ContrastPair } from "@foundry/engine";
import { ChromeButton, Segmented } from "../chrome/parts";
import { Icon } from "../chrome/icons";
import { contrastCounts, contrastSummary, modesText, type FlagInfo } from "./contrast";
import type { EditorState, EditorStore } from "./store";
import { useEditor } from "./use-editor";

const selectBundle = (s: EditorState) => s.bundle;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const roleLabel = (key: string) => ROLE_BY_KEY.get(key)?.label;

/** A saffron flag that is also a button (opens the contrast panel). */
export function ContrastFlag({ info, children, label, onOpen }: { info: FlagInfo; children: ReactNode; label: string; onOpen?: () => void }) {
  return (
    <button
      type="button"
      className="fc-flag fc-flag--warning fc-flag--sm fc-flag--button"
      data-testid="foundry-contrast-flag"
      title={info.lines.join("\n")}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onOpen?.();
      }}
    >
      <Icon name="warning" size={12} />
      {children}
    </button>
  );
}

/**
 * The flag beside a colour control (foundry-mgz): says what its number is. The worst failing pair as a ratio and the
 * background it fails on ("2.84:1 on Warning Surface"), "dark ·" first when that pair is dark's, "+N" when more of
 * this colour's pairs fail. Clicking it opens the contrast panel at this colour's rows, worst first.
 */
export function RoleFlag({ info, keyName, onOpen }: { info: FlagInfo; keyName: string; onOpen?: () => void }) {
  const ratio = (info.ratio ?? 0).toFixed(2);
  const bg = info.bg ? (roleLabel(info.bg) ?? info.bg) : null;
  const dark = info.mode === "dark" || (info.modes?.length === 1 && info.modes[0] === "dark");
  const more = Math.max(0, info.lines.length - 1);
  const needs = info.threshold ? `, needs ${info.threshold}:1` : "";
  return (
    <ContrastFlag
      info={info}
      label={`${roleLabel(keyName) ?? keyName} fails contrast${dark ? " in dark" : ""}: ${ratio}:1${bg ? ` on ${bg}` : ""}${needs}${more ? `, and ${plural(more, "more pair")}` : ""}. Show in the contrast panel.`}
      onOpen={onOpen}
    >
      <span className="fc-flag__text">
        {dark ? "dark · " : ""}
        {ratio}:1{bg ? ` on ${bg}` : ""}
        {more ? ` +${more}` : ""}
      </span>
    </ContrastFlag>
  );
}

/**
 * The flag on a section header (foundry-2qm), saying what it counts. A colour section: its flagged controls in the mode
 * being edited ("6 in light"), the flags below it. Behavior: its failing state rows, the panel's States group.
 */
export function SectionFlag({ info, what, onOpen }: { info: FlagInfo; what: "colour" | "state pair"; onOpen?: () => void }) {
  const n = info.count ?? info.lines.length;
  const modes = modesText(info.modes ?? []);
  const text = what === "colour" ? `${n} in ${modes}` : `${n} ${n === 1 ? "state" : "states"}`;
  const label =
    what === "colour"
      ? `${plural(n, "colour")} in this section ${n === 1 ? "fails" : "fail"} contrast in ${modes} (the flags below). Show in the contrast panel.`
      : `${plural(n, "state row")} ${n === 1 ? "fails" : "fail"} contrast (the contrast panel's States group). Show in the contrast panel.`;
  return (
    <ContrastFlag info={info} label={label} onOpen={onOpen}>
      <span className="fc-flag__text">{text}</span>
    </ContrastFlag>
  );
}

// ---------------------------------------------------------------------------------------------------

export interface ContrastPanelProps {
  store: EditorStore;
  /**
   * Mark these rows: a role key, or "states". `key@bg@mode` also names the pair to bring into view and focus (a flag
   * clicked: its worst pair, foundry-mgz); otherwise the first marked row.
   */
  focus: string | null;
  /** Changes on every flag click, so clicking the same flag again brings its row back into view. */
  focusAt?: number;
  onClose: () => void;
  /** Show the control a row belongs to (a role key), or the Behavior section ("states"). */
  onGoTo: (target: string) => void;
}

type Show = "all" | "failing";

export const ContrastPanel = memo(function ContrastPanel({ store, focus: focusSpec, focusAt, onClose, onGoTo }: ContrastPanelProps) {
  const [focus, focusBg, focusMode] = (focusSpec ?? "").split("@") as [string, string | undefined, string | undefined];
  const bundle = useEditor(store, selectBundle);
  const s = contrastSummary(bundle);
  const [show, setShow] = useState<Show>("all");
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Rows keep one callback for their lifetime, so an edit re-renders only the rows whose numbers moved.
  const goToRef = useRef(onGoTo);
  goToRef.current = onGoTo;
  const goTo = useCallback((t: string) => goToRef.current(t), []);

  const groups = useMemo(() => {
    const order = (list: ContrastPair[]) => [...list.filter((p) => !p.pass).sort((a, b) => a.ratio - b.ratio), ...list.filter((p) => p.pass)];
    const pick = (g: ContrastPair["group"]) => order(s.pairs.filter((p) => p.group === g && (show === "all" || !p.pass)));
    return { roles: pick("roles"), states: pick("states") };
  }, [s, show]);

  // preventScroll: the panel may still be sliding in; focusing it must not scroll the chrome sideways (foundry-d63).
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);
  // A flag opened the panel: bring its pair (or its first row) into view, and move focus to it.
  useEffect(() => {
    if (!focus) return;
    const body = bodyRef.current;
    const exact = focusBg ? body?.querySelector<HTMLElement>(`[data-focus="true"][data-pair-bg="${CSS.escape(focusBg)}"][data-pair-mode="${CSS.escape(focusMode ?? "")}"]`) : null;
    const row = exact ?? body?.querySelector<HTMLElement>('[data-focus="true"]');
    row?.scrollIntoView({ block: "center" });
    row?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }, [focus, focusBg, focusMode, focusAt]);

  const c = contrastCounts(bundle);
  return (
    <div className="fc-import fc-contrast" role="region" aria-labelledby="fc-contrast-title" data-testid="foundry-contrast-panel">
      <div className="fc-drawer__head">
        <div className="fc-drawer__title">
          <h2 className="fc-panel-title fc-import__title" id="fc-contrast-title" tabIndex={-1} ref={titleRef}>
            Contrast
          </h2>
          <span className="fc-overline fc-import__sub">WCAG 2.2 · {bundle.name}</span>
        </div>
        <ChromeButton size="icon" quiet icon="close" aria-label="Close the contrast panel" title="Close the contrast panel (Esc)" onClick={onClose} />
      </div>
      <div className="fc-import__body fc-contrast__body" ref={bodyRef}>
        <div className="fc-contrast__summary">
          {/* The headline is the footer's number, from the same function (foundry-2qm). */}
          <p className="fc-contrast__count" data-testid="foundry-contrast-headline">
            <span className="fc-contrast__num">{c.pairs}</span>
            <span>
              {c.pairs === 1 ? "pair" : "pairs"} failing
              <span className="fc-contrast__sub">
                Colour pairs, in {modesText(c.modes)}: the number in the footer. They fail in {plural(c.rows, "row")} of the {c.checked} rows below.
              </span>
            </span>
          </p>
          <p className="fc-import__hint">
            Needs 4.5:1 for text, 3:1 for large text (24px, or 18.66px bold) and for UI boundaries and marks. One pair can fail in several rows: a
            state that paints the same two colours as a role pair is the same failure, so it counts once. Disabled states are exempt (WCAG 1.4.3).
            In the controls, a flag gives a colour&rsquo;s worst ratio and what it fails on; a colour section&rsquo;s badge counts its flagged
            colours in the mode you edit; Behavior&rsquo;s counts the failing rows under States.
          </p>
          {s.reasons.map((r) => (
            <p key={r} className="fc-import__hint fc-contrast__skipped">
              {r}
            </p>
          ))}
          <Segmented
            label="Rows shown"
            value={show}
            className="fc-contrast__show"
            onChoose={(v) => setShow(v as Show)}
            options={[
              { value: "all", label: `All rows · ${s.checked}` },
              { value: "failing", label: `Failing rows · ${s.failingRows}` },
            ]}
          />
        </div>
        <RowGroup title="Roles" testId="foundry-contrast-group-roles" rows={groups.roles} focus={focus || null} onGoTo={goTo}
          note="Every role pair per mode: Text on Canvas, each On-colour on its fill, and the schema's pairs (Muted and Link on Canvas, status colours on their surfaces, Input Border and Focus on Canvas)." />
        <RowGroup title="States" testId="foundry-contrast-group-states" rows={groups.states} focus={focus || null} onGoTo={goTo}
          note="What the interaction tables paint per component and state (Behavior): the text on each fill, a checkbox or radio mark on its checked fill." />
      </div>
    </div>
  );
});

function RowGroup({ title, note, testId, rows, focus, onGoTo }: {
  title: string; note: string; testId: string; rows: ContrastPair[]; focus: string | null; onGoTo: (t: string) => void;
}) {
  const failing = rows.filter((r) => !r.pass).length;
  return (
    <section className="fc-import__section fc-contrast__group" aria-label={title} data-testid={testId}>
      <h3 className="fc-overline">
        {title} · {plural(rows.length, "row")}
        {failing > 0 && <span className="fc-contrast__failing"> · {failing} failing</span>}
      </h3>
      <p className="fc-import__hint">{note}</p>
      {rows.length ? (
        <ol className="fc-contrast__rows">
          {rows.map((p) => (
            <Row key={`${p.mode}|${p.state ?? ""}|${p.fg}|${p.bg}`} p={p} focused={focus !== null && (focus === "states" ? p.group === "states" : p.fg === focus)} onGoTo={onGoTo} />
          ))}
        </ol>
      ) : (
        <p className="fc-import__none">No rows to show.</p>
      )}
    </section>
  );
}

/** Two rows show the same thing when every field a row prints is equal (the report makes new objects per edit). */
const samePair = (a: ContrastPair, b: ContrastPair) =>
  a === b ||
  (a.mode === b.mode && a.fg === b.fg && a.bg === b.bg && a.fgValue === b.fgValue && a.bgValue === b.bgValue && a.ratio === b.ratio &&
    a.threshold === b.threshold && a.kind === b.kind && a.pass === b.pass && a.state === b.state && a.fgHex === b.fgHex && a.bgHex === b.bgHex);

const Row = memo(
  RowView,
  (a: RowProps, b: RowProps) => a.focused === b.focused && a.onGoTo === b.onGoTo && samePair(a.p, b.p),
);

interface RowProps {
  p: ContrastPair;
  focused: boolean;
  onGoTo: (t: string) => void;
}

function RowView({ p, focused, onGoTo }: RowProps) {
  const sample = { background: p.bgHex, color: p.fgHex } as CSSProperties;
  const target = p.group === "states" ? "states" : p.fg;
  const [family, state] = (p.state ?? "").split(":");
  // Cells are separated by real spaces too, so the row reads in order as text: mode, pair, ratio, threshold, verdict.
  return (
    <li className="fc-contrast__row" data-testid="foundry-contrast-row" data-pass={p.pass} data-focus={focused || undefined} data-pair-bg={p.bg} data-pair-mode={p.mode}>
      <span className="fc-contrast__mode fc-overline">{p.mode}</span>{" "}
      <span className="fc-contrast__pair">
        {/* The two colours as painted: theme data, so it sits inside [data-foundry-theme] like a swatch. */}
        <span className="fc-contrast__sample" data-foundry-theme="" style={sample} aria-hidden="true">
          Aa
        </span>{" "}
        <span className="fc-contrast__what">
          {p.group === "states" && (
            <>
              <span className="fc-contrast__state">
                {family} · {state}
              </span>{" "}
            </>
          )}
          <button type="button" className="fc-contrast__goto" title={p.group === "states" ? "Show the Behavior section" : `Show the ${roleLabel(p.fg) ?? p.fg} control`} onClick={() => onGoTo(target)}>
            {p.fg} on {p.bg}
          </button>{" "}
          <span className="fc-value fc-contrast__values">
            {p.fgValue} on {p.bgValue}
          </span>
        </span>
      </span>{" "}
      <span className="fc-contrast__ratio fc-value" title={p.kind === "ui" ? "UI boundary or mark" : p.kind === "large" ? "Large text" : "Text"}>
        {p.ratio.toFixed(2)}
      </span>{" "}
      <span className="fc-contrast__threshold fc-value">≥ {p.threshold.toFixed(1)}</span>{" "}
      {p.pass ? (
        <span className="fc-contrast__verdict fc-overline">Pass</span>
      ) : (
        <span className="fc-flag fc-flag--warning fc-flag--sm fc-contrast__verdict">Fail</span>
      )}
    </li>
  );
}
