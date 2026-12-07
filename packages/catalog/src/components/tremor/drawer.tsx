// Tremor Drawer [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-drawer` (shadcn core has `drawer`). Foundry patch
// (foundry-eh9): **Radix Dialog → Base UI Dialog** (Tremor's drawer is a dialog docked to the right: Root, Trigger,
// Close, Portal, Backdrop for Radix's Overlay, Popup for Content, Title, Description; Radix's `asChild` close → Base
// UI's `render`); the portal is the pane (the catalog's CatalogProvider container), and inside one the backdrop covers
// only the pane's visible part and the drawer docks to that part's right edge, as tall as it (hooks/
// use-container-frame, as the core sheet), so the light pane's drawer never sits over the dark pane; an exported
// component docks to the viewport as shipped. The backdrop's black/30 → `foreground` at 10 % (the catalog's overlays);
// the drawer's white / #090E1A fill → `popover` with `popover-foreground` text, gray-200 / 900 lines → `border`,
// `shadow-lg` → --shadow-lg; title gray-900 / 50 → `popover-foreground`, description gray-500 → `muted-foreground`;
// the header's close is Tremor's Button (ghost, ./button) with the catalog's Icon (functional, labelled "Close": the
// Remix glyph had no name), its own gray hover override dropped (the family draws it); Tremor's own keyframes →
// tw-animate-css's fade and slide from the right; focus outline → `ring` (lib/tremor/focus-ring).

import * as React from "react"
import { Dialog as DrawerPrimitives } from "@base-ui/react/dialog"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Icon } from "@foundry/catalog/components/icon"
import { Button } from "@foundry/catalog/components/tremor/button"
import { frameBox, useContainerFrame, withStyle } from "@foundry/catalog/hooks/use-container-frame"
import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"

const Drawer = (props: DrawerPrimitives.Root.Props) => {
  return <DrawerPrimitives.Root {...props} />
}
Drawer.displayName = "Drawer"

type DrawerTriggerProps = Omit<DrawerPrimitives.Trigger.Props, "className"> & { className?: string }

const DrawerTrigger = React.forwardRef<HTMLButtonElement, DrawerTriggerProps>(({ className, ...props }, ref) => {
  return <DrawerPrimitives.Trigger ref={ref} className={cx(className)} {...props} />
})
DrawerTrigger.displayName = "Drawer.Trigger"

type DrawerCloseProps = Omit<DrawerPrimitives.Close.Props, "className"> & { className?: string }

const DrawerClose = React.forwardRef<HTMLButtonElement, DrawerCloseProps>(({ className, ...props }, ref) => {
  return <DrawerPrimitives.Close ref={ref} className={cx(className)} {...props} />
})
DrawerClose.displayName = "Drawer.Close"

const DrawerPortal = (props: DrawerPrimitives.Portal.Props) => {
  const { portalContainer } = useCatalog()
  return <DrawerPrimitives.Portal container={portalContainer ?? undefined} {...props} />
}

DrawerPortal.displayName = "DrawerPortal"

type DrawerOverlayProps = Omit<DrawerPrimitives.Backdrop.Props, "className"> & { className?: string }

const DrawerOverlay = React.forwardRef<HTMLDivElement, DrawerOverlayProps>(
  ({ className, style, ...props }, forwardedRef) => {
    const frame = useContainerFrame()
    return (
      <DrawerPrimitives.Backdrop
        ref={forwardedRef}
        className={cx(
          // base
          "fixed inset-0 z-50 overflow-y-auto",
          // background color
          "bg-foreground/10",
          // transition
          "duration-400 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          className,
        )}
        style={withStyle(frameBox(frame), style)}
        {...props}
      />
    )
  },
)

DrawerOverlay.displayName = "DrawerOverlay"

type DrawerContentProps = Omit<DrawerPrimitives.Popup.Props, "className"> & { className?: string }

