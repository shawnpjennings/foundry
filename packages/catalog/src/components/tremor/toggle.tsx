// Tremor Toggle [v1.0.0] (Toggle, ToggleGroup, ToggleGroupItem) — Tremor Raw @ ca4d588 (Apache-2.0), installed with
// shadcn@4.21.0 from the local registry item registries/tremor/tremor-charts.json. Catalog name `tremor-toggle`
// (shadcn core has `toggle`). Foundry patch (foundry-eh9): **Radix Toggle and ToggleGroup → Base UI Toggle and
// ToggleGroup** (pressed is Base UI's `data-pressed`, Radix's `data-state=on`; a group takes Base UI's props: its value
// is an array of the pressed items' values, `multiple` for more than one); each toggle takes the catalog's
// `chip-filter` family (`data-family`, the core toggle's), so its fill, line, label case, pressed (`selected`), focus
// and disabled look are the theme's INTERACTION_TABLES; Tremor's white / gray fills and text, its `shadow-xs` and blue
// focus outline are dropped (the family owns them); Tremor's geometry stays.

import React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"

import { cx } from "@foundry/catalog/lib/tremor/cx"

const toggleStyles = [
  // base
  "group inline-flex h-9 min-w-9 items-center justify-center gap-2 rounded-md border px-2 text-sm font-medium transition-all duration-100 ease-in-out",
  // disabled
  "disabled:pointer-events-none",
]

type ToggleProps = Omit<TogglePrimitive.Props, "className"> & { className?: string }

const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ className, ...props }, ref) => (
    <TogglePrimitive
      ref={ref}
      className={cx(toggleStyles, className)}
      data-family="chip-filter"
      {...props}
    />
  ),
)

Toggle.displayName = "Toggle"

type ToggleGroupProps = Omit<ToggleGroupPrimitive.Props, "className"> & { className?: string }

const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  ({ className, children, ...props }, ref) => (
    <ToggleGroupPrimitive
      ref={ref}
      className={cx("flex items-center justify-center gap-1 flex-nowrap", className)}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive>
  ),
)

ToggleGroup.displayName = "ToggleGroup"

const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ className, children, ...props }, ref) => (
    <TogglePrimitive
      ref={ref}
      className={cx(toggleStyles, className)}
      data-family="chip-filter"
      {...props}
    >
      {children}
    </TogglePrimitive>
  ),
)

ToggleGroupItem.displayName = "ToggleGroupItem"

/** The same components under their source's name, for a page that also uses the catalog's core Toggle. */
const TremorToggle = Toggle
const TremorToggleGroup = ToggleGroup
const TremorToggleGroupItem = ToggleGroupItem

export { Toggle, ToggleGroup, ToggleGroupItem, TremorToggle, TremorToggleGroup, TremorToggleGroupItem }
