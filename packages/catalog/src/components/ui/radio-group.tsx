"use client"

// RadioGroup — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K1, foundry-7dg):
// items are family `radio` (INTERACTION_TABLES "Checkbox / Radio"); the dot takes the table's
// mark-color and the bundle's radio radius (--cmp-radio-radius, "full — always").
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return <RadioGroupPrimitive data-slot="radio-group" className={cn("grid w-full gap-3", className)} {...props} />
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      data-family="radio"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 after:absolute after:-inset-x-3 after:-inset-y-2",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className="flex size-full items-center justify-center">
        <span data-slot="radio-group-indicator-dot" className="size-1.5" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
