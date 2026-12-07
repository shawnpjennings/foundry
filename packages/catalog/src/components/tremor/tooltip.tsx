// Tremor Tooltip [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): **Radix Tooltip → Base UI Tooltip** (Root,
// Trigger, Portal, Positioner, Popup, Arrow: the same one-component API, `content` beside the trigger; Radix's
// `asChild` is Base UI's `render`, and `asChild` on a single child still works); the popup portals into the pane
// (the catalog's CatalogProvider container), positioned fixed with the pane as its collision boundary, so it opens
// inside the pane it came from; the open delay is the bundle's tooltip delay when `delayDuration` is not given (was a
// fixed 150 ms), and the arrow is drawn only when the bundle's tooltip has one; the inverted block gray-900 / 50 →
// `foreground` fill with `background` text (the catalog tooltip's), its stock shadow → --shadow-md; Tremor's own
// keyframes (not in this catalog) → tw-animate-css's fade and slide.

import React from "react"
import { Tooltip as TooltipPrimitives } from "@base-ui/react/tooltip"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { hasArrow, msOf } from "@foundry/catalog/lib/settings"
import { cx } from "@foundry/catalog/lib/tremor/cx"

interface TooltipProps
  extends Omit<TooltipPrimitives.Popup.Props, "content" | "onClick" | "render" | "children"> {
  content: React.ReactNode
  children?: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  side?: "bottom" | "left" | "top" | "right"
  sideOffset?: number
  showArrow?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Open delay in ms (Radix's name); the bundle's tooltip delay when unset. */
  delayDuration?: number
  /** Radix's asChild: the single child is the trigger. */
  asChild?: boolean
  /** Base UI's trigger element (the CLI's form of `asChild`). */
  render?: TooltipPrimitives.Trigger.Props["render"]
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      children,
      className,
      content,
      delayDuration,
      defaultOpen,
      open,
      onClick,
      onOpenChange,
      showArrow = true,
      side,
      sideOffset = 10,
      asChild,
      render,
      ...props
    }: TooltipProps,
    forwardedRef,
  ) => {
    const { components, portalContainer } = useCatalog()
    const settings = components?.tooltip
    const drawArrow = showArrow && (settings?.arrow === undefined || hasArrow(settings.arrow))
    const childAsTrigger = asChild && React.isValidElement(children)
    return (
      <TooltipPrimitives.Provider delay={delayDuration ?? msOf(settings?.delay) ?? 150}>
        <TooltipPrimitives.Root
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
          tremor-id="tremor-raw"
        >
          {childAsTrigger ? (
            <TooltipPrimitives.Trigger
              onClick={onClick}
              closeDelay={msOf(settings?.closeDelay)}
              render={children as React.ReactElement<Record<string, unknown>>}
            />
          ) : (
            <TooltipPrimitives.Trigger onClick={onClick} closeDelay={msOf(settings?.closeDelay)} render={render}>
              {children}
            </TooltipPrimitives.Trigger>
          )}
          <TooltipPrimitives.Portal container={portalContainer ?? undefined}>
            <TooltipPrimitives.Positioner
              side={side}
              sideOffset={sideOffset}
              align="center"
              positionMethod={portalContainer ? "fixed" : undefined}
              collisionBoundary={portalContainer ?? undefined}
              className="z-50"
            >
              <TooltipPrimitives.Popup
                ref={forwardedRef}
                className={cx(
                  // base
                  "max-w-60 select-none rounded-md px-2.5 py-1.5 text-sm leading-5 shadow-(--shadow-md)",
                  // text color
                  "text-background",
                  // background color
                  "bg-foreground",
                  // transition
                  "origin-(--transform-origin) data-open:animate-in data-open:fade-in-0 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-closed:animate-out data-closed:fade-out-0",
                  className,
                )}
                {...props}
              >
                {content}
                {drawArrow ? (
                  <TooltipPrimitives.Arrow
                    className="flex data-[side=bottom]:-top-[7px] data-[side=bottom]:rotate-180 data-[side=left]:-right-[9.5px] data-[side=left]:-rotate-90 data-[side=right]:-left-[9.5px] data-[side=right]:rotate-90 data-[side=top]:-bottom-[7px]"
                  >
                    <svg width={12} height={7} viewBox="0 0 30 10" preserveAspectRatio="none" aria-hidden="true" className="block fill-foreground">
                      <polygon points="0,0 30,0 15,10" />
                    </svg>
                  </TooltipPrimitives.Arrow>
                ) : null}
              </TooltipPrimitives.Popup>
            </TooltipPrimitives.Positioner>
          </TooltipPrimitives.Portal>
        </TooltipPrimitives.Root>
      </TooltipPrimitives.Provider>
    )
  },
)

Tooltip.displayName = "Tooltip"

/** The same component under its source's name, for a page that also uses the catalog's core Tooltip. */
const TremorTooltip = Tooltip

export { Tooltip, TremorTooltip, type TooltipProps }
