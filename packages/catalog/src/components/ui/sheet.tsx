"use client"

// Sheet — installed with shadcn@4.21.0 (base-vega, Base UI Dialog), adapted for Foundry (foundry-77j), as K2's dialog:
//   - The sheet portals into the CatalogProvider container (the pane's theme scope), so it is themed like the pane it
//     opened from (Surface Lift fill and text, the heading font for the title).
//   - Inside a container (the studio's preview pane) the backdrop covers only that pane's visible part and the sheet
//     slides in against that part's edge, so the light pane's sheet never sits over the dark pane. Without a container
//     (an exported component) it is the stock viewport sheet.
//   - The stock `bg-black/10` backdrop and `shadow-lg` are families.css rules on the theme's roles and elevation token;
//     the close glyph is the catalog's Icon (functional).
// Its bare presence variants (`data-ending-style:` and the like) are written in Tailwind's bracket form
// (`data-[ending-style]:`, the same `&[data-ending-style]` selector), so the export's tailwind.css needs no definition for them.

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Button } from "@foundry/catalog/components/ui/button"
import { frameBox, useContainerFrame, withStyle, type Frame } from "@foundry/catalog/hooks/use-container-frame"
import { Icon } from "@foundry/catalog/components/icon"

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  const { portalContainer } = useCatalog()
  return <SheetPrimitive.Portal data-slot="sheet-portal" container={portalContainer ?? undefined} {...props} />
}

function SheetOverlay({ className, style, ...props }: SheetPrimitive.Backdrop.Props) {
  const frame = useContainerFrame()
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      style={withStyle(frameBox(frame), style)}
      {...props}
    />
  )
}

type Side = "top" | "right" | "bottom" | "left"

/** The sheet against one edge of the frame (the pane's visible part) instead of the viewport's. */
function sheetBox(frame: Frame | undefined, side: Side): React.CSSProperties | undefined {
  if (!frame) return undefined
  const across = side === "left" || side === "right"
  return {
    inset: "auto",
    ...(across
      ? { top: frame.top, height: frame.height, width: `min(24rem, ${frame.width * 0.75}px)` }
      : { left: frame.left, width: frame.width, maxHeight: frame.height }),
    // right / bottom from the viewport's own edges (fixed boxes are laid out in the viewport, scrollbars excluded), so
    // the slide (Tailwind's translate) is left to the classes
    ...(side === "left" && { left: frame.left }),
    ...(side === "right" && { right: document.documentElement.clientWidth - (frame.left + frame.width) }),
    ...(side === "top" && { top: frame.top }),
    ...(side === "bottom" && { bottom: document.documentElement.clientHeight - (frame.top + frame.height) }),
  }
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  style,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: Side
  showCloseButton?: boolean
}) {
  const frame = useContainerFrame()
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground transition duration-200 ease-in-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-[ending-style]:translate-y-[2.5rem] data-[side=bottom]:data-[starting-style]:translate-y-[2.5rem] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-[ending-style]:translate-x-[-2.5rem] data-[side=left]:data-[starting-style]:translate-x-[-2.5rem] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-[ending-style]:translate-x-[2.5rem] data-[side=right]:data-[starting-style]:translate-x-[2.5rem] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-[ending-style]:translate-y-[-2.5rem] data-[side=top]:data-[starting-style]:translate-y-[-2.5rem] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className
        )}
        style={withStyle(sheetBox(frame, side), style)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-4 right-4"
                size="icon-sm"
              />
            }
          >
            <Icon name="x" data-foundry-icon="functional" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-heading font-medium text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
