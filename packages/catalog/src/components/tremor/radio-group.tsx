// Tremor RadioGroup [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-radio-group` (shadcn core has `radio-group`). Foundry
// patch (foundry-eh9): **Radix RadioGroup → Base UI RadioGroup and Radio** (Root, Item → Radio.Root, Indicator →
// Radio.Indicator; `data-checked` for Radix's `data-state`); each item takes the catalog's `radio` family
// (`data-family`), so its fill, line, dot colour (`--mark-color`), focus and disabled look are the theme's
// INTERACTION_TABLES, as the core radio: Tremor's inner circle is now the item itself (the family reads the item's
// checked state); its white / gray / blue fills, `shadow-xs` and blue focus outline are dropped (the family owns
// them); the circle and the dot `rounded-full` → the bundle's radio corner (`--cmp-radio-radius`, "full, always").

import React from "react"
import { Radio as RadioPrimitives } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitives } from "@base-ui/react/radio-group"

import { cx } from "@foundry/catalog/lib/tremor/cx"

type RadioGroupProps = Omit<RadioGroupPrimitives.Props, "className"> & { className?: string }

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, ...props }, forwardedRef) => {
    return (
      <RadioGroupPrimitives
        ref={forwardedRef}
        className={cx("grid gap-2", className)}
        tremor-id="tremor-raw"
        {...props}
      />
    )
  },
)

RadioGroup.displayName = "RadioGroup"

type RadioGroupIndicatorProps = Omit<RadioPrimitives.Indicator.Props, "className"> & { className?: string }

const RadioGroupIndicator = React.forwardRef<HTMLSpanElement, RadioGroupIndicatorProps>(
  ({ className, ...props }, forwardedRef) => {
    return (
      <RadioPrimitives.Indicator
        ref={forwardedRef}
        className={cx("flex items-center justify-center", className)}
        {...props}
      >
        <span
          className={cx(
            // base
            "size-1.5 shrink-0 rounded-[var(--cmp-radio-radius,9999px)]",
            // indicator: the family's mark
            "bg-[var(--mark-color,currentColor)]",
          )}
        />
      </RadioPrimitives.Indicator>
    )
  },
)

RadioGroupIndicator.displayName = "RadioGroupIndicator"

type RadioGroupItemProps = Omit<RadioPrimitives.Root.Props, "className"> & { className?: string }

const RadioGroupItem = React.forwardRef<HTMLSpanElement, RadioGroupItemProps>(
  ({ className, ...props }, forwardedRef) => {
    return (
      <RadioPrimitives.Root
        ref={forwardedRef}
        className={cx(
          "group relative flex size-4 shrink-0 appearance-none items-center justify-center rounded-[var(--cmp-radio-radius,9999px)] outline-hidden not-data-disabled:cursor-pointer",
          className,
        )}
        data-family="radio"
        {...props}
      >
        <RadioGroupIndicator />
      </RadioPrimitives.Root>
    )
  },
)

RadioGroupItem.displayName = "RadioGroupItem"

/** The same components under their source's name, for a page that also uses the catalog's core RadioGroup. */
const TremorRadioGroup = RadioGroup
const TremorRadioGroupItem = RadioGroupItem

export { RadioGroup, RadioGroupItem, TremorRadioGroup, TremorRadioGroupItem }
