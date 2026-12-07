// The Foundry editor's frame (DESIGN.md § Layout): black header band across the top, black side rail,
// controls left (320px), preview well centre, Get Code drawer right (480px), status footer along
// the bottom. It owns the .foundry-chrome root and the shell test ids (e2e/helpers/CONTRACT.md
// § Shell); callers fill the slots. G1 renders it static; U1 (../studio) fills it with the live editor.
//
// The well is two parts: a bar (title, backdrop switch) and the stage behind the panes. The stage is
// `foundry-preview-well`: it is the element that carries the backdrop colour (K3 AC 3).
//
// Keyboard (foundry-clx): the first two tab stops are skip links, "Skip to preview" and "Skip to controls", shown
// when focused. Each moves focus to its landmark (the controls' search field when there is one), so a person gets past
// the header, the rail and the controls in one key. The side column (drawer or sheet) slides in when it opens from
// closed, and is simply replaced when one panel takes over from another (foundry-d63: no second slide, no jolt).
import { useCallback, useRef, type MouseEvent, type ReactNode } from "react";
import "./fonts";
import "./chrome.css";

export type ChromeMode = "light" | "dark";
export type Backdrop = "white" | "black" | "gray";

export interface ChromeShellProps {
  chrome: ChromeMode;
  backdrop?: Backdrop;
  drawerOpen?: boolean;
  header: ReactNode;
  rail?: ReactNode;
  controls: ReactNode;
  /** The well's bar: title and backdrop switch. */
  wellBar?: ReactNode;
  /** Under the bar: the preview's own navigation (its sections, foundry-h7r). */
  wellNav?: ReactNode;
  /** A notice between the bar and the stage (the bad-`?bundle` notice). */
  notice?: ReactNode;
  /** The stage's content: the two preview panes. */
  well: ReactNode;
  drawer?: ReactNode;
  /**
   * A side sheet in the drawer's column (the import panel, U3). Non-modal: the header and the preview stay
   * live beside it. While it is open the Get Code drawer is not shown.
   */
  sheet?: ReactNode;
  /** The sheet's accessible name. */
  sheetLabel?: string;
  footer: ReactNode;
  /** Dialogs and popovers that belong to the chrome (drawn in the top layer, styled by it). */
  overlays?: ReactNode;
}

/**
 * Move focus to a landmark: the element inside it marked `data-skip-target`, else the landmark itself, made focusable
 * only for as long as it holds focus (a permanent tabindex would take focus on every click inside it).
 */
export function focusLandmark(el: HTMLElement | null) {
  if (!el) return;
  const target = el.querySelector<HTMLElement>("[data-skip-target]") ?? el;
  if (!target.hasAttribute("tabindex") && !target.matches("a[href], button, input, select, textarea")) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  }
  target.focus({ preventScroll: target !== el });
}

/**
 * Start keyboard order again at the top of the page, as a fresh page load does: the next Tab is "Skip to preview".
 * For a pointer action that replaces everything the page shows (picking a bundle): focus left on the switcher put the
 * next Tab among the header's buttons (W-DoD step 2, "Tab to an input", foundry-clx). Nothing is left focused.
 */
export function restartFocusOrder() {
  const nav = document.querySelector<HTMLElement>(".foundry-chrome .fc-skip");
  if (!nav) return;
  nav.setAttribute("tabindex", "-1");
  nav.focus({ preventScroll: true });
  nav.blur();
  nav.removeAttribute("tabindex");
}

const skipTo = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault(); // no #fragment in the URL
  focusLandmark(document.getElementById(id));
};

export function ChromeShell({ chrome, backdrop = "gray", drawerOpen = false, header, rail, controls, wellBar, wellNav, notice, well, drawer, sheet, sheetLabel, footer, overlays }: ChromeShellProps) {
  const side = sheet ? "sheet" : drawerOpen ? "drawer" : null;
  // The column slides in only when it opens from closed; a panel taking over from another keeps the column still, and
  // a column already open on the first render (the G1 static render) does not slide.
  const lastSide = useRef<typeof side | undefined>(undefined);
  const entering = useRef(false);
  if (side !== lastSide.current) {
    entering.current = side !== null && lastSide.current === null;
    lastSide.current = side;
  }
  const enter = entering.current ? "" : undefined;
  // Start the slide after the first paint of the narrowed layout (two frames), so it runs in full.
  const run = useCallback((el: HTMLElement | null) => {
    if (!el || !el.hasAttribute("data-enter") || el.getAttribute("data-enter") === "run") return;
    requestAnimationFrame(() => requestAnimationFrame(() => el.setAttribute("data-enter", "run")));
  }, []);
  return (
    <div className="foundry-chrome" data-chrome={chrome} data-backdrop={backdrop} data-drawer={side ? "open" : "closed"} data-sheet={sheet ? "open" : undefined}>
      <nav className="fc-skip" aria-label="Skip links">
        <a className="fc-skip__link" href="#fc-well" onClick={skipTo("fc-well")}>
          Skip to preview
        </a>
        <a className="fc-skip__link" href="#fc-controls" onClick={skipTo("fc-controls")}>
          Skip to controls
        </a>
      </nav>
      <header className="fc-header" data-testid="foundry-header">
        {header}
      </header>
      <nav className="fc-rail" aria-label="Control sections">
        {rail}
      </nav>
      <aside className="fc-controls" id="fc-controls" data-testid="foundry-controls" aria-label="Controls">
        {controls}
      </aside>
      <main className="fc-well" id="fc-well" aria-label="Preview">
        {wellBar && <div className="fc-well__bar">{wellBar}</div>}
        {wellNav}
        {notice}
        <div className="fc-well__stage" data-testid="foundry-preview-well">
          {well}
        </div>
      </main>
      {side === "drawer" && (
        <aside className="fc-drawer" id="fc-drawer" data-testid="foundry-drawer" aria-label="Get Code" data-enter={enter} ref={run}>
          {drawer}
        </aside>
      )}
      {side === "sheet" && (
        <aside className="fc-drawer fc-sheet" id="fc-sheet" aria-label={sheetLabel} data-enter={enter} ref={run}>
          {sheet}
        </aside>
      )}
      <footer className="fc-footer" data-testid="foundry-footer">
        {footer}
      </footer>
      {overlays}
    </div>
  );
}
