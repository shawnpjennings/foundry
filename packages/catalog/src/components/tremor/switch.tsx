// Tremor Switch [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-switch` (shadcn core has `switch`). Foundry patch
// (foundry-eh9): **Radix Switch → Base UI Switch** (Root and Thumb, `data-checked` for Radix's `data-state`); the
// track takes the catalog's `checkbox` family (`data-family`: a boolean control, as the core switch), so its fill,
// line, focus and disabled look are the theme's INTERACTION_TABLES and the knob is the family's mark
// (`--mark-color`, `border-strong` when unset); Tremor's gray / white / blue fills, its black/5 ring and its blue
// focus outline are dropped (the family owns them); the knob fills the track's inner height and travels the width
// left over (so a thick theme line does not push it out); `rounded-full` → `rounded-4xl` (the radius ladder's top
// step), the knob's `shadow-lg` → --shadow-lg; tailwind-variants' slots → a plain size map.

import React from "react"
import { Switch as SwitchPrimitives } from "@base-ui/react/switch"

import { cx } from "@foundry/catalog/lib/tremor/cx"

const SWITCH_SIZES = {
  default: "[--tremor-switch-h:--spacing(5)] [--tremor-switch-w:--spacing(9)]",
  small: "[--tremor-switch-h:--spacing(4)] [--tremor-switch-w:--spacing(7)]",
} as const

interface SwitchProps extends Omit<SwitchPrimitives.Root.Props, "className"> {
  className?: string
  size?: keyof typeof SWITCH_SIZES | null
}

const Switch = React.forwardRef<HTMLSpanElement, SwitchProps>(
  ({ className, size, ...props }: SwitchProps, forwardedRef) => {
    return (
      <SwitchPrimitives.Root
        ref={forwardedRef}
        className={cx(
          // base
          "group relative isolate inline-flex h-(--tremor-switch-h) w-(--tremor-switch-w) shrink-0 cursor-pointer items-center rounded-4xl p-0.5 outline-hidden transition-all",
          // disabled
          "data-disabled:cursor-default",
          SWITCH_SIZES[size ?? "default"],
          className,
        )}
        data-family="checkbox"
        tremor-id="tremor-raw"
        {...props}
      >
        <SwitchPrimitives.Thumb
          className={cx(
            // base
            "pointer-events-none relative inline-block aspect-square h-full transform appearance-none rounded-4xl border-none shadow-(--shadow-lg) outline-hidden transition-all duration-150 ease-in-out",
            // the knob is the family's mark
            "bg-[var(--mark-color,var(--border-strong))]",
            // checked: across the track's inner width
            "data-checked:translate-x-[calc(var(--tremor-switch-w)-var(--tremor-switch-h))] data-unchecked:translate-x-0",
            // disabled
            "group-data-disabled:shadow-none",
          )}
        />
      </SwitchPrimitives.Root>
    )
  },
)

Switch.displayName = "Switch"

/** The same component under its source's name, for a page that also uses the catalog's core Switch. */
const TremorSwitch = Switch

export { Switch, TremorSwitch }
