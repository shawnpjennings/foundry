// Tremor useToast [v0.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): Radix Toast's hand-written store (a reducer,
// a module-level list of toasts and its listeners) → a Base UI toast manager, which keeps the same list, timers and
// limit; `toast({ title, description, variant, action, disableDismiss })` and `useToast()` keep their shapes. Upstream's
// store was one per page; here every Toaster can be given its own manager (`createToastManager()`), and `useToast()`
// inside a Toaster adds to that Toaster's, so two themed scopes on one page (the studio's two panes) never show each
// other's toasts. Outside one, both use the page's manager, as upstream.

import React from "react"
import { Toast as ToastPrimitives } from "@base-ui/react/toast"

import type { ToastActionElement, ToastVariant, TremorToastData } from "@foundry/catalog/components/tremor/toast"

type ToastManager = ReturnType<typeof ToastPrimitives.createToastManager>

/** The page's manager: the one Toaster and `toast()` share when no other is given (upstream's single store). */
const toastManager: ToastManager = ToastPrimitives.createToastManager()

/** A new manager, for a Toaster of its own. */
const createToastManager = (): ToastManager => ToastPrimitives.createToastManager()

/** The manager of the Toaster a component sits in (the page's outside one). */
const ToastManagerContext = React.createContext<ToastManager>(toastManager)

type Toast = {
  id?: string
  title?: string
  description?: string
  variant?: ToastVariant
  action?: ToastActionElement
  disableDismiss?: boolean
}

/** Tremor's toast(): adds a toast and returns its id, `dismiss` and `update`. */
function toast({ id, title, description, variant, action, disableDismiss }: Toast, manager: ToastManager = toastManager) {
  const data: TremorToastData = { action, disableDismiss }
  const added = manager.add({ id, title, description, type: variant, data })
  return {
    id: added,
    dismiss: () => manager.close(added),
    update: (next: Toast) =>
      manager.update(added, {
        title: next.title,
        description: next.description,
        type: next.variant,
        data: { action: next.action, disableDismiss: next.disableDismiss } satisfies TremorToastData,
      }),
  }
}

/** Tremor's useToast(): `toast` and `dismiss` for the nearest Toaster's manager. */
function useToast() {
  const manager = React.useContext(ToastManagerContext)
  return React.useMemo(
    () => ({
      toast: (props: Toast) => toast(props, manager),
      dismiss: (toastId?: string) => manager.close(toastId),
    }),
    [manager],
  )
}

export { toast, useToast, toastManager, createToastManager, ToastManagerContext, type ToastManager }
