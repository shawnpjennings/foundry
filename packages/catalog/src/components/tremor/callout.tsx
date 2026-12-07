// Tremor Callout [v0.0.1] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): the variants are roles, text in the status
// colour on its muted surface (default blue → `info` on `info-muted`, success emerald → `success`, error red →
// `destructive`, warning yellow → `warning`, neutral gray → `foreground` on `muted`); the dark: shades are gone (a role
// is already the mode's); `icon` may also name a catalog glyph (Remix components were the upstream examples), drawn
// through the catalog's Icon (decorative: the title says it); tailwind-variants → class-variance-authority.

import React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { GLYPHS, Icon, type IconGlyph } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"

const calloutVariants = cva("flex flex-col overflow-hidden rounded-md p-4 text-sm", {
  variants: {
    variant: {
      default: [
        // text color
        "text-info",
        // background color
        "bg-info-muted",
      ],
      success: [
        // text color
        "text-success",
        // background color
        "bg-success-muted",
      ],
      error: [
        // text color
        "text-destructive",
        // background color
        "bg-destructive-muted",
      ],
      warning: [
        // text color
        "text-warning",
        // background color
        "bg-warning-muted",
      ],
      neutral: [
        // text color
        "text-foreground",
        // background color
        "bg-muted",
      ],
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

interface CalloutProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "title">,
    VariantProps<typeof calloutVariants> {
  title: string
  /** A component, an element, or a catalog glyph name. */
  icon?: React.ElementType | React.ReactElement | IconGlyph
}

const Callout = React.forwardRef<HTMLDivElement, CalloutProps>(
  (
    { title, icon: CalloutIcon, className, variant, children, ...props }: CalloutProps,
    forwardedRef,
  ) => {
    return (
      <div
        ref={forwardedRef}
        className={cx(calloutVariants({ variant }), className)}
        tremor-id="tremor-raw"
        {...props}
      >
        <div className={cx("flex items-start")}>
          {typeof CalloutIcon === "string" && CalloutIcon in GLYPHS ? (
            <Icon
              name={CalloutIcon as IconGlyph}
              className={cx("mr-1.5 h-5 w-5 shrink-0")}
              aria-hidden="true"
              data-foundry-icon="decorative"
            />
          ) : CalloutIcon && typeof CalloutIcon === "function" ? (
            <CalloutIcon
              className={cx("mr-1.5 h-5 w-5 shrink-0")}
              aria-hidden="true"
            />
          ) : (
            (CalloutIcon as React.ReactElement | undefined)
          )}
          <span className={cx("font-semibold")}>{title}</span>
        </div>
        <div className={cx("overflow-y-auto", children ? "mt-2" : "")}>
          {children}
        </div>
      </div>
    )
  },
)

Callout.displayName = "Callout"

export { Callout, calloutVariants, type CalloutProps }
