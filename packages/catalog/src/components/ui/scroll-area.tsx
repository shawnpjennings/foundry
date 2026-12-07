"use client"

// Scroll area — installed with shadcn@4.21.0 (base-vega, Base UI ScrollArea), adapted for Foundry (foundry-77j): the
// thumb's stock pill (`rounded-full`) is the bundle's radius (`rounded-lg`, square in a square theme); it reads the
// border role, the focus ring the ring role, as shipped. Base UI hides the native scrollbar with a <style> element it
// adds to the page (`.base-ui-disable-scrollbar`); here that element is switched off (CSPProvider disableStyleElements)
// and the same rule ships as the viewport's own classes, so the item brings no stylesheet of its own to a project
// (E10: the project's stylesheets only). Content inside the area gets Base UI's style elements back (a nested provider).

import * as React from "react"
import { CSPProvider } from "@base-ui/react/csp-provider"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { cn } from "cn"

function ScrollArea({
  className,
  children,
  ...props
}: ScrollAreaPrimitive.Root.Props) {
  return (
    <CSPProvider disableStyleElements>
      <ScrollAreaPrimitive.Root
        data-slot="scroll-area"
        className={cn("relative", className)}
        {...props}
      >
        <ScrollAreaPrimitive.Viewport
          data-slot="scroll-area-viewport"
          className="size-full rounded-[inherit] [scrollbar-width:none] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 [&::-webkit-scrollbar]:hidden"
        >
          <CSPProvider disableStyleElements={false}>{children}</CSPProvider>
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar />
        <ScrollAreaPrimitive.Corner />
      </ScrollAreaPrimitive.Root>
    </CSPProvider>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-lg bg-border"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
