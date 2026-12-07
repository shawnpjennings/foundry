"use client"

// Label — installed with shadcn@4.21.0 (base-vega), adapted for Foundry (K1, foundry-7dg): family
// `label` (INTERACTION_TABLES labelCase / labelFont: case, tracking and font follow the bundle).
// A disabled peer dims the label by the bundle's disabled opacity (1 in RawBlock: no opacity).
import * as React from "react"
import { cn } from "cn"

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      data-family="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-(--disabled-opacity) peer-disabled:cursor-not-allowed peer-disabled:opacity-(--disabled-opacity)",
        className
      )}
      {...props}
    />
  )
}

export { Label }
