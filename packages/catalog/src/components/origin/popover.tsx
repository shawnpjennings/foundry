"use client";

// Origin UI (coss ui) Popover — installed with shadcn@4.21.0 from @coss/popover (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-popover` (shadcn core has `popover`). Foundry patch: the popup portals into
// the CatalogProvider container (the pane), positioned fixed with the pane as its collision boundary, so it opens
// inside the pane it came from (as the core popover); its stock shadow → `--shadow-lg`, the inner hairline (Tailwind
// palette black / white) dropped.
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { useCatalog } from "@foundry/catalog/components/catalog-provider";

export const PopoverCreateHandle: typeof PopoverPrimitive.createHandle =
  PopoverPrimitive.createHandle;

export const Popover: typeof PopoverPrimitive.Root = PopoverPrimitive.Root;

export function PopoverTrigger({
  className,
  children,
  ...props
}: PopoverPrimitive.Trigger.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Trigger
      className={className}
      data-slot="popover-trigger"
      {...props}
    >
      {children}
    </PopoverPrimitive.Trigger>
  );
}

export function PopoverPopup({
  children,
  className,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  alignOffset = 0,
  tooltipStyle = false,
  anchor,
  portalProps,
  ...props
}: PopoverPrimitive.Popup.Props & {
  portalProps?: PopoverPrimitive.Portal.Props;
  side?: PopoverPrimitive.Positioner.Props["side"];
  align?: PopoverPrimitive.Positioner.Props["align"];
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"];
  tooltipStyle?: boolean;
  anchor?: PopoverPrimitive.Positioner.Props["anchor"];
}): React.ReactElement {
  const { portalContainer } = useCatalog();
  return (
    <PopoverPrimitive.Portal container={portalContainer ?? undefined} {...portalProps}>
      <PopoverPrimitive.Positioner
        collisionBoundary={portalContainer ?? undefined}
        positionMethod={portalContainer ? "fixed" : undefined}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] data-[instant]:transition-none"
        data-slot="popover-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          className={cn(
            "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-(--shadow-lg) outline-none transition-[width,height,scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] has-data-[slot=calendar]:rounded-xl has-data-[slot=calendar]:before:rounded-[calc(var(--radius-xl)-1px)] data-[starting-style]:scale-98 data-[starting-style]:opacity-0",
            tooltipStyle &&
              "w-fit text-balance rounded-md text-xs shadow-(--shadow-md) before:rounded-[calc(var(--radius-md)-1px)]",
            className,
          )}
          data-slot="popover-popup"
          {...props}
        >
          <PopoverPrimitive.Viewport
            className={cn(
              "relative size-full max-h-(--available-height) overflow-clip px-(--viewport-inline-padding) py-4 [--viewport-inline-padding:--spacing(4)] has-data-[slot=calendar]:p-2 data-[instant]:transition-none **:data-[current]:data-[ending-style]:opacity-0 **:data-[current]:data-[starting-style]:opacity-0 **:data-[previous]:data-[ending-style]:opacity-0 **:data-[previous]:data-[starting-style]:opacity-0 **:data-[current]:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-[previous]:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-[current]:opacity-100 **:data-[previous]:opacity-100 **:data-[current]:transition-opacity **:data-[previous]:transition-opacity",
              tooltipStyle
                ? "py-1 [--viewport-inline-padding:--spacing(2)]"
                : "not-data-[transitioning]:overflow-y-auto",
            )}
            data-slot="popover-viewport"
          >
            {children}
          </PopoverPrimitive.Viewport>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export function PopoverClose({
  ...props
}: PopoverPrimitive.Close.Props): React.ReactElement {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export function PopoverTitle({
  className,
  ...props
}: PopoverPrimitive.Title.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Title
      className={cn("font-semibold text-lg leading-none", className)}
      data-slot="popover-title"
      {...props}
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="popover-description"
      {...props}
    />
  );
}

export { PopoverPrimitive, PopoverPopup as PopoverContent };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  PopoverCreateHandle as OriginPopoverCreateHandle,
  Popover as OriginPopover,
  PopoverTrigger as OriginPopoverTrigger,
  PopoverPopup as OriginPopoverPopup,
  PopoverClose as OriginPopoverClose,
  PopoverTitle as OriginPopoverTitle,
  PopoverDescription as OriginPopoverDescription,
  PopoverPopup as OriginPopoverContent,
};
