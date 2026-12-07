"use client"

// Tooltip — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K1, foundry-7dg):
// the bundle's tooltip settings drive it (CatalogProvider): open/close delay, whether an arrow is
// drawn at all (`arrow: none` renders no arrow element) and its size; the popup portals into the
// provider's container (its own theme scope), kept within it (foundry-d16: the pane is its collision boundary, as
// the overlays of foundry-77j). Fill, font and max width read families.css.
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { cn } from "cn"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { hasArrow, msOf } from "@foundry/catalog/lib/settings"

function TooltipProvider({ delay, closeDelay, ...props }: TooltipPrimitive.Provider.Props) {
  const tooltip = useCatalog().components?.tooltip
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={delay ?? msOf(tooltip?.delay) ?? 0}
      closeDelay={closeDelay ?? msOf(tooltip?.closeDelay)}
      {...props}
    />
  )
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ delay, closeDelay, ...props }: TooltipPrimitive.Trigger.Props) {
  const tooltip = useCatalog().components?.tooltip
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      delay={delay ?? msOf(tooltip?.delay)}
      closeDelay={closeDelay ?? msOf(tooltip?.closeDelay)}
      {...props}
    />
  )
}

function TooltipContent({
  className,
  side = "top",
  sideOffset,
  align = "center",
  alignOffset = 0,
  arrowProps,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    /** Props for the arrow element (rendered only when the bundle's tooltip has an arrow). */
    arrowProps?: TooltipPrimitive.Arrow.Props & Record<`data-${string}`, string>
  }) {
  const { components, portalContainer } = useCatalog()
  const arrow = components?.tooltip?.arrow
  const drawn = hasArrow(arrow)
  return (
    <TooltipPrimitive.Portal container={portalContainer ?? undefined}>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset ?? (drawn ? 4 + Math.ceil((parseFloat(arrow) || 0) * Math.SQRT1_2) : 4)}
        collisionBoundary={portalContainer ?? undefined}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex w-fit origin-(--transform-origin) items-center gap-1.5 px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          {children}
          {drawn && (
            <TooltipPrimitive.Arrow
              data-slot="tooltip-arrow"
              {...arrowProps}
              className={cn("z-50", arrowProps?.className as string | undefined)}
            />
          )}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
