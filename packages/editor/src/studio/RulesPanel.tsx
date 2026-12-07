// The rules panel (U7, foundry-ldf; R15): the RULE tier, the bundle's Do's and Don'ts in order. Opened from the
// side rail (`foundry-rules-open`) into the drawer's column, like Import and Contrast. Each rule (`foundry-rule`)
// carries its tier badge (`foundry-rule-badge`, RULE), Edit (`foundry-rule-edit`: an editable field holding the
// rule's text; Enter keeps it, Escape drops the typing) and Delete (`foundry-rule-delete`). A new rule is typed in
// `foundry-rule-new` and added with `foundry-rule-add` (or Enter). Rules are bundle data: every change marks the
// bundle unsaved, Revert undoes it, and the export writes them to DESIGN.md → Do's and Don'ts and to HANDOFF.md.
//
// A rule is stored as written (the fixtures' `**Do**` / `**Don't**` emphasis and `code` spans included) and shown
// with that emphasis rendered.
//
// foundry-ie4: the new-rule field and Add rule share one height and top edge; the placeholder and the hint are plain
// words. A rule being edited is a field that wraps, so all of its text shows from the first letter. Deleting a rule
// asks first (Revert to saved also brings it back), and keeps an edit in progress on another rule instead of dropping it.
import { Fragment, memo, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChromeButton, TierBadge } from "../chrome/parts";
import type { EditorState, EditorStore } from "./store";
import { useEditor } from "./use-editor";

const EMPTY: readonly string[] = [];
const selectRules = (s: EditorState) => s.bundle.rules ?? EMPTY;
const selectName = (s: EditorState) => s.bundle.name;

/** `**bold**` and `` `code` `` in a rule, rendered; everything else as text. */
export function ruleText(rule: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  for (const m of rule.matchAll(re)) {
    if (m.index! > last) out.push(rule.slice(last, m.index));
    out.push(m[1] !== undefined ? <strong key={m.index}>{m[1]}</strong> : <code key={m.index} className="fc-rule__code">{m[2]}</code>);
    last = m.index! + m[0].length;
  }
  if (last < rule.length) out.push(rule.slice(last));
  return out;
}