const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(
  ({ className, style, ...props }, forwardedRef) => {
    const frame = useContainerFrame()
    // inside a pane: docked to the right edge of its visible part, 8px in (Tremor's inset-2)
    const docked = frame && {
      inset: "auto",
      top: frame.top + 8,
      left: "auto",
      right: document.documentElement.clientWidth - (frame.left + frame.width) + 8,
      height: Math.max(frame.height - 16, 0),
      width: `min(32rem, ${Math.max(frame.width - 16, 0)}px)`,
      maxWidth: "none",
    }
    return (
      <DrawerPortal>
        <DrawerOverlay />
        <DrawerPrimitives.Popup
          ref={forwardedRef}
          className={cx(
            // base
            "fixed inset-y-2 z-50 mx-auto flex w-[95vw] flex-1 flex-col overflow-y-auto rounded-md border p-4 shadow-(--shadow-lg) focus:outline-hidden max-sm:inset-x-2 sm:inset-y-2 sm:right-2 sm:max-w-lg sm:p-6",
            // border color
            "border-border",
            // background color
            "bg-popover text-popover-foreground",
            // transition
            "data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-right data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-right",
            focusRing,
            className,
          )}
          style={withStyle(docked, style)}
          tremor-id="tremor-raw"
          {...props}
        />
      </DrawerPortal>
    )
  },
)

DrawerContent.displayName = "DrawerContent"

const DrawerHeader = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className="flex items-start justify-between gap-x-4 border-b border-border pb-4"
        {...props}
      >
        <div className={cx("mt-1 flex flex-col gap-y-1", className)}>
          {children}
        </div>
        <DrawerPrimitives.Close
          render={<Button variant="ghost" className="aspect-square p-1" aria-label="Close" />}
        >
          <Icon name="x" className="size-6" aria-hidden="true" data-foundry-icon="functional" />
        </DrawerPrimitives.Close>
      </div>
    )
  },
)

DrawerHeader.displayName = "Drawer.Header"

type DrawerTitleProps = Omit<DrawerPrimitives.Title.Props, "className"> & { className?: string }

const DrawerTitle = React.forwardRef<HTMLHeadingElement, DrawerTitleProps>(({ className, ...props }, forwardedRef) => (
  <DrawerPrimitives.Title
    ref={forwardedRef}
    className={cx(
      // base
      "text-base font-semibold",
      // text color
      "text-popover-foreground",
      className,
    )}
    {...props}
  />
))

DrawerTitle.displayName = "DrawerTitle"

const DrawerBody = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, ...props }, ref) => {
    return <div ref={ref} className={cx("flex-1 py-4", className)} {...props} />
  },
)
DrawerBody.displayName = "Drawer.Body"

type DrawerDescriptionProps = Omit<DrawerPrimitives.Description.Props, "className"> & { className?: string }

const DrawerDescription = React.forwardRef<HTMLParagraphElement, DrawerDescriptionProps>(
  ({ className, ...props }, forwardedRef) => {
    return (
      <DrawerPrimitives.Description
        ref={forwardedRef}
        className={cx("text-muted-foreground", className)}
        {...props}
      />
    )
  },
)

DrawerDescription.displayName = "DrawerDescription"

const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cx(
        "flex flex-col-reverse border-t border-border pt-4 sm:flex-row sm:justify-end sm:space-x-2",
        className,
      )}
      {...props}
    />
  )
}

DrawerFooter.displayName = "DrawerFooter"

/** The same components under their source's name, for a page that also uses the catalog's core Drawer. */
const TremorDrawer = Drawer
const TremorDrawerBody = DrawerBody
const TremorDrawerClose = DrawerClose
const TremorDrawerContent = DrawerContent
const TremorDrawerDescription = DrawerDescription
const TremorDrawerFooter = DrawerFooter
const TremorDrawerHeader = DrawerHeader
const TremorDrawerTitle = DrawerTitle
const TremorDrawerTrigger = DrawerTrigger

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  TremorDrawer,
  TremorDrawerBody,
  TremorDrawerClose,
  TremorDrawerContent,
  TremorDrawerDescription,
  TremorDrawerFooter,
  TremorDrawerHeader,
  TremorDrawerTitle,
  TremorDrawerTrigger,
}
