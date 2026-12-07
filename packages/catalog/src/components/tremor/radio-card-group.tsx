// Tremor Radio Card [v1.0.0] (RadioCardGroup, RadioCardItem, RadioCardIndicator) — Tremor Raw @ ca4d588 (Apache-2.0),
// installed with shadcn@4.21.0 from the local registry item registries/tremor/tremor-charts.json. Foundry patch
// (foundry-eh9): **Radix RadioGroup → Base UI RadioGroup and Radio** (the card is a Radio.Root rendered as a native
// `<button>`, the indicator's dot a Radio.Indicator; `data-checked` for Radix's `data-state`); the card on roles: white
// / gray-950 fill → `background`, gray-300 / 800 line → `input` at the bundle's line width (`--bw-default`, was 1px),
// checked blue-500 → `primary`, disabled gray-50 / 100 → `muted` / `border`, `shadow-xs` → --shadow-sm, focus ring →
// `ring` (lib/tremor/focus-input); the indicator's circle white / blue → `background` / `primary` with a
// `primary-foreground` dot, its corner and the dot's the bundle's radio corner (`--cmp-radio-radius`, was
// `rounded-full`).

import React from "react"
import { Radio as RadioPrimitives } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitives } from "@base-ui/react/radio-group"

import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusInput } from "@foundry/catalog/lib/tremor/focus-input"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"

type RadioCardGroupProps = Omit<RadioGroupPrimitives.Props, "className"> & { className?: string }

const RadioCardGroup = React.forwardRef<HTMLDivElement, RadioCardGroupProps>(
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

RadioCardGroup.displayName = "RadioCardGroup"

type RadioCardItemProps = Omit<RadioPrimitives.Root.Props, "className" | "render" | "nativeButton"> & {
  className?: string
}

const RadioCardItem = React.forwardRef<HTMLButtonElement, RadioCardItemProps>(
  ({ className, children, ...props }, forwardedRef) => {
    return (
      <RadioPrimitives.Root
        ref={forwardedRef as React.Ref<HTMLSpanElement>}
        nativeButton
        render={<button type="button" />}
        className={cx(
          // base
          "group relative w-full rounded-md border-(length:--bw-default) border-solid p-4 text-left shadow-(--shadow-sm) transition focus:outline-hidden not-data-disabled:cursor-pointer",
          // background color
          "bg-background",
          // border color
          "border-input",
          "data-checked:border-primary",
          // disabled
          "data-disabled:border-border",
          "data-disabled:bg-muted data-disabled:shadow-none",
          focusInput,
          className,
        )}
        {...props}
      >
        {children}
      </RadioPrimitives.Root>
    )
  },
)

RadioCardItem.displayName = "RadioCardItem"

type RadioCardIndicatorProps = Omit<RadioPrimitives.Indicator.Props, "className"> & { className?: string }

const RadioCardIndicator = React.forwardRef<HTMLSpanElement, RadioCardIndicatorProps>(
  ({ className, ...props }, forwardedRef) => {
    return (
      <div
        className={cx(
          // base
          "relative flex size-4 shrink-0 appearance-none items-center justify-center rounded-[var(--cmp-radio-radius,9999px)] border-(length:--bw-default) border-solid shadow-(--shadow-sm) outline-hidden",
          // border color
          "border-input",
          // background color
          "bg-background",
          // checked
          "group-data-checked:border-transparent group-data-checked:bg-primary",
          // disabled
          "group-data-disabled:border-border group-data-disabled:bg-muted group-data-disabled:text-dim",
          // focus
          focusRing,
          className,
        )}
      >
        <RadioPrimitives.Indicator
          ref={forwardedRef}
          className={cx("flex items-center justify-center")}
          {...props}
        >
          <div
            className={cx(
              // base
              "size-1.5 shrink-0 rounded-[var(--cmp-radio-radius,9999px)]",
              // indicator
              "bg-primary-foreground",
              // disabled
              "group-data-disabled:bg-dim",
            )}
          />
        </RadioPrimitives.Indicator>
      </div>
    )
  },
)

RadioCardIndicator.displayName = "RadioCardIndicator"

export { RadioCardGroup, RadioCardIndicator, RadioCardItem }
