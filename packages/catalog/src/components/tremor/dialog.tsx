// Tremor Dialog [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-dialog` (shadcn core has `dialog`). Foundry patch
// (foundry-eh9): **Radix Dialog → Base UI Dialog** (Root, Trigger, Close, Portal, Backdrop for Radix's Overlay, Popup
// for Content, Title, Description; Base UI's backdrop and popup are siblings, where Tremor nested the content in the
// overlay); the portal is the pane (the catalog's CatalogProvider container), and inside one the backdrop covers only
// the pane's visible part and the popup centres on it (hooks/use-container-frame, as the core dialog), so the light
// pane's dialog never sits over the dark pane; an exported component is the stock viewport dialog. The backdrop's
// black/70 → `foreground` at 10 % (the catalog's overlays); the popup's white / #090E1A fill → `popover` with
// `popover-foreground` text (Surface Lift, as the core dialog), gray-200 / 900 line → `border`, `shadow-lg` →
// --shadow-lg; title gray-900 / 50 → `popover-foreground`, description gray-500 → `muted-foreground`; Tremor's own
// keyframes → tw-animate-css's fade and zoom; focus outline → `ring` (lib/tremor/focus-ring).

import React from "react"
import { Dialog as DialogPrimitives } from "@base-ui/react/dialog"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { frameBox, useContainerFrame, withStyle } from "@foundry/catalog/hooks/use-container-frame"
import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"

const Dialog = (props: DialogPrimitives.Root.Props) => {
  return <DialogPrimitives.Root {...props} />
}
Dialog.displayName = "Dialog"

const DialogTrigger = DialogPrimitives.Trigger

const DialogClose = DialogPrimitives.Close

const DialogPortal = (props: DialogPrimitives.Portal.Props) => {
  const { portalContainer } = useCatalog()
  return <DialogPrimitives.Portal container={portalContainer ?? undefined} {...props} />
}

DialogPortal.displayName = "DialogPortal"

type DialogOverlayProps = Omit<DialogPrimitives.Backdrop.Props, "className"> & { className?: string }

const DialogOverlay = React.forwardRef<HTMLDivElement, DialogOverlayProps>(
  ({ className, style, ...props }, forwardedRef) => {
    const frame = useContainerFrame()
    return (
      <DialogPrimitives.Backdrop
        ref={forwardedRef}
        className={cx(
          // base
          "fixed inset-0 z-50 overflow-y-auto",
          // background color
          "bg-foreground/10",
          // transition
          "data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          className,
        )}
        style={withStyle(frameBox(frame), style)}
        {...props}
      />
    )
  },
)

DialogOverlay.displayName = "DialogOverlay"

type DialogContentProps = Omit<DialogPrimitives.Popup.Props, "className"> & { className?: string }

const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, style, ...props }, forwardedRef) => {
    const frame = useContainerFrame()
    // inside a pane: centred on its visible part, never wider or taller than it
    const centred = frame && {
      left: frame.left + frame.width / 2,
      top: frame.top + frame.height / 2,
      maxWidth: `min(32rem, ${Math.max(frame.width - 32, 0)}px)`,
      maxHeight: `${Math.max(frame.height - 32, 0)}px`,
    }
    return (
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitives.Popup
          ref={forwardedRef}
          className={cx(
            // base
            "fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-md border p-6 shadow-(--shadow-lg)",
            // border color
            "border-border",
            // background color
            "bg-popover text-popover-foreground",
            // transition
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            focusRing,
            className,
          )}
          style={withStyle(centred, style)}
          tremor-id="tremor-raw"
          {...props}
        />
      </DialogPortal>
    )
  },
)

DialogContent.displayName = "DialogContent"

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cx("flex flex-col gap-y-1", className)} {...props} />
}

DialogHeader.displayName = "DialogHeader"

type DialogTitleProps = Omit<DialogPrimitives.Title.Props, "className"> & { className?: string }

const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ className, ...props }, forwardedRef) => (
    <DialogPrimitives.Title
      ref={forwardedRef}
      className={cx(
        // base
        "text-lg font-semibold",
        // text color
        "text-popover-foreground",
        className,
      )}
      {...props}
    />
  ),
)

DialogTitle.displayName = "DialogTitle"

type DialogDescriptionProps = Omit<DialogPrimitives.Description.Props, "className"> & { className?: string }

const DialogDescription = React.forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  ({ className, ...props }, forwardedRef) => {
    return (
      <DialogPrimitives.Description
        ref={forwardedRef}
        className={cx("text-muted-foreground", className)}
        {...props}
      />
    )
  },
)

DialogDescription.displayName = "DialogDescription"

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cx(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
        className,
      )}
      {...props}
    />
  )
}

DialogFooter.displayName = "DialogFooter"

/** The same components under their source's name, for a page that also uses the catalog's core Dialog. */
const TremorDialog = Dialog
const TremorDialogClose = DialogClose
const TremorDialogContent = DialogContent
const TremorDialogDescription = DialogDescription
const TremorDialogFooter = DialogFooter
const TremorDialogHeader = DialogHeader
const TremorDialogTitle = DialogTitle
const TremorDialogTrigger = DialogTrigger

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  TremorDialog,
  TremorDialogClose,
  TremorDialogContent,
  TremorDialogDescription,
  TremorDialogFooter,
  TremorDialogHeader,
  TremorDialogTitle,
  TremorDialogTrigger,
}
