"use client"

// The visible part of the catalog's overlay container (foundry-77j), for the overlays that cover a screen: the alert
// dialog, the sheet and the drawer. Inside a container (the studio's preview pane, CatalogProvider) they cover only
// that pane's visible part, so the light pane's sheet never sits over the dark pane; without one (an exported
// component) the frame is undefined and each is the stock viewport overlay. Same measure as K2's dialog
// (components/ui/dialog.tsx), shared here by the core items installed after it.
import * as React from "react"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"

export type Frame = { left: number; top: number; width: number; height: number }

/**
 * The container's box, clipped by the viewport and by every scrolling or clipping ancestor (the studio's preview well
 * scrolls under its header), measured while mounted and kept current on resize and scroll.
 */
export function useContainerFrame(): Frame | undefined {
  const { portalContainer } = useCatalog()
  const [frame, setFrame] = React.useState<Frame>()
  React.useLayoutEffect(() => {
    const el = portalContainer
    if (!el) return
    const measure = () => {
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
      const next = width > 0 && height > 0 ? { left, top, width, height } : undefined
      // Scrolling inside the pane leaves its visible part where it is: no new state, no re-render.
      setFrame((prev) =>
        prev && next && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height ? prev : next
      )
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
export function withStyle<S>(base: React.CSSProperties | undefined, style: StyleProp<S>): StyleProp<S> {
  if (!base) return style
  if (typeof style === "function") return (state: S) => ({ ...base, ...style(state) })
  return { ...base, ...style }
}

/** The frame as a fixed box (a backdrop or a viewport that covers the pane's visible part). */
export function frameBox(frame: Frame | undefined): React.CSSProperties | undefined {
  return frame && { inset: "auto", left: frame.left, top: frame.top, width: frame.width, height: frame.height }
}
