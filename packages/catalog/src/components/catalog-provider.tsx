"use client"

// The catalog's context (K1, foundry-7dg): where overlays portal (their own theme scope, so a popup
// is themed like the pane it opened from), the bundle's component settings, the icon library the catalog's
// icons draw from (U7), and the generated INTERACTION_TABLES stylesheet.
import { createContext, useContext, useMemo, type ReactNode } from "react"
import type { Components } from "@foundry/engine"

import { interactionCss } from "@foundry/catalog/lib/interaction-css"

export interface CatalogSettings {
  /** The bundle's component settings (tooltip arrow and delays, radio radius, …). */
  components?: Partial<Components>
  /** Overlays (tooltip, select) portal into this element; the page body when unset. */
  portalContainer?: HTMLElement | null
  /** The bundle's icon library (`icons.library`): the Iconify set the catalog's icons draw from (U7). */
  icons?: string
}

const CatalogContext = createContext<CatalogSettings>({})

export function CatalogProvider({ components, portalContainer, icons, children }: CatalogSettings & { children?: ReactNode }) {
  const value = useMemo(() => ({ components, portalContainer, icons }), [components, portalContainer, icons])
  return (
    <CatalogContext.Provider value={value}>
      <CatalogStyles />
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog(): CatalogSettings {
  return useContext(CatalogContext)
}

let generated: string | undefined

/** The INTERACTION_TABLES stylesheet, hoisted into <head> once (React 19 dedupes it by href). */
export function CatalogStyles() {
  generated ??= interactionCss()
  return (
    <style href="foundry-catalog-interaction" precedence="foundry-catalog">
      {generated}
    </style>
  )
}
