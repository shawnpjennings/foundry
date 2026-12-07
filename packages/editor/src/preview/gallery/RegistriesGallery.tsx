// The Registries gallery (decision 20, 2026-10-04; foundry-6as): Origin UI (coss ui), Kibo UI, Tremor and
// assistant-ui, in a view of their own beside the kitchen sink, so the sink stays what a theme is edited against (its
// edits under 100 ms, U2 AC 3) while the registries grow to a thousand items and more. Each pane shows the gallery
// whole, themed by its own tokens like the sink, and follows every edit.
//
// Shape, for scale: a header, an index (every source and group with its count; a press brings it to the top of the
// well), then one section per source (`foundry-gallery-<source>`, skips rendering off screen) holding the source's
// group (`foundry-reg-<source>`, K4's id) and its groups (`foundry-gallery-group-<source>-<group>`, each a part that
// skips rendering off screen). K4's items render with the gallery; every other item is a slot that mounts after the
// gallery's first paint, in idle time, both panes per commit (../sections/later.tsx). When the last has mounted, each
// pane carries data-sink="complete": `foundry check --url …?view=registries` waits for it and audits the gallery whole.
//
// This module, with the specimens and libraries it brings, loads when the gallery opens (./GalleryView.tsx), never
// with the sink's first paint.
import { useEffect, useId, useMemo, type ReactNode } from "react";
import { setPatience, startSink } from "../sections/later";
import { useOffscreenMark } from "../sections/parts";
import { showInPreview } from "../scroll";
import { AddedEntry, LaterItem, RegGroup, RegItem } from "./parts";
import { countItems, gallerySources, type GalleryGroup, type GalleryItem, type GallerySource } from "./sources";

const items = (n: number) => (n === 1 ? "1 item" : `${n} items`);

function Item({ it }: { it: GalleryItem }) {
  if (it.entry) return <AddedEntry entry={it.entry} />;
  if (it.slot) return <LaterItem name={it.name} item={it.item} slot={it.slot} wide={it.wide} label={it.label} />;
  return (
    <RegItem name={it.name} item={it.item} wide={it.wide} still={it.still} label={it.label}>
      {it.render?.()}
    </RegItem>
  );
}

function Group({ source, group }: { source: GallerySource; group: GalleryGroup }) {
  const h = useId();
  // Off screen a group runs no transitions (preview.css): a part that skips rendering holds a transition's first frame,
  // so an edit made while it is away would read (and, scrolled to, start) from the old value (Origin's 55 groups
  // keep the source section itself always partly on screen).
  const ref = useOffscreenMark<HTMLDivElement>();
  return (
    <div ref={ref} className="fks-reg-sub fks-cv" data-testid={`foundry-gallery-group-${source.id}-${group.id}`} role="group" aria-label={group.label} aria-describedby={h} data-offscreen="">
      <h4 className="fks-reg-sub__title">
        {group.title} <span className="fks-hint" id={h}>{items(group.items.length)}</span>
      </h4>
      <div className="fks-reg__items">
        {group.items.map((it) => (
          <Item key={it.key} it={it} />
        ))}
      </div>
    </div>
  );
}

function Source({ source }: { source: GallerySource }) {
  const ref = useOffscreenMark<HTMLElement>();
  return (
    <section ref={ref} className="fks-section fgl-source" data-testid={`foundry-gallery-${source.id}`} aria-label={source.title} data-offscreen="">
      <RegGroup id={source.id} title={source.title} source={source.source} flavor={source.flavor} count={countItems(source.groups)}>
        {source.groups.map((g) => (
          <Group key={g.id} source={source} group={g} />
        ))}
      </RegGroup>
    </section>
  );
}

/** Every source and group with its count; a press brings it to the top of the well. */
function Index({ sources }: { sources: readonly GallerySource[] }) {
  return (
    <nav className="fgl-index" aria-label="Registries index">
      {sources.map((s) => (
        <div key={s.id} className="fgl-index__source">
          <button type="button" className="fgl-index__link fgl-index__link--source" onClick={() => showInPreview(`foundry-gallery-${s.id}`, true)}>
            {s.title} <span className="fks-hint">{countItems(s.groups)}</span>
          </button>
          {s.groups.length > 1 &&
            s.groups.map((g) => (
              <button key={g.id} type="button" className="fgl-index__link" onClick={() => showInPreview(`foundry-gallery-group-${s.id}-${g.id}`, true)}>
                {g.title} <span className="fks-hint">{g.items.length}</span>
              </button>
            ))}
        </div>
      ))}
    </nav>
  );
}

export function RegistriesGallery({ onMounted }: { onMounted?: () => void }): ReactNode {
  const sources = useMemo(gallerySources, []);
  const total = sources.reduce((n, s) => n + countItems(s.groups), 0);
  const h = useId();
  // After the first commit (every item's place has queued its slot): mount the rest once the first paint is drawn,
  // then let the view's "loading" hold go (./GalleryView.tsx).
  useEffect(() => {
    setPatience(true);
    startSink();
    onMounted?.();
  }, [onMounted]);
  return (
    <div className="fks fgl" data-testid="foundry-gallery" role="region" aria-labelledby={h}>
      <header className="fks-section__head">
        <h2 id={h} className="fks-section__title">
          Registries
        </h2>
        <p className="fks-section__lede">
          {items(total)} from {sources.length} registries, installed with the shadcn CLI and read through the same tokens as the core catalog,
          under their source.
        </p>
      </header>
      <Index sources={sources} />
      {sources.map((s) => (
        <Source key={s.id} source={s} />
      ))}
    </div>
  );
}
