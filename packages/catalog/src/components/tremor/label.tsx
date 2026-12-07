// Tremor Label [v0.0.2] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry item
// registries/tremor/tremor-charts.json. Catalog name `tremor-label` (shadcn core has `label`). Foundry patch
// (foundry-eh9): **Radix Label → a plain `<label>`** (Radix's only addition was preventing text selection on double
// click, kept as `select-none`); the label takes the catalog's `label` family (`data-family`: the bundle's label case,
// tracking and font, as the core label); text gray-900 / 50 → `foreground`, disabled gray-400 / 600 → `dim`.

import React from "react"

import { cx } from "@foundry/catalog/lib/tremor/cx"

interface LabelProps extends React.ComponentPropsWithoutRef<"label"> {
  disabled?: boolean
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, disabled, ...props }, forwardedRef) => (
    <label
      ref={forwardedRef}
      className={cx(
        // base
        "text-sm leading-none select-none",
        // text color
        "text-foreground",
        // disabled
        {
          "text-dim": disabled,
        },
        className,
      )}
      aria-disabled={disabled}
      data-family="label"
      tremor-id="tremor-raw"
      {...props}
    />
  ),
)

Label.displayName = "Label"

/** The same component under its source's name, for a page that also uses the catalog's core Label. */
const TremorLabel = Label

export { Label, TremorLabel }
