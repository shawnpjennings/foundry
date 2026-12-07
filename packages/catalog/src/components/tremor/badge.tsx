// Tremor Badge [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-badge` (shadcn core has `badge`). Foundry patch
// (foundry-eh9): the badge takes the catalog's `chip-status` family (`data-family`: the bundle's label case and
// tracking, as the core badge); the variants are roles, each on its own muted surface with a ring of its colour
// (default blue → `primary` at 10 %, neutral gray → `muted` / `muted-foreground` / `border`, success emerald →
// `success`, error red → `destructive`, warning yellow → `warning`, on their `-muted` surfaces); the dark: shades are
// gone (a role is already the mode's); tailwind-variants → class-variance-authority.

import React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cx } from "@foundry/catalog/lib/tremor/cx"

const badgeVariants = cva(
  "inline-flex items-center gap-x-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset",
  {
    variants: {
      variant: {
        default: "bg-primary/10 text-primary ring-primary/30",
        neutral: "bg-muted text-muted-foreground ring-border",
        success: "bg-success-muted text-success ring-success/30",
        error: "bg-destructive-muted text-destructive ring-destructive/20",
        warning: "bg-warning-muted text-warning ring-warning/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

interface BadgeProps
  extends React.ComponentPropsWithoutRef<"span">,
    VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }: BadgeProps, forwardedRef) => {
    return (
      <span
        ref={forwardedRef}
        className={cx(badgeVariants({ variant }), className)}
        data-family="chip-status"
        tremor-id="tremor-raw"
        {...props}
      />
    )
  },
)

Badge.displayName = "Badge"

/** The same component under its source's name, for a page that also uses the catalog's core Badge. */
const TremorBadge = Badge

export { Badge, TremorBadge, badgeVariants, type BadgeProps }
