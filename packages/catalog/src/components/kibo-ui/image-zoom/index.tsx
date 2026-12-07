"use client";

// Kibo UI Image Zoom — installed with shadcn@4.21.0 from @kibo-ui/image-zoom (MIT), ported to a Base UI dialog (a named
// port, foundry-quz; the bead's AC 1). Upstream wraps react-medium-image-zoom, whose zoomed view is a modal <dialog> it
// portals into one page-level `[data-rmiz-portal]` element and opens in the browser's top layer: over the whole page,
// not inside a pane, and painted with the page's tokens (the library has no container option). Here the picture still
// zooms on a click (or Enter on the "Expand image" button that shows when it has focus) and unzooms on a click,
// Escape or "Minimize image", but the zoomed view is a Base UI dialog portaled into the CatalogProvider container (the
// pane's theme scope) and laid over that container's visible box only: the pane's canvas behind the picture, the
// pane's roles on its button. Without a container (an exported project with no pane) the view is the viewport. The
// API keeps upstream's names: `isZoomed` / `onZoomChange` (controlled), `zoomMargin`, `a11yNameButtonZoom`,
// `a11yNameButtonUnzoom`, `className`, `backdropClassName`.
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import { useCatalog } from "@foundry/catalog/components/catalog-provider";
import { Icon } from "@foundry/catalog/components/icon";
import { cn } from "@foundry/catalog/lib/utils";

export type ImageZoomProps = {
  /** The picture: an <img> (or any element) shown in place and, larger, when zoomed. */
  children: ReactNode;
  /** Controlled zoom state, as upstream's `isZoomed` / `onZoomChange`. */
  isZoomed?: boolean;
  onZoomChange?: (zoomed: boolean) => void;
  /** Space kept around the zoomed picture inside the view, px (upstream's default 0; 16 reads better in a pane). */
  zoomMargin?: number;
  a11yNameButtonZoom?: string;
  a11yNameButtonUnzoom?: string;
  className?: string;
  /** Classes for the zoomed view's backdrop (the pane's canvas behind the picture). */
  backdropClassName?: string;
};

type Box = { left: number; top: number; width: number; height: number };

/**
 * The container's box as far as it is on screen: clipped by the viewport and by every ancestor that clips or scrolls
 * (a pane scrolls inside the studio's well, under its header: the zoomed view stays in the part of the pane a person
 * sees). The viewport when there is no container.
 */
function visibleBox(container: HTMLElement | null | undefined): Box {
  let left = 0;
  let top = 0;
  let right = window.innerWidth;
  let bottom = window.innerHeight;
  for (let el: HTMLElement | null = container ?? null; el; el = el.parentElement) {
    if (el !== container && getComputedStyle(el).overflowY === "visible" && getComputedStyle(el).overflowX === "visible") continue;
    const r = el.getBoundingClientRect();
    left = Math.max(left, r.left + el.clientLeft);
    top = Math.max(top, r.top + el.clientTop);
    right = Math.min(right, el === container ? r.right : r.left + el.clientLeft + el.clientWidth);
    bottom = Math.min(bottom, el === container ? r.bottom : r.top + el.clientTop + el.clientHeight);
  }
  return { left, top, width: Math.max(right - left, 0), height: Math.max(bottom - top, 0) };
}

/** The picture again, at the size of the view (an <img> keeps its src and alt; anything else is cloned as it is). */
function zoomed(children: ReactNode): ReactNode {
  if (!isValidElement(children)) return children;
  const el = children as ReactElement<{ className?: string; src?: string; alt?: string; style?: CSSProperties }>;
  if (el.type === "img") {
    return <img alt={el.props.alt ?? ""} className="block max-h-full max-w-full cursor-zoom-out rounded-md object-contain" src={el.props.src} />;
  }
  return cloneElement(el, { className: cn(el.props.className, "max-h-full max-w-full cursor-zoom-out") });
}

export const ImageZoom = ({
  children,
  isZoomed,
  onZoomChange,
  zoomMargin = 16,
  a11yNameButtonZoom = "Expand image",
  a11yNameButtonUnzoom = "Minimize image",
  className,
  backdropClassName,
}: ImageZoomProps) => {
  const { portalContainer } = useCatalog();
  const [own, setOwn] = useState(false);
  const open = isZoomed ?? own;
  const [box, setBox] = useState<Box | null>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const setOpen = useCallback(
    (next: boolean) => {
      if (next) setBox(visibleBox(portalContainer));
      if (isZoomed === undefined) setOwn(next);
      onZoomChange?.(next);
    },
    [isZoomed, onZoomChange, portalContainer],
  );

  return (
    <div className={cn("relative inline-block max-w-full", className)} data-slot="image-zoom">
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the picture is a pointer target; the button below is the keyboard's */}
      <div className="cursor-zoom-in" onClick={() => setOpen(true)}>
        {children}
      </div>
      <button
        aria-label={a11yNameButtonZoom}
        className="absolute top-2.5 right-2.5 inline-flex size-10 items-center justify-center rounded-4xl border-none bg-background p-2 text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring [&:not(:focus)]:pointer-events-none [&:not(:focus)]:size-px [&:not(:focus)]:overflow-hidden [&:not(:focus)]:p-0 [&:not(:focus)]:[clip-path:inset(50%)]"
        onClick={() => setOpen(true)}
        ref={zoomButton}
        type="button"
      >
        <Icon aria-hidden="true" data-foundry-icon="functional" name="zoom-in" size={20} />
      </button>
      <DialogPrimitive.Root onOpenChange={setOpen} open={open}>
        <DialogPrimitive.Portal container={portalContainer ?? undefined}>
          <DialogPrimitive.Popup
            aria-label={a11yNameButtonUnzoom}
            className={cn(
              "fixed z-50 flex items-center justify-center overflow-hidden bg-background text-foreground outline-none",
              "transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none",
              backdropClassName,
            )}
            data-slot="image-zoom-view"
            finalFocus={zoomButton}
            style={box ? { left: box.left, top: box.top, width: box.width, height: box.height, padding: zoomMargin } : undefined}
          >
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the button close it from the keyboard */}
            <div className="flex size-full items-center justify-center" onClick={() => setOpen(false)}>
              {zoomed(children)}
            </div>
            <DialogPrimitive.Close
              aria-label={a11yNameButtonUnzoom}
              className="absolute top-3 right-3 inline-flex size-10 cursor-zoom-out items-center justify-center rounded-4xl border border-border bg-background p-2 text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Icon aria-hidden="true" data-foundry-icon="functional" name="zoom-out" size={20} />
            </DialogPrimitive.Close>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
};
