// Tremor ProgressBar [v0.0.3] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local
// registry item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): the variants are roles, the track
// the bar's colour at 20 % (default blue → `primary`, neutral gray → `muted` / `muted-foreground`, warning yellow →
// `warning`, error red → `destructive`, success emerald → `success`); tailwind-variants' slots → a plain map behind the
// same `progressBarVariants({ variant })` call (no tailwind-variants dependency); the track's and bar's `rounded-full`
// → `rounded-4xl` (the radius ladder's top step); the label gray-900 / 50 → `foreground`.

import React from "react"

import { cx } from "@foundry/catalog/lib/tremor/cx"

const PROGRESS_BAR_VARIANTS = {
  default: {
    background: "bg-primary/20",
    bar: "bg-primary",
  },
  neutral: {
    background: "bg-muted",
    bar: "bg-muted-foreground",
  },
  warning: {
    background: "bg-warning/20",
    bar: "bg-warning",
  },
  error: {
    background: "bg-destructive/20",
    bar: "bg-destructive",
  },
  success: {
    background: "bg-success/20",
    bar: "bg-success",
  },
} as const

type ProgressBarVariant = keyof typeof PROGRESS_BAR_VARIANTS

/** The track and bar classes of a variant (tailwind-variants' slot call shape: each slot is a function). */
const progressBarVariants = ({ variant }: { variant?: ProgressBarVariant | null } = {}) => {
  const v = PROGRESS_BAR_VARIANTS[variant ?? "default"]
  return { background: () => v.background, bar: () => v.bar }
}

interface ProgressBarProps extends React.HTMLProps<HTMLDivElement> {
  variant?: ProgressBarVariant | null
  value?: number
  max?: number
  showAnimation?: boolean
  label?: string
}

const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value = 0,
      max = 100,
      label,
      showAnimation = false,
      variant,
      className,
      ...props
    }: ProgressBarProps,
    forwardedRef,
  ) => {
    const safeValue = Math.min(max, Math.max(value, 0))
    const { background, bar } = progressBarVariants({ variant })
    return (
      <div
        ref={forwardedRef}
        className={cx("flex w-full items-center", className)}
        role="progressbar"
        aria-label="Progress bar"
        aria-valuenow={value}
        aria-valuemax={max}
        tremor-id="tremor-raw"
        {...props}
      >
        <div
          className={cx(
            "relative flex h-2 w-full items-center rounded-4xl",
            background(),
          )}
        >
          <div
            className={cx(
              "h-full flex-col rounded-4xl",
              bar(),
              showAnimation &&
                "transform-gpu transition-all duration-300 ease-in-out",
            )}
            style={{
              width: max ? `${(safeValue / max) * 100}%` : `${safeValue}%`,
            }}
          />
        </div>
        {label ? (
          <span
            className={cx(
              // base
              "ml-2 whitespace-nowrap text-sm font-medium leading-none",
              // text color
              "text-foreground",
            )}
          >
            {label}
          </span>
        ) : null}
      </div>
    )
  },
)

ProgressBar.displayName = "ProgressBar"

export { ProgressBar, progressBarVariants, type ProgressBarProps }
