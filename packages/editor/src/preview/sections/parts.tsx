// Kitchen-sink furniture (K3, foundry-45t): the section frame, sub-groups, the states rows, labelled
// swatches and the placeholder a later bead replaces. All of it sits inside a theme scope and reads
// only the theme's variables (preview.css, `.fks-*`); the components inside are the catalog's own.
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { ROLE_BY_KEY } from "@foundry/engine";
import { stateCellProps, type State, type StatesRowSpec } from "../states";

/** The kitchen sink's sections, in order (K3 AC 6). Ids are `foundry-section-<id>`. */
export const SECTION_IDS = ["actions", "forms", "status", "surfaces", "navigation", "overlays", "data", "type", "registries", "pages"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/**
 * `data-offscreen` while the element is outside the viewport (preview.css: a section that skips rendering
 * off screen runs no transitions there, so a state forced on it reads its end value, not a frozen first
 * frame). Set from an IntersectionObserver, outside React: nothing re-renders.
 */
export function useOffscreenMark<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-offscreen", !e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function SinkSection({ id, title, lede, children }: { id: SectionId; title: string; lede: string; children: ReactNode }) {
  const h = useId();
  const ref = useOffscreenMark<HTMLElement>();
  return (
    <section ref={ref} className="fks-section" data-testid={`foundry-section-${id}`} aria-labelledby={h} data-offscreen="">
      <header className="fks-section__head">
        <h2 id={h} className="fks-section__title">
          {title}
        </h2>
        <p className="fks-section__lede">{lede}</p>
      </header>
      {children}
    </section>
  );
}

export function Sub({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  const h = useId();
  return (
    <div className={className ? `fks-sub ${className}` : "fks-sub"} role="group" aria-labelledby={h}>
      <h3 id={h} className="fks-sub__title">
        {title}
      </h3>
      {children}
    </div>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className="fks-row">{children}</div>;

/**
 * A run of a section in a part that skips rendering while off screen (`fks-cv`, preview.css): an edit re-styles only
 * the parts near the screen (foundry-4ot: a typed value reaches the preview within 100 ms of the last key). Marked
 * `data-offscreen` while outside the viewport (useOffscreenMark), so it runs no transitions there: a part that skipped
 * rendering while the bundle changed shows the new bundle's values when it comes back, not a fade from the old ones
 * (foundry-x63). `bare` leaves out the part's own layout (`fks-part`), for a box that brings its own (the Pages pair).
 */
export function Part({ children, className, bare }: { children: ReactNode; className?: string; bare?: boolean }) {
  const ref = useOffscreenMark<HTMLDivElement>();
  const cls = ["fks-cv", bare ? "" : "fks-part", className ?? ""].filter(Boolean).join(" ");
  return (
    <div ref={ref} className={cls} data-offscreen="">
      {children}
    </div>
  );
}

/**
 * The run of a section that mounts after the sink's first paint (./later.tsx, foundry-6as), in a Part: a slot mounting
 * there moves nothing below it until the part is seen, so the parts near the first screen keep their places while it
 * fills.
 */
export const LaterPart = ({ children }: { children: ReactNode }) => <Part>{children}</Part>;

/**
 * What is still to come in a section: which bead brings it and what it will show. Honest, and easy
 * to find: the bead that fills it replaces the element carrying `data-sink-pending="<bead>"`. (Unused since
 * K2 filled the last placeholders; kept for the next section that lands in stages.)
 */
export function Pending({ bead, children }: { bead: string; children: ReactNode }) {
  return (
    <div className="fks-pending" data-sink-pending={bead}>
      <span className="fks-pending__tag">Arrives with {bead}</span>
      <p className="fks-pending__text">{children}</p>
    </div>
  );
}

type CellProps = ReturnType<typeof stateCellProps>;

/**
 * One states row: the row's component once per state, each forced with `data-force-state` (the
 * catalog's own table CSS), with the state named under it. The forced cells are pictures of states, so
 * they are inert: a real pointer or keyboard never moves them off the state they show. The `default`
 * cell is the resting component itself and stays live: hover it with a real mouse and it shows the
 * bundle's hover (W-DoD step 2), which is how a person checks the row against the real thing.
 */
export function StatesRow({ row, render }: { row: StatesRowSpec; render: (state: State, props: CellProps) => ReactNode }) {
  return (
    <div className="fks-states" role="group" aria-label={`${row.label}: ${row.states.join(", ")}`}>
      <p className="fks-states__label">
        {row.label} <code className="fks-key">{row.family}</code>
      </p>
      <div className="fks-states__cells">
        {row.states.map((state) => (
          <figure key={state} className="fks-cell">
            <div className="fks-cell__specimen" inert={state !== "default"}>
              {render(state, stateCellProps(row.variant, state))}
            </div>
            <figcaption className="fks-cell__caption">{state}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function StatesMatrix({ children }: { children: ReactNode }) {
  return <div className="fks-matrix">{children}</div>;
}

/** A role's UI label (the owner's vocabulary, from the schema) and its machine key. */
export function RoleName({ role }: { role: string }) {
  return (
    <>
      <span className="fks-swatch__label">{ROLE_BY_KEY.get(role)?.label ?? role}</span>
      <code className="fks-key">{role}</code>
    </>
  );
}

/** A filled tile: `fill` behind, `ink` for its text, both roles of the pane's theme. */
export function Swatch({ fill, ink, children, className }: { fill: string; ink?: string; children?: ReactNode; className?: string }) {
  const style = { "--fks-fill": `var(--${fill})`, "--fks-ink": `var(--${ink ?? "foreground"})` } as CSSProperties;
  return (
    <div className={className ? `fks-swatch ${className}` : "fks-swatch"} style={style}>
      {children ?? <RoleName role={fill} />}
    </div>
  );
}
