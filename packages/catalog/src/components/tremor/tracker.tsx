// Tremor Tracker [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local
// registry item registries/tremor/tremor-charts.json. Foundry patch (K4, foundry-mwz): Radix HoverCard →
// Base UI PreviewCard (same parts: root, trigger, portal, positioned content; the popup portals into the
// preview pane, like every catalog overlay); the popup is the tooltip's inverted block (foreground fill,
// canvas text) instead of gray-900 / white; the no-data block is `dim` (was gray-400); corners follow the
// bundle's radius ladder (were fixed 4px / 1px).
import React from "react"
import { PreviewCard as PreviewCardPrimitives } from "@base-ui/react/preview-card"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { cx } from "@foundry/catalog/lib/tremor/cx"

interface TrackerBlockProps {
  key?: string | number
  color?: string
  tooltip?: string
  hoverEffect?: boolean
  defaultBackgroundColor?: string
}

const Block = ({
  color,
  tooltip,
  defaultBackgroundColor,
  hoverEffect,
}: TrackerBlockProps) => {
  const [open, setOpen] = React.useState(false)
  const { portalContainer } = useCatalog()
  return (
    <PreviewCardPrimitives.Root
      open={open}
      onOpenChange={setOpen}
    >
      <PreviewCardPrimitives.Trigger
        delay={0}
        closeDelay={0}
        onClick={() => setOpen(true)}
        render={<div className="size-full overflow-hidden px-[0.5px] transition first:rounded-l-sm first:pl-0 last:rounded-r-sm last:pr-0 sm:px-px" />}
        tremor-id="tremor-raw"
      >
        <div
          className={cx(
            "size-full rounded-xs",
            color || defaultBackgroundColor,
            hoverEffect ? "hover:opacity-50" : "",
          )}
        />
      </PreviewCardPrimitives.Trigger>
      <PreviewCardPrimitives.Portal container={portalContainer ?? undefined}>
        <PreviewCardPrimitives.Positioner sideOffset={10} side="top" align="center" className="z-50">
          <PreviewCardPrimitives.Popup
            className={cx(
              // base
              "w-auto rounded-md px-2 py-1 text-sm shadow-(--shadow-md)",
              // text color
              "text-background",
              // background color
              "bg-foreground",
            )}
          >
            {tooltip}
          </PreviewCardPrimitives.Popup>
        </PreviewCardPrimitives.Positioner>
      </PreviewCardPrimitives.Portal>
    </PreviewCardPrimitives.Root>
  )
}

Block.displayName = "Block"

interface TrackerProps extends React.HTMLAttributes<HTMLDivElement> {
  data: TrackerBlockProps[]
  defaultBackgroundColor?: string
  hoverEffect?: boolean
}

const Tracker = React.forwardRef<HTMLDivElement, TrackerProps>(
  (
    {
      data = [],
      defaultBackgroundColor = "bg-dim",
      className,
      hoverEffect,
      ...props
    },
    forwardedRef,
  ) => {
    return (
      <div
        ref={forwardedRef}
        className={cx("group flex h-8 w-full items-center", className)}
        {...props}
      >
        {data.map((props, index) => (
          <Block
            key={props.key ?? index}
            defaultBackgroundColor={defaultBackgroundColor}
            hoverEffect={hoverEffect}
            {...props}
          />
        ))}
      </div>
    )
  },
)

Tracker.displayName = "Tracker"

export { Tracker, type TrackerBlockProps }
