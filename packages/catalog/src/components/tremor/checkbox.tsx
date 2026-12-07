// Tremor Checkbox [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-checkbox` (shadcn core has `checkbox`). Foundry
// patch (foundry-eh9): **Radix Checkbox → Base UI Checkbox** (Root and Indicator; Tremor's `checked="indeterminate"`
// still works: it becomes Base UI's `indeterminate`); the box takes the catalog's `checkbox` family (`data-family`),
// so its fill, line, mark colour (`--mark-color`), focus and disabled look are the theme's INTERACTION_TABLES, as the
// core checkbox; Tremor's white / gray ring, blue checked fill, its `shadow-xs` and blue focus outline are dropped (the
// family owns them); Tremor's own check and dash marks are kept (drawn in currentColor, the family's mark colour).

import React from "react"
import { Checkbox as CheckboxPrimitives } from "@base-ui/react/checkbox"

import { cx } from "@foundry/catalog/lib/tremor/cx"

type CheckboxProps = Omit<CheckboxPrimitives.Root.Props, "checked" | "className"> & {
  /** `true`, `false` or Radix's `"indeterminate"` (Base UI's `indeterminate`). */
  checked?: boolean | "indeterminate"
  className?: string
}

const Checkbox = React.forwardRef<HTMLSpanElement, CheckboxProps>(
  ({ className, checked, indeterminate, ...props }, forwardedRef) => {
    const isIndeterminate = indeterminate || checked === "indeterminate"
    return (
      <CheckboxPrimitives.Root
        ref={forwardedRef}
        {...props}
        checked={checked === "indeterminate" ? false : checked}
        indeterminate={isIndeterminate}
        className={cx(
          // base
          "relative inline-flex size-4 shrink-0 appearance-none items-center justify-center rounded-sm outline-hidden transition duration-100 not-data-disabled:cursor-pointer",
          // mark color (the family's --mark-color)
          "text-[var(--mark-color,currentColor)]",
          className,
        )}
        data-family="checkbox"
        tremor-id="tremor-raw"
      >
        <CheckboxPrimitives.Indicator
          className="flex size-full items-center justify-center"
          render={(indicatorProps, state) => (
            <span {...indicatorProps}>
              {state.indeterminate ? (
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <line
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2"
                    x1="4"
                    x2="12"
                    y1="8"
                    y2="8"
                  ></line>
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M11.2 5.59998L6.79999 9.99998L4.79999 7.99998"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  ></path>
                </svg>
              )}
            </span>
          )}
        />
      </CheckboxPrimitives.Root>
    )
  },
)

Checkbox.displayName = "Checkbox"

/** The same component under its source's name, for a page that also uses the catalog's core Checkbox. */
const TremorCheckbox = Checkbox

export { Checkbox, TremorCheckbox }
