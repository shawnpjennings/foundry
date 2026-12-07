// Tremor Popover [v0.0.3] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-popover` (shadcn core has `popover`). Foundry patch
// (foundry-eh9): **Radix Popover → Base UI Popover** (Root, Trigger, Close, Portal, Positioner, Popup; Radix's Anchor
// is the Positioner's `anchor`, set by PopoverAnchor through the root; `avoidCollisions` is Base UI's default
// collision handling); the popup portals into the pane (the catalog's CatalogProvider container), positioned fixed
// with the pane as its collision boundary, so it opens inside the pane it came from (an exported component positions
// as shipped); Radix's available-height variable → Base UI's `--available-height`; white / gray-950 fill → `popover`
// with `popover-foreground` text, gray-200 / 800 line → `border`, `shadow-md` → --shadow-md; Tremor's own keyframes →
// tw-animate-css's fade and slide; the wheel-to-arrow-key workaround for a Radix issue is not needed and dropped.

import React from "react"
import { Popover as PopoverPrimitives } from "@base-ui/react/popover"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { cx } from "@foundry/catalog/lib/tremor/cx"

/** The element a PopoverAnchor registers, for the popup to position against (Radix's Anchor). */
const PopoverAnchorContext = React.createContext<[HTMLElement | null, (el: HTMLElement | null) => void]>([null, () => {}])

const Popover = (props: PopoverPrimitives.Root.Props) => {
  const anchor = React.useState<HTMLElement | null>(null)
  return (
    <PopoverAnchorContext.Provider value={anchor}>
      <PopoverPrimitives.Root {...props} />
    </PopoverAnchorContext.Provider>
  )
}

Popover.displayName = "Popover"

const PopoverTrigger = React.forwardRef<HTMLButtonElement, PopoverPrimitives.Trigger.Props>((props, forwardedRef) => {
  return <PopoverPrimitives.Trigger ref={forwardedRef} {...props} />
})

PopoverTrigger.displayName = "PopoverTrigger"

const PopoverAnchor = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>((props, forwardedRef) => {
  const [, setAnchor] = React.useContext(PopoverAnchorContext)
  const ref = React.useCallback(
    (el: HTMLDivElement | null) => {
      setAnchor(el)
      if (typeof forwardedRef === "function") forwardedRef(el)
      else if (forwardedRef) forwardedRef.current = el
    },
    [forwardedRef, setAnchor],
  )
  return <div ref={ref} {...props} />
})

PopoverAnchor.displayName = "PopoverAnchor"

const PopoverClose = React.forwardRef<HTMLButtonElement, PopoverPrimitives.Close.Props>((props, forwardedRef) => {
  return <PopoverPrimitives.Close ref={forwardedRef} {...props} />
})

PopoverClose.displayName = "PopoverClose"

type ContentProps = Omit<PopoverPrimitives.Popup.Props, "className"> &
  Pick<PopoverPrimitives.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"> & {
    className?: string
    /** Radix's name; Base UI always keeps the popup in view. */
    avoidCollisions?: boolean
  }

const PopoverContent = React.forwardRef<HTMLDivElement, ContentProps>(
  (
    {
      className,
      sideOffset = 10,
      side = "bottom",
      align = "center",
      alignOffset,
      collisionPadding,
      avoidCollisions: _avoidCollisions = true,
      ...props
    }: ContentProps,
    forwardedRef,
  ) => {
    const { portalContainer } = useCatalog()
    const [anchor] = React.useContext(PopoverAnchorContext)
    return (
      <PopoverPrimitives.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitives.Positioner
          sideOffset={sideOffset}
          side={side}
          align={align}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          anchor={anchor ?? undefined}
          positionMethod={portalContainer ? "fixed" : undefined}
          collisionBoundary={portalContainer ?? undefined}
          className="z-50"
        >
          <PopoverPrimitives.Popup
            ref={forwardedRef}
            className={cx(
              // base
              "max-h-(--available-height) min-w-60 overflow-hidden rounded-md border p-2.5 text-sm shadow-(--shadow-md)",
              // border color
              "border-border",
              // text color
              "text-popover-foreground",
              // background color
              "bg-popover",
              // transition
              "origin-(--transform-origin) outline-hidden",
              "data-open:animate-in data-open:fade-in-0 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-closed:animate-out data-closed:fade-out-0",
              className,
            )}
            tremor-id="tremor-raw"
            {...props}
          />
        </PopoverPrimitives.Positioner>
      </PopoverPrimitives.Portal>
    )
  },
)
PopoverContent.displayName = "PopoverContent"

/** The same components under their source's name, for a page that also uses the catalog's core Popover. */
const TremorPopover = Popover
const TremorPopoverAnchor = PopoverAnchor
const TremorPopoverClose = PopoverClose
const TremorPopoverContent = PopoverContent
const TremorPopoverTrigger = PopoverTrigger

export {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  TremorPopover,
  TremorPopoverAnchor,
  TremorPopoverClose,
  TremorPopoverContent,
  TremorPopoverTrigger,
}
