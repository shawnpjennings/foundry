// Tremor Toast [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry item
// registries/tremor/tremor-charts.json. Catalog name `tremor-toast` (shadcn core has `toast`). Foundry patch
// (foundry-eh9): **Radix Toast → Base UI Toast** (Provider with a toast manager, Portal, Viewport, Root, Title,
// Description, Action, Close; a toast is now a Base UI toast object: Tremor's `variant` is its `type`, its `action`
// and `disableDismiss` ride in its `data`, and the explicit props still override; see lib/tremor/use-toast for
// Tremor's `toast()` / `useToast()`); the stack portals into the pane (the catalog's CatalogProvider container) and,
// inside one, sits in the top-right corner of the pane's visible part (hooks/use-container-frame), so each pane's
// toasts are themed like it and stay over it; an exported component stacks at the viewport's top right as shipped.
// The toast's white / #090E1A fill → `popover` with `popover-foreground` text, gray-200 / 800 lines → `border`,
// `shadow-lg shadow-black/5` → --shadow-lg; status glyphs (Remix) → the catalog's Icon (functional), memoised (Base UI
// re-measures a toast on every DOM change in it, as the core toast found), success emerald → `success`, warning amber
// → `warning`, error red → `destructive`, loading gray → `muted-foreground`, info blue → `info`; title gray-900 / 50 →
// `popover-foreground`, description gray-600 / 400 → `muted-foreground`; the action and close cells' gray hovers →
// `accent`, the action's error red → `destructive`; Tremor's own keyframes → tw-animate-css's slide and fade.

import React from "react"
import { Toast as ToastPrimitives } from "@base-ui/react/toast"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Icon, type IconGlyph } from "@foundry/catalog/components/icon"
import { useContainerFrame, withStyle } from "@foundry/catalog/hooks/use-container-frame"
import { cx } from "@foundry/catalog/lib/tremor/cx"

const ToastProvider = ToastPrimitives.Provider

type ToastViewportProps = Omit<ToastPrimitives.Viewport.Props, "className"> & { className?: string }

const ToastViewport = React.forwardRef<HTMLDivElement, ToastViewportProps>(({ className, style, ...props }, forwardedRef) => {
  const { portalContainer } = useCatalog()
  // inside a pane: the top-right corner of its visible part instead of the window's
  const frame = useContainerFrame()
  const corner = frame && {
    inset: "auto",
    top: frame.top,
    right: document.documentElement.clientWidth - (frame.left + frame.width),
    maxWidth: `min(28rem, ${Math.max(frame.width, 0)}px)`,
  }
  return (
    <ToastPrimitives.Portal container={portalContainer ?? undefined}>
      <ToastPrimitives.Viewport
        ref={forwardedRef}
        className={cx(
          "fixed right-0 top-0 z-9999 m-0 flex w-full max-w-[100vw] list-none flex-col gap-2 p-[var(--viewport-padding)] [--viewport-padding:_15px] sm:max-w-md sm:gap-4",
          className,
        )}
        style={withStyle(corner, style)}
        {...props}
      />
    </ToastPrimitives.Portal>
  )
})

ToastViewport.displayName = "ToastViewport"

interface ActionProps {
  label: string
  altText: string
  onClick: () => void | Promise<void>
}

/** What a Tremor toast carries in its Base UI toast object's `data`. */
interface TremorToastData {
  action?: ActionProps
  disableDismiss?: boolean
}

type ToastVariant = "info" | "success" | "warning" | "error" | "loading"

interface ToastProps extends Omit<ToastPrimitives.Root.Props, "className" | "title"> {
  className?: string
  variant?: ToastVariant
  title?: string
  description?: string
  action?: ActionProps
  disableDismiss?: boolean
}

/**
 * A status glyph, memoised: Base UI re-measures a toast whenever its content's DOM changes, and an Iconify icon
 * rendered again inside it changed that DOM, so an unmemoised glyph re-rendered the toast without end (the core
 * toast's finding, foundry-77j).
 */
const ToastGlyph = React.memo(function ToastGlyph({ name, className }: { name: IconGlyph; className: string }) {
  return <Icon name={name} className={className} aria-hidden="true" data-foundry-icon="functional" />
})

