// Input — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K1, foundry-7dg):
// family `input` (INTERACTION_TABLES "Inputs"); fill, line, font (inputFont), focus and disabled come
// from the tables over families.css.
import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-family="input"
      className={cn(
        "h-9 w-full min-w-0 px-2.5 py-1 text-base file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