/** A rule as plain words (foundry-r93): its emphasis and code marks dropped, for text that cannot render them. */
export function rulePlain(rule: string): string {
  return rule.replace(/\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`/g, (_m, b, u, c) => b ?? u ?? c ?? "");
}

export interface RulesPanelProps {
  store: EditorStore;
  onClose: () => void;
  /** Ask before a delete (foundry-confirm); without it a delete is immediate. */
  confirm?: (question: { title: string; body: string; ok: string; then: () => void }) => void;
}

/** The rule being edited and the text typed into it so far. */
type Editing = { index: number; text: string } | null;

export const RulesPanel = memo(function RulesPanel({ store, onClose, confirm }: RulesPanelProps) {
  const rules = useEditor(store, selectRules);
  const name = useEditor(store, selectName);
  const [editing, setEditing] = useState<Editing>(null);
  const [draft, setDraft] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const write = (next: string[]) => store.dispatch({ type: "rules", rules: next });

  // preventScroll: the panel may still be sliding in; focusing it must not scroll the chrome sideways (foundry-d63).
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);
  // Another bundle, or rules changed under the edit: stop editing.
  useEffect(() => setEditing(null), [name]);

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    write([...rules, text]);
    setDraft("");
  };
  /** The rules with the edit in progress kept (an edit is never dropped by acting on another rule). */
  const withEdit = (list: readonly string[]) => {
    const t = editing?.text.trim();
    return editing && t ? list.map((r, j) => (j === editing.index ? t : r)) : [...list];
  };
  const remove = (i: number) => {
    const kept = withEdit(rules).filter((_, j) => j !== i);
    setEditing(null);
    write(kept);
  };

  return (
    <div className="fc-import fc-rules" role="region" aria-labelledby="fc-rules-title" data-testid="foundry-rules">
      <div className="fc-drawer__head">
        <div className="fc-drawer__title">
          <h2 className="fc-panel-title fc-import__title" id="fc-rules-title" tabIndex={-1} ref={titleRef}>
            Rules
          </h2>
          <span className="fc-overline fc-import__sub">Do&rsquo;s and Don&rsquo;ts · {name}</span>
        </div>
        <ChromeButton size="icon" quiet icon="close" aria-label="Close the rules panel" title="Close the rules panel (Esc)" onClick={onClose} />
      </div>
      <div className="fc-import__body">
        <p className="fc-import__lede">
          What no setting can enforce: the RULE tier. {rules.length} {rules.length === 1 ? "rule" : "rules"}, in order. They export to
          DESIGN.md under Do&rsquo;s and Don&rsquo;ts and to HANDOFF.md as the rules the code cannot enforce.
        </p>
        {rules.length ? (
          <ol className="fc-rules__list">
            {rules.map((rule, i) => (
              <Fragment key={`${i}\u0000${rule}`}>
                <RuleRow
                  index={i}
                  rule={rule}
                  editing={editing?.index === i ? editing.text : null}
                  onEdit={() => {
                    // Starting another edit keeps the one in progress.
                    if (editing && editing.index !== i && editing.text.trim() && editing.text.trim() !== rules[editing.index]) write(withEdit(rules));
                    setEditing({ index: i, text: rule });
                  }}
                  onType={(text) => setEditing({ index: i, text })}
                  onCommit={() => {
                    const t = editing?.index === i ? editing.text.trim() : "";
                    setEditing(null);
                    if (t && t !== rule) write(rules.map((r, j) => (j === i ? t : r)));
                  }}
                  onCancel={() => setEditing(null)}
                  onDelete={() => {
                    if (!confirm) return remove(i);
                    confirm({
                      title: `Delete rule ${i + 1}?`,
                      body: `“${rulePlain(rule)}” is removed from ${name}. Revert to saved brings it back until you save.`,
                      ok: "Delete",
                      then: () => remove(i),
                    });
                  }}
                />
              </Fragment>
            ))}
          </ol>
        ) : (
          <p className="fc-import__none">No rules yet. Add the first one below: a Do or a Don&rsquo;t the settings cannot express.</p>
        )}
        <div className="fc-rules__new">
          <label className="fc-overline" htmlFor="fc-rule-new">
            New rule
          </label>
          <div className="fc-rules__new-row">
            <input
              id="fc-rule-new"
              className="fc-input fc-rules__input"
              data-testid="foundry-rule-new"
              value={draft}
              spellCheck
              autoComplete="off"
              placeholder="Do keep one accent per screen."
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  add();
                }
              }}
            />
            <ChromeButton variant="primary" size="sm" className="fc-rules__add" testId="foundry-rule-add" disabled={!draft.trim()} onClick={add}>
              Add rule
            </ChromeButton>
          </div>
          <p className="fc-import__hint">
            Start with Do or Don&rsquo;t, as the imported rules do. Words between two pairs of asterisks show in bold; the text is kept as you write it.
          </p>
        </div>
      </div>
    </div>
  );
});

function RuleRow({ index, rule, editing, onEdit, onType, onCommit, onCancel, onDelete }: {
  index: number; rule: string; editing: string | null; onEdit: () => void; onType: (text: string) => void; onCommit: () => void; onCancel: () => void; onDelete: () => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const isEditing = editing !== null;
  // The field grows with its text, so the whole rule shows from its first letter (no sideways scroll).
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 4}px`;
  }, [editing]);
  // The field mounts focused with the caret at its start, so the rule reads from the beginning (in the click's own
  // commit, so the next keystroke already lands in it).
  useLayoutEffect(() => {
    if (!isEditing) return;
    const el = field.current;
    el?.focus();
    el?.setSelectionRange(0, 0);
  }, [isEditing]);
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // a rule is one line: Enter keeps it
      onCommit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    }
  };
  const n = index + 1;
  return (
    <li className="fc-rule" data-testid="foundry-rule" data-editing={isEditing || undefined}>
      <span className="fc-rule__badge" data-testid="foundry-rule-badge">
        <TierBadge tier="rule" />
      </span>
      <span className="fc-rule__num fc-value" aria-hidden="true">
        {n}
      </span>
      {isEditing ? (
        <textarea
          ref={field}
          rows={1}
          className="fc-input fc-rules__input fc-rule__edit"
          aria-label={`Rule ${n}`}
          value={editing}
          spellCheck
          autoComplete="off"
          onChange={(e) => onType(e.target.value.replace(/\n/g, " "))}
          onKeyDown={keys}
          onBlur={onCommit}
        />
      ) : (
        <span className="fc-rule__text">{ruleText(rule)}</span>
      )}
      <span className="fc-rule__actions">
        <ChromeButton
          size="sm"
          quiet
          testId="foundry-rule-edit"
          aria-label={isEditing ? `Done editing rule ${n}` : `Edit rule ${n}`}
          aria-pressed={isEditing}
          onMouseDown={(e) => e.preventDefault()}
          onClick={isEditing ? onCommit : onEdit}
        >
          {isEditing ? "Done" : "Edit"}
        </ChromeButton>
        <ChromeButton size="sm" quiet testId="foundry-rule-delete" aria-label={`Delete rule ${n}`} onMouseDown={(e) => e.preventDefault()} onClick={onDelete}>
          Delete
        </ChromeButton>
      </span>
    </li>
  );
}
