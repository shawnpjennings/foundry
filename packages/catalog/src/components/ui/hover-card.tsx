"use client"

// Hover card — installed with shadcn@4.21.0 (base-vega, Base UI PreviewCard), adapted for Foundry (foundry-77j): the
// card portals into the CatalogProvider container (the pane's theme scope); its stock `shadow-md` and
// `ring-foreground/10` hairline are families.css rules on the theme's elevation token and border role.
// Inside a container the popup is positioned fixed and kept within the pane (its collision boundary), so opening it
// never scrolls the preview well (an absolute popup starts at the pane's top, where focus would scroll to) and never
// hangs over the next pane; without one (an exported component) it is positioned as shipped.

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"
import { cn } from "cn"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"

function HoverCard({ ...props }: PreviewCardPrimitive.Root.Props) {
  return <PreviewCardPrimitive.Root data-slot="hover-card" {...props} />
}

function HoverCardTrigger({ ...props }: PreviewCardPrimitive.Trigger.Props) {
  return (
    <PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  )
}

function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 4,
  ...props
}: PreviewCardPrimitive.Popup.Props &
  Pick<
    PreviewCardPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  const { portalContainer } = useCatalog()
  return (
    <PreviewCardPrimitive.Portal data-slot="hover-card-portal" container={portalContainer ?? undefined}>
      <PreviewCardPrimitive.Positioner
        positionMethod={portalContainer ? "fixed" : undefined}
        collisionBoundary={portalContainer ?? undefined}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PreviewCardPrimitive.Popup
          data-slot="hover-card-content"
          className={cn(
            "z-50 w-64 origin-(--transform-origin) rounded-lg bg-popover p-4 text-sm text-popover-foreground outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
