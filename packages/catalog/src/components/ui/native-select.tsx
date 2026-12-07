// Native select — installed with shadcn@4.21.0 (base-vega), adapted for Foundry (foundry-77j): the select is family
// `input` (INTERACTION_TABLES "Inputs": fill, line, input font, focus, disabled; the invalid line is the tables'
// override), in place of its stock `border-input`, `shadow-xs` and focus ring; options and groups sit on the theme's
// popover roles instead of the system's Canvas / CanvasText; the chevron is the catalog's Icon (functional).
import * as React from "react"
import { cn } from "cn"
import { Icon } from "@foundry/catalog/components/icon"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
}

function NativeSelect({
  className,
  size = "default",
  ...props
}: NativeSelectProps) {
  return (
    <div
      className={cn(
        "group/native-select relative w-fit has-[select:disabled]:opacity-50",
        className
      )}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        data-slot="native-select"
        data-size={size}
        data-family="input"
        className="h-9 w-full min-w-0 appearance-none py-1 pr-8 pl-2.5 text-sm select-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none data-[size=sm]:h-8"
        {...props}
      />
      <Icon name="chevron-down" data-foundry-icon="functional" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground select-none" aria-hidden="true" data-slot="native-select-icon" />
    </div>
  )
}

function NativeSelectOption({
  className,
  ...props
}: React.ComponentProps<"option">) {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  )
}

function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
