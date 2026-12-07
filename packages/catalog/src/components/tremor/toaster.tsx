// Tremor Toaster [v0.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): Radix's ToastProvider → Base UI's, given a
// toast manager (the page's by default, lib/tremor/use-toast; `toastManager` for one of its own); the list is Base
// UI's `useToastManager().toasts`, one Toast each, in the Viewport (./toast); Radix's `swipeDirection="right"` →
// Base UI's per-toast swipe (`swipeDirection` on the Viewport's toasts is "right" here too); upstream's TOAST_LIMIT of
// one is the Provider's `limit`. A Toaster may now wrap the components that raise its toasts (`useToast()` inside it
// adds to its manager), so each themed scope keeps its own. It also exports `toast`, `useToast` and `createToastManager`
// (lib/tremor/use-toast), so the item's main module is the one a page imports.

import React from "react"
import { Toast as ToastPrimitives } from "@base-ui/react/toast"

import { Toast, ToastProvider, ToastViewport } from "@foundry/catalog/components/tremor/toast"
import {
  ToastManagerContext,
  createToastManager,
  toast,
  toastManager as pageManager,
  useToast,
  type ToastManager,
} from "@foundry/catalog/lib/tremor/use-toast"

function ToastList() {
  const { toasts } = ToastPrimitives.useToastManager()
  return (
    <>
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} swipeDirection="right" />
      ))}
    </>
  )
}

const Toaster = ({ toastManager = pageManager, children }: { toastManager?: ToastManager; children?: React.ReactNode }) => {
  return (
    <ToastManagerContext.Provider value={toastManager}>
      <ToastProvider toastManager={toastManager} limit={1}>
        {children}
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastProvider>
    </ToastManagerContext.Provider>
  )
}

/** The same component under its source's name, for a page that also uses the catalog's core Toaster. */
const TremorToaster = Toaster

export { Toaster, TremorToaster, toast, useToast, createToastManager }
