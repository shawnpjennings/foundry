// Textarea — installed with shadcn@4.21.0 (base-vega), adapted for Foundry (K1, foundry-7dg): family
// `input`, like Input (the fixtures' "Inputs" rows cover every text field).
import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      data-family="input"
      className={cn("flex field-sizing-content min-h-16 w-full px-2.5 py-2 text-base md:text-sm", className)}
      {...props}
    />
  )
}

export { Textarea }
