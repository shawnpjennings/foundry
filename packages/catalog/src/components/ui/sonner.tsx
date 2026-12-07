"use client"

// Sonner — installed with shadcn@4.21.0 (base-vega, sonner), adapted for Foundry (foundry-77j): the toasts are unstyled
// sonner drawn with the theme's roles and tokens (popover fill and text, border, radius, --shadow-lg), so none of sonner's
// literal colours applies; the status glyphs are the catalog's Icon (functional). sonner still adds its stylesheet to the
// page when its module loads (structure, motion and its own unused look): that cannot be switched off from here. Inside
// a CatalogProvider container (the studio's preview pane) the toaster's light / dark follows that pane's mode instead
// of next-themes' page theme, the toaster is rendered into the container (sonner draws in place, fixed to the window,
// and a contained ancestor would become its frame), and the stack sits in the corner of the pane's visible part (its
// offset is the pane's edge). A host showing several toasters gives each an `id` and sends with
// `toast(…, { toasterId })`: sonner's `toast` is one queue for the page. Note: shadcn's Base UI docs send
// /docs/components/base/sonner to the Toast page (308); the registry still lists sonner, so it is installed beside toast.
import * as React from "react"
import { createPortal } from "react-dom"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Icon } from "@foundry/catalog/components/icon"
import { useContainerFrame } from "@foundry/catalog/hooks/use-container-frame"

const Toaster = ({ offset, ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()
  const { portalContainer } = useCatalog()
  const frame = useContainerFrame()
  const paneMode = portalContainer?.getAttribute("data-mode")
  const corner = frame && {
    right: document.documentElement.clientWidth - (frame.left + frame.width) + 16,
    bottom: document.documentElement.clientHeight - (frame.top + frame.height) + 16,
  }

  const toaster = (
    <Sonner
      theme={(paneMode === "light" || paneMode === "dark" ? paneMode : theme) as ToasterProps["theme"]}
      className="toaster group"
      offset={offset ?? corner}
      icons={{
        success: <Icon name="circle-check" data-foundry-icon="functional" className="size-4" />,
        info: <Icon name="info" data-foundry-icon="functional" className="size-4" />,
        warning: <Icon name="triangle-alert" data-foundry-icon="functional" className="size-4" />,
        error: <Icon name="octagon-x" data-foundry-icon="functional" className="size-4" />,
        loading: <Icon name="spinner" data-foundry-icon="functional" className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        // Unstyled: sonner's own look (its stylesheet's [data-styled=true] rules, six of them literal colours) does not
        // apply; every part is drawn with the theme's roles here. Two of its rules apply to unstyled toasts as well (the
        // focus ring's box-shadow, a dark toaster's description colour): important utilities win over them.
        unstyled: true,
        classNames: {
          toast:
            "cn-toast group/toast flex w-(--width) items-center gap-3 rounded-(--border-radius) border border-border bg-popover p-4 text-sm text-popover-foreground shadow-(--shadow-lg) outline-none focus-visible:shadow-(--shadow-lg)! focus-visible:ring-3 focus-visible:ring-ring/50",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "font-medium",
          description: "text-muted-foreground!",
          icon: "flex size-4 shrink-0 items-center justify-center [&_svg]:size-4",
          actionButton: "ms-auto inline-flex h-7 shrink-0 items-center rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground focus-visible:shadow-none!",
          cancelButton: "ms-auto inline-flex h-7 shrink-0 items-center rounded-md bg-muted px-2.5 text-xs font-medium text-muted-foreground focus-visible:shadow-none!",
          closeButton: "absolute -top-2 -left-2 flex size-5 items-center justify-center rounded-md border border-border bg-popover text-popover-foreground focus-visible:shadow-none! [&_svg]:size-3",
        },
      }}
      {...props}
    />
  )
  // sonner draws where it is rendered, fixed to the window; inside a container it is rendered into the container itself
  // (the pane), so no contained ancestor (the kitchen sink's content-visibility sections) becomes its frame.
  return portalContainer ? createPortal(toaster, portalContainer) : toaster
}

// sonner's own `toast`, re-exported so a host that imports the catalog (the studio's kitchen sink) can raise one
// without depending on sonner itself.
export { toast } from "sonner"

// `SonnerToaster` is the same component under a name of its own (foundry-77j): Base UI's toast item exports a
// `Toaster` too, so a page that holds both (the export's proof page) imports this one by that name.
export { Toaster, Toaster as SonnerToaster }
