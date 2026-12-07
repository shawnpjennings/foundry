// A chrome dialog (DESIGN.md: flat, square, 2px line, inverted primary): the design-this-mode
// confirmation (`foundry-confirm`, U2 AC 9) and the unsaved-changes prompt when switching bundles
// (`foundry-dirty-prompt`; U5 adds Save to it). Modal; focus starts on the safe choice; Escape cancels.
import { useEffect, useRef, type ReactNode } from "react";
import { ChromeButton } from "../chrome/parts";

export interface DialogAction {
  label: string;
  testId: string;
  onClick: () => void;
  primary?: boolean;
  /** Gets the focus when the dialog opens. */
  initial?: boolean;
}

export function ChromeDialog({ testId, title, children, actions, onCancel }: { testId: string; title: string; children: ReactNode; actions: DialogAction[]; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    d.querySelector<HTMLButtonElement>("[data-initial]")?.focus();
    return () => d.close();
  }, []);
  const titleId = `${testId}-title`;
  return (
    <dialog
      ref={ref}
      className="fc-dialog"
      data-testid={testId}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <h2 id={titleId} className="fc-panel-title fc-dialog__title">
        {title}
      </h2>
      <div className="fc-dialog__body">{children}</div>
      <div className="fc-dialog__actions">
        {actions.map((a) => (
          <ChromeButton key={a.testId} variant={a.primary ? "primary" : "secondary"} testId={a.testId} onClick={a.onClick} {...(a.initial ? { "data-initial": "" } : {})}>
            {a.label}
          </ChromeButton>
        ))}
      </div>
    </dialog>
  );
}
