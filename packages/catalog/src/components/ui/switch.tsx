"use client"

// Switch — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K1, foundry-7dg):
// a boolean control, so family `checkbox` (INTERACTION_TABLES "Checkbox / Radio": the track is the
// box, the knob is the mark). Geometry is in families.css so the knob tracks the border width.
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      data-family="checkbox"
      className={cn(
        "peer group/switch relative shrink-0 after:absolute after:-inset-x-3 after:-inset-y-2 data-[size=sm]:[--switch-height:--spacing(4)] data-[size=sm]:[--switch-width:--spacing(7)]",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="pointer-events-none" />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
