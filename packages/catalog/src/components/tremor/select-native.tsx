// Tremor SelectNative [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local
// registry item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): the select takes the catalog's
// `input` family (`data-family`): fill, line, font, focus and disabled are the theme's INTERACTION_TABLES; Tremor's
// gray / white classes, its blue focus and its `shadow-xs` are dropped (the family owns them); the options' list is
// the browser's, drawn on the popover roles (as shadcn's native select in this catalog) instead of the system
// Canvas / CanvasText; tailwind-variants → class-variance-authority. Like upstream, `appearance-none` draws no arrow
// (Tremor keeps `pr-7` for one a page may add).

import React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cx } from "@foundry/catalog/lib/tremor/cx"
import { hasErrorInput } from "@foundry/catalog/lib/tremor/has-error-input"

const selectNativeStyles = cva(
  [
    // base
    "peer w-full cursor-pointer appearance-none truncate rounded-md border py-2 pl-3 pr-7 outline-hidden transition-all sm:text-sm",
    // the browser's option list on the popover roles
    "[&_option]:bg-popover [&_option]:text-popover-foreground",
    // disabled
    "disabled:pointer-events-none",
  ],
  {
    variants: {
      hasError: {
        true: hasErrorInput,
      },
    },
  },
)

interface SelectNativeProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>,
    VariantProps<typeof selectNativeStyles> {}

const SelectNative = React.forwardRef<HTMLSelectElement, SelectNativeProps>(
  ({ className, hasError, ...props }: SelectNativeProps, forwardedRef) => {
    return (
      <select
        ref={forwardedRef}
        className={cx(selectNativeStyles({ hasError }), className)}
        data-family="input"
        tremor-id="tremor-raw"
        {...props}
      />
    )
  },
)

SelectNative.displayName = "SelectNative"

export { SelectNative, selectNativeStyles, type SelectNativeProps }
