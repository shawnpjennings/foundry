"use client"

// Toast — installed with shadcn@4.21.0 (base-vega, Base UI Toast), adapted for Foundry (foundry-77j): the stack portals
// into the CatalogProvider container (the pane's theme scope) and, inside one, sits in the corner of the pane's
// visible part, so each pane's toasts are themed like it and stay over it; the stock `shadow-lg` is a families.css
// rule on the theme's elevation token; the status and close glyphs are the catalog's Icon (functional), memoised
// (ToastGlyph: Base UI re-measures a toast on every DOM change in its content, and a re-rendered Iconify icon made
// one, so an unmemoised glyph re-rendered the toast without end and hung the page). Not
// deprecated: shadcn's Base UI docs send /docs/components/base/sonner to this page (308), while the registry still
// lists sonner (installed beside it). A host showing several themed scopes gives each its own manager
// (`createToastManager()` → `<Toaster toastManager>`), since the exported `toast` is one manager for the page.
// Its bare presence variants (`data-ending-style:` and the like) are written in Tailwind's bracket form
// (`data-[ending-style]:`, the same `&[data-ending-style]` selector), so the export's tailwind.css needs no definition for them.
import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "cn"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Button } from "@foundry/catalog/components/ui/button"
import { useContainerFrame, withStyle } from "@foundry/catalog/hooks/use-container-frame"
import { Icon, type IconGlyph } from "@foundry/catalog/components/icon"

const toast = ToastPrimitive.createToastManager()

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  const { portalContainer } = useCatalog()
  return <ToastPrimitive.Portal data-slot="toast-portal" container={portalContainer ?? undefined} {...props} />
}

function ToastViewport({ className, style, ...props }: ToastPrimitive.Viewport.Props) {
  // In a container the stack sits in the bottom-right corner of the pane's visible part instead of the window's.
  const frame = useContainerFrame()
  const corner = frame && {
    inset: "auto",
    right: document.documentElement.clientWidth - (frame.left + frame.width) + 16,
    bottom: document.documentElement.clientHeight - (frame.top + frame.height) + 16,
    width: `min(24rem, ${Math.max(frame.width - 32, 0)}px)`,
    marginInline: 0,
  }
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full",
        className
      )}
      style={withStyle(corner, style)}
      {...props}
    />
  )
}

function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-2xl border bg-popover text-popover-foreground will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "data-[expanded]:h-(--toast-height) data-[expanded]:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-[limited]:opacity-0 data-[starting-style]:[transform:translateY(150%)]",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
        "data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-[ending-style]:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-[ending-style]:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-[expanded]:data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-[expanded]:data-[ending-style]:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-[expanded]:data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-[expanded]:data-[ending-style]:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-[behind]:opacity-0 data-[expanded]:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? <ToastGlyph name="x" />}
    </ToastPrimitive.Close>
  )
}

/**
 * A toast's glyph, memoised: Base UI re-measures a toast whenever its content's DOM changes (a MutationObserver,
 * flushSync), and an Iconify icon rendered again inside it changed that DOM, so the toast re-rendered without end
 * and the page hung. Rendered once per glyph, it stays put.
 */
const ToastGlyph = React.memo(function ToastGlyph({ name, className }: { name: IconGlyph; className?: string }) {
  return <Icon name={name} data-foundry-icon="functional" className={className} aria-hidden="true" />
})

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === "success") {
    icon = <ToastGlyph name="circle-check" />
  }

  if (type === "info") {
    icon = <ToastGlyph name="info" />
  }

  if (type === "warning") {
    icon = <ToastGlyph name="triangle-alert" />
  }

  if (type === "error") {
    icon = <ToastGlyph name="octagon-x" className="text-destructive" />
  }

  if (type === "loading") {
    icon = <ToastGlyph name="spinner" className="animate-spin" />
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <ToastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

function Toaster({
  children,
  toastManager = toast,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
}
