// Tremor ProgressCircle [v0.0.3] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local
// registry item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): the variants' strokes are roles,
// the track the ring's colour at 20 % (default blue → `primary`, neutral gray → `muted` / `muted-foreground`, warning
// yellow → `warning`, error red → `destructive`, success emerald → `success`); tailwind-variants' slots → a plain map
// behind the same call shape (no tailwind-variants dependency). The ring's round caps are its stroke, not a corner.

import React from "react"

import { cx } from "@foundry/catalog/lib/tremor/cx"

const PROGRESS_CIRCLE_VARIANTS = {
  default: {
    background: "stroke-primary/20",
    circle: "stroke-primary",
  },
  neutral: {
    background: "stroke-muted",
    circle: "stroke-muted-foreground",
  },
  warning: {
    background: "stroke-warning/20",
    circle: "stroke-warning",
  },
  error: {
    background: "stroke-destructive/20",
    circle: "stroke-destructive",
  },
  success: {
    background: "stroke-success/20",
    circle: "stroke-success",
  },
} as const

type ProgressCircleVariant = keyof typeof PROGRESS_CIRCLE_VARIANTS

/** The track and ring classes of a variant (tailwind-variants' slot call shape: each slot is a function). */
const progressCircleVariants = ({ variant }: { variant?: ProgressCircleVariant | null } = {}) => {
  const v = PROGRESS_CIRCLE_VARIANTS[variant ?? "default"]
  return { background: () => v.background, circle: () => v.circle }
}

interface ProgressCircleProps extends Omit<React.SVGProps<SVGSVGElement>, "value"> {
  variant?: ProgressCircleVariant | null
  value?: number
  max?: number
  showAnimation?: boolean
  radius?: number
  strokeWidth?: number
  children?: React.ReactNode
}

const ProgressCircle = React.forwardRef<SVGSVGElement, ProgressCircleProps>(
  (
    {
      value = 0,
      max = 100,
      radius = 32,
      strokeWidth = 6,
      showAnimation = true,
      variant,
      className,
      children,
      ...props
    }: ProgressCircleProps,
    forwardedRef,
  ) => {
    const safeValue = Math.min(max, Math.max(value, 0))
    const normalizedRadius = radius - strokeWidth / 2
    const circumference = normalizedRadius * 2 * Math.PI
    const offset = circumference - (safeValue / max) * circumference

    const { background, circle } = progressCircleVariants({ variant })
    return (
      <div
        className={cx("relative")}
        role="progressbar"
        aria-label="Progress circle"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        data-max={max}
        data-value={safeValue ?? null}
        tremor-id="tremor-raw"
      >
        <svg
          ref={forwardedRef}
          width={radius * 2}
          height={radius * 2}
          viewBox={`0 0 ${radius * 2} ${radius * 2}`}
          className={cx("-rotate-90 transform", className)}
          {...props}
        >
          <circle
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            strokeWidth={strokeWidth}
            fill="transparent"
            stroke=""
            strokeLinecap="round"
            className={cx("transition-colors ease-linear", background())}
          />
          {safeValue >= 0 ? (
            <circle
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={offset}
              fill="transparent"
              stroke=""
              strokeLinecap="round"
              className={cx(
                "transition-colors ease-linear",
                circle(),
                showAnimation &&
                  "transform-gpu transition-all duration-300 ease-in-out",
              )}
            />
          ) : null}
        </svg>
        <div
          className={cx("absolute inset-0 flex items-center justify-center")}
        >
          {children}
        </div>
      </div>
    )
  },
)

ProgressCircle.displayName = "ProgressCircle"

export { ProgressCircle, progressCircleVariants, type ProgressCircleProps }
