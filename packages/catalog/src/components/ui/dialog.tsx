"use client"

// Dialog — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K2, foundry-uzl):
//   - The popup portals into the CatalogProvider container (the pane's theme scope), so an open dialog is themed
//     like the pane it opened from: Surface Lift (popover) fill, its text, the heading font for the title.
//   - Inside a container (the studio's preview pane) the backdrop covers only that pane's visible part and the
//     popup centres on it, so the light pane's dialog never sits over the dark pane. Without a container (an
//     exported component) it is the stock viewport-centred dialog.
//   - The stock `bg-black/10` backdrop, `ring-foreground/10` hairline and shadow are families.css rules on the
//     theme's roles and elevation tokens (a flat theme's dialog stays flat); the close glyph is the catalog's
//     Icon (functional).
import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Icon } from "@foundry/catalog/components/icon"
import { Button } from "@foundry/catalog/components/ui/button"

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  const { portalContainer } = useCatalog()
  return <DialogPrimitive.Portal data-slot="dialog-portal" container={portalContainer ?? undefined} {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

type Frame = { left: number; top: number; width: number; height: number }

/**
 * The visible part of the overlay container (viewport-clipped), measured while the dialog is open and kept
 * current on resize and scroll. Undefined without a container: the dialog is then the stock one.
 */
function useContainerFrame(): Frame | undefined {
  const { portalContainer } = useCatalog()
  const [frame, setFrame] = React.useState<Frame>()
  React.useLayoutEffect(() => {
    const el = portalContainer
    if (!el) return
    const measure = () => {
      // The container's box, clipped by the viewport and by every scrolling / clipping ancestor (the studio's
      // preview well scrolls under its header), so the frame is the part of the pane a person can see.
      const r = el.getBoundingClientRect()
      let left = Math.max(r.left, 0)
      let top = Math.max(r.top, 0)
      let right = Math.min(r.right, window.innerWidth)
      let bottom = Math.min(r.bottom, window.innerHeight)
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a)
        if (cs.overflowX === "visible" && cs.overflowY === "visible") continue
        const c = a.getBoundingClientRect()
        left = Math.max(left, c.left)
        top = Math.max(top, c.top)
        right = Math.min(right, c.right)
        bottom = Math.min(bottom, c.bottom)
      }
      const width = right - left
      const height = bottom - top
      setFrame(width > 0 && height > 0 ? { left, top, width, height } : undefined)
    }
    measure()
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", measure, true)
    return () => {
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", measure, true)
    }
  }, [portalContainer])
  return frame
}

type StyleProp<S> = React.CSSProperties | ((state: S) => React.CSSProperties | undefined) | undefined

/** `base` under the caller's own style (Base UI's style prop may be a function of the component state). */
function withStyle<S>(base: React.CSSProperties | undefined, style: StyleProp<S>): StyleProp<S> {
  if (!base) return style
  if (typeof style === "function") return (state: S) => ({ ...base, ...style(state) })
  return { ...base, ...style }
}

function DialogOverlay({
  className,
  style,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  const frame = useContainerFrame()
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      style={withStyle(frame && { inset: "auto", ...frame }, style)}
      {...props}
    />
  )
}

function DialogPopup({
  className,
  children,
  showCloseButton,
  style,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton: boolean
}) {
  const frame = useContainerFrame()
  const centred = frame && {
    left: frame.left + frame.width / 2,
    top: frame.top + frame.height / 2,
    maxWidth: `min(28rem, ${Math.max(frame.width - 32, 0)}px)`,
    maxHeight: `${Math.max(frame.height - 32, 0)}px`,
    overflowY: "auto" as const,
  }
  return (
    <DialogPrimitive.Popup
      data-slot="dialog-content"
      className={cn(
        "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-xl bg-popover p-6 text-sm text-popover-foreground duration-100 outline-none sm:max-w-md data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
        className
      )}
      style={withStyle(centred, style)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close
          data-slot="dialog-close"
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
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Popup>
  )
}

function DialogContent({
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPopup showCloseButton={showCloseButton} {...props} />
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-heading leading-none font-medium", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