const VARIANT_GLYPH: Record<ToastVariant, { name: IconGlyph; className: string }> = {
  success: { name: "circle-check", className: "size-5 shrink-0 text-success" },
  warning: { name: "circle-alert", className: "size-5 shrink-0 text-warning" },
  error: { name: "circle-x", className: "size-5 shrink-0 text-destructive" },
  loading: { name: "spinner", className: "size-5 shrink-0 animate-spin text-muted-foreground" },
  info: { name: "info", className: "size-5 shrink-0 text-info" },
}

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ className, toast, variant, title, description, action, disableDismiss, ...props }: ToastProps, forwardedRef) => {
    const data = (toast.data ?? {}) as TremorToastData
    const kind = (variant ?? toast.type ?? "info") as ToastVariant
    const heading = title ?? (typeof toast.title === "string" ? toast.title : undefined)
    const body = description ?? (typeof toast.description === "string" ? toast.description : undefined)
    const act = action ?? data.action
    const noDismiss = disableDismiss ?? data.disableDismiss ?? false
    const glyph = VARIANT_GLYPH[kind] ?? VARIANT_GLYPH.info

    return (
      <ToastPrimitives.Root
        ref={forwardedRef}
        toast={toast}
        className={cx(
          // base
          "flex h-fit min-h-16 w-full overflow-hidden rounded-md border shadow-(--shadow-lg)",
          // background color
          "bg-popover text-popover-foreground",
          // border color
          "border-border",
          // swipe
          "translate-x-(--toast-swipe-movement-x) data-[swiping]:transition-none",
          // more than the limit: hidden (Tremor shows one at a time)
          "data-[limited]:hidden",
          // transition
          "data-[starting-style]:translate-x-6 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 transition-[translate,opacity] duration-150",
          className,
        )}
        tremor-id="tremor-raw"
        {...props}
      >
        <div
          className={cx(
            // base
            "flex flex-1 items-start gap-3 p-4",
            // border
            !noDismiss || act ? "border-r border-border" : "",
          )}
        >
          <ToastGlyph name={glyph.name} className={glyph.className} />
          <div className="flex flex-col gap-1">
            {heading && (
              <ToastPrimitives.Title className="text-sm font-semibold text-popover-foreground">{heading}</ToastPrimitives.Title>
            )}
            {body && (
              <ToastPrimitives.Description className="text-sm text-muted-foreground">{body}</ToastPrimitives.Description>
            )}
          </div>
        </div>
        <div className="flex flex-col">
          {act && (
            <>
              <ToastPrimitives.Action
                aria-label={act.altText}
                className={cx(
                  // base
                  "flex flex-1 items-center justify-center px-6 text-sm font-semibold transition-colors",
                  // hover
                  "hover:bg-accent",
                  // text color
                  "text-popover-foreground",
                  // active
                  "active:bg-muted",
                  {
                    "text-destructive": kind === "error",
                  },
                )}
                onClick={(event) => {
                  event.preventDefault()
                  void act.onClick()
                }}
                type="button"
              >
                {act.label}
              </ToastPrimitives.Action>
              <div className="h-px w-full bg-border" />
            </>
          )}
          {!noDismiss && (
            <ToastPrimitives.Close
              className={cx(
                // base
                "flex flex-1 items-center justify-center px-6 text-sm transition-colors",
                // text color
                "text-muted-foreground",
                // hover
                "hover:bg-accent",
                // active
                "active:bg-muted",
                act ? "h-1/2" : "h-full",
              )}
              aria-label="Close"
            >
              Close
            </ToastPrimitives.Close>
          )}
        </div>
      </ToastPrimitives.Root>
    )
  },
)
Toast.displayName = "Toast"

type ToastActionElement = ActionProps

/** The same components under their source's name, for a page that also uses the catalog's core Toast. */
const TremorToast = Toast
const TremorToastProvider = ToastProvider
const TremorToastViewport = ToastViewport

export {
  Toast,
  ToastProvider,
  ToastViewport,
  TremorToast,
  TremorToastProvider,
  TremorToastViewport,
  type ToastActionElement,
  type ToastProps,
  type ToastVariant,
  type TremorToastData,
}
