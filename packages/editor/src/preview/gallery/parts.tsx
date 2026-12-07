// The Registries gallery's furniture (decision 20, foundry-6as): a registry's group, an item's figure, the frame
// an item keeps until it mounts, motion that holds still off screen, and a `foundry add` entry. Moved here from the
// kitchen sink's Registries section with their test ids: each source's group is `foundry-reg-<source>` (role group,
// "<Title> items"), each item a figure `foundry-reg-item` (K4, foundry-mwz; CONTRACT § Studio → Registries). Everything
// reads only the pane's tokens (preview.css, `.fks-*`).
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { AddedItem } from "@foundry/catalog";
import { Deferred, type Slot } from "../sections/later";

/** A registry's group: its head (title, source, flavor, how many items) over its items' grid. */
export function RegGroup({ id, title, source, flavor, count, still, children }: { id: string; title: string; source: string; flavor: string; count?: number; still?: boolean; children: ReactNode }) {
  return (
    <div className={still ? "fks-reg fks-cv" : "fks-reg"} data-testid={`foundry-reg-${id}`} role="group" aria-label={`${title} items`}>
      <div className="fks-reg__head">
        <h3 className="fks-reg__title">{title}</h3>
        <code className="fks-key">{source}</code>
        <span className="fks-reg__flavor">{flavor}</span>
        {count !== undefined && <span className="fks-hint">{count === 1 ? "1 item" : `${count} items`}</span>}
      </div>
      <div className="fks-reg__items">{children}</div>
    </div>
  );
}

/**
 * Specimens that loop forever (spinners, the status ping) move only while they are on screen: off screen
 * their CSS animations are paused and their SVG (SMIL) animations stopped, so a long gallery does not
 * spend a frame's work on motion nobody sees.
 */
export function Motion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      const on = !!e?.isIntersecting;
      el.toggleAttribute("data-offscreen", !on);
      for (const svg of Array.from(el.querySelectorAll("svg"))) (on ? svg.unpauseAnimations() : svg.pauseAnimations());
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="fks-motion" data-offscreen="">
      {children}
    </div>
  );
}

/** One item: its caption (name and registry item) over its specimen. */
export function RegItem({ name, item, wide, still, label, children }: { name: string; item: string; wide?: boolean; still?: boolean; label?: string; children: ReactNode }) {
  const cls = ["fks-reg-item", wide && "fks-reg-item--wide", still && "fks-cv"].filter(Boolean).join(" ");
  return (
    <figure className={cls} data-testid="foundry-reg-item" aria-label={label}>
      <figcaption className="fks-reg-item__caption">
        <span className="fks-swatch__label">{name}</span>
        <code className="fks-key">{item}</code>
      </figcaption>
      <div className="fks-reg-item__specimen">{children}</div>
    </figure>
  );
}

/**
 * An item that mounts after the gallery's first paint (../sections/later.tsx): until then an empty frame in the item's
 * grid cell (the element watched for view), then the figure with its caption and specimen, in both panes in one commit.
 */
export function LaterItem({ name, item, slot, wide, label }: { name: string; item: string; slot: Slot; wide?: boolean; label?: string }) {
  return (
    <Deferred<HTMLElement>
      slot={slot}
      place={(ref: RefObject<HTMLElement | null>) => (
        <figure ref={ref} className={wide ? "fks-reg-item fks-reg-item--place fks-reg-item--wide" : "fks-reg-item fks-reg-item--place"} data-testid="foundry-reg-item" aria-hidden="true" data-sink-place="" />
      )}
    >
      {(body) => (
        <RegItem name={name} item={item} wide={wide} label={label}>
          {body}
        </RegItem>
      )}
    </Deferred>
  );
}

/** A `foundry add` item: what it is, where it came from and what was changed, from @foundry/catalog's `added`. */
export function AddedEntry({ entry }: { entry: AddedItem }) {
  return (
    <RegItem name={entry.name} item={entry.item}>
      <dl className="fks-added">
        <dt>Flavor</dt>
        <dd>{entry.flavor}</dd>
        <dt>License</dt>
        <dd>{entry.license}</dd>
        <dt>Patch</dt>
        <dd>{entry.patch}</dd>
        <dt>Files</dt>
        <dd>
          {entry.files.map((f) => (
            <code key={f} className="fks-key">
              {f}
            </code>
          ))}
        </dd>
      </dl>
      <p className="fks-hint">Added with foundry add, {entry.date}.</p>
    </RegItem>
  );
}
