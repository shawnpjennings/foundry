// One preview pane: a theme scope (CONTRACT § Studio). The element carries `data-foundry-theme`, the
// bundle's `--<key>` variables for its mode (toCssVars) plus the component settings (`--cmp-*`), and
// the variant attributes (`data-interaction`, …) that the catalog's INTERACTION_TABLES CSS keys on.
// Overlays portal into the pane, so a popup is themed like the pane it opened from.
//
// An `unset` mode renders the undesigned copy the bundle stores for it (taken from the other mode when it was
// created; a later edit to the other mode does not reach it — W-DoD step 4) and says so: `foundry-unset-banner`
// at the top of the pane (K3 AC 7, R2). Shared by the minimal host (K1/K3) and the shell (U1): they decide where
// the pane sits; what goes inside defaults to the kitchen sink. Nothing here is chrome.
//
// Icons (U7): the pane hands the bundle's icon library to the catalog, whose icons draw from that Iconify set.
// Lucide's glyphs ship with the studio (./icons-lucide.gen.ts), so the default set needs no network; Tabler and
// Phosphor come from api.iconify.design when chosen, with a placeholder of the same box until they arrive.
//
// Once mounted, a pane is paired with the other pane line for line (./align.ts, foundry-e9t: the same section at the
// same height in light and dark) and keeps the well's place when the panes change width (./keep-place.ts,
// foundry-9nm: a drawer opening or closing).
//
// A pane showing the kitchen sink or the Registries gallery (`view`, decision 20) carries `data-sink`: "loading" from
// its first paint until every specimen the view mounts after it is in (in both panes at once), then "complete"
// (./sections/later.tsx; foundry-6as). Specs and
// `foundry check --url` wait for "complete" before they read the whole sink. Set on the element directly, so the change
// re-renders nothing.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toCssVars, type Bundle, type ModeName } from "@foundry/engine";
import { CatalogProvider, addIconData, componentVars } from "@foundry/catalog";
import "./fonts";
// The catalog stylesheet comes in through preview.css (@import): one Tailwind build, one copy on the page.
import "./preview.css";
import { KitchenSink } from "./KitchenSink";
import { unsetBannerText } from "./editing";
import { sourceMode, themeSlug } from "./params";
import { LUCIDE_ICONS } from "./icons-lucide.gen";
import { alignPane, layOutParts } from "./align";
import { keepPlace } from "./keep-place";
import { onSinkStatus, sinkStatus } from "./sections/later";
import { GalleryView } from "./gallery/GalleryView";
import type { PreviewView } from "./view";

addIconData(LUCIDE_ICONS as unknown as Parameters<typeof addIconData>[0]);

export interface PreviewPaneProps {
  bundle: Bundle;
  mode: ModeName;
  /** What the pane shows; the kitchen sink (or the Registries gallery, by `view`) when omitted. */
  children?: ReactNode;
  /** The sink, or the Registries gallery (decision 20). */
  view?: PreviewView;
  className?: string;
}

export function PreviewPane({ bundle, mode, children, className, view = "sink" }: PreviewPaneProps) {
  const source = sourceMode(bundle, mode);
  const { style, attrs } = useMemo(() => {
    const { vars, attrs } = toCssVars(bundle, mode);
    const style = Object.fromEntries([...vars, ...componentVars(bundle.components)]) as CSSProperties;
    return { style, attrs };
  }, [bundle, mode]);
  const ref = useRef<HTMLDivElement>(null);
  // The pane element is the overlay container, and the catalog's context has it from the sink's first render: the pane
  // box commits first, a layout effect reads its element, and what the pane shows renders in the same task, before any
  // paint. (Set from the ref after the sink was in, the container changed the context once, and every overlay, icon and
  // chart under it rendered a second time inside the first paint's task: about 0.6 s of the cold start, foundry-p8c.)
  const [scope, setScope] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => setScope(ref.current), []);
  const unset = source !== mode;
  const showsSink = children === undefined;
  // The gallery's parts arrive after its module loads: the pane is paired with its twin again once they are in.
  const [parts, setParts] = useState(0);
  const partsIn = useCallback(() => setParts((n) => n + 1), []);
  useEffect(() => {
    if (!scope || !showsSink) return;
    // "complete" once every specimen is in and every skipping part has been laid out once (./align.ts, layOutParts).
    let cancelLayout = () => {};
    const mark = () => {
      const status = sinkStatus();
      cancelLayout();
      if (status !== "complete") return scope.setAttribute("data-sink", status);
      if (!scope.hasAttribute("data-sink")) scope.setAttribute("data-sink", "loading");
      cancelLayout = layOutParts(scope, () => scope.setAttribute("data-sink", "complete"));
    };
    mark();
    const off = onSinkStatus(mark);
    return () => {
      cancelLayout();
      off();
      scope.removeAttribute("data-sink");
    };
  }, [scope, showsSink]);
  useEffect(() => {
    if (!scope) return;
    const unalign = alignPane(scope);
    const unkeep = keepPlace(scope);
    return () => {
      unalign();
      unkeep();
    };
  }, [scope, view, parts]);
  // What the pane shows reads the theme through the pane's variables and attributes and the catalog's context, never
  // through props, so it is one element across edits: a token edit re-renders the pane box, not the sink or the gallery
  // under it (foundry-d2h: the Registries gallery re-rendered whole on every applied key, 1.7 s once complete).
  const shown = useMemo(
    () => children ?? (view === "registries" ? <GalleryView onReady={partsIn} /> : <KitchenSink />),
    [children, view, partsIn],
  );

  return (
    <div
      ref={ref}
      className={className ? `fpv-pane ${className}` : "fpv-pane"}
      data-testid={`foundry-preview-${mode}`}
      data-foundry-theme={themeSlug(bundle)}
      data-mode={mode}
      data-unset={unset ? "true" : undefined}
      {...attrs}
      style={style}
    >
      <CatalogProvider components={bundle.components} portalContainer={scope} icons={bundle.icons?.library}>
        {unset && (
          // The banner element holds the space under its box too, so the panes are offset by exactly the banner's
          // height (foundry-e9t: the same section sits at the same height in both, give or take the banner).
          <div className="fpv-unset" role="note" data-testid="foundry-unset-banner">
            <div className="fpv-unset__box">
              <strong className="fpv-unset__tag">{mode === "dark" ? "Dark" : "Light"} · unset</strong>
              <span>{unsetBannerText(source)}</span>
            </div>
          </div>
        )}
        {scope && shown}
      </CatalogProvider>
    </div>
  );
}
