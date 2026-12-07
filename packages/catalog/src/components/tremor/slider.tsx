// Tremor Slider [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-slider` (shadcn core has `slider`). Foundry patch
// (foundry-eh9): **Radix Slider → Base UI Slider** (Root, Control, Track, Indicator for Radix's Range, one Thumb per
// value with its index; `data-orientation` read by the bundle's data-horizontal / data-vertical variants); the track
// gray-200 / 800 → `muted`, the range blue-500 → `primary` (disabled gray → `dim`), the thumb white with a gray-400 / 500
// line → `background` with a `border-strong` line, its `shadow-sm` → --shadow-sm; the thumb takes the radio family's
// focus cells (`radio@focus`), so focus follows the bundle's focus variant (as the core slider) instead of Tremor's
// blue outline; `rounded-full` on track and range → `rounded-4xl`, the thumb's → the bundle's radio corner.

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cx } from "@foundry/catalog/lib/tremor/cx"

interface SliderProps extends Omit<SliderPrimitive.Root.Props, "className"> {
  className?: string
  ariaLabelThumb?: string
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ className, ariaLabelThumb, ...props }, forwardedRef) => {
    const value = props.value ?? props.defaultValue
    const values = Array.isArray(value) ? value : [value ?? props.min ?? 0]
    return (
      <SliderPrimitive.Root
        ref={forwardedRef}
        className={cx(
          // base
          "relative flex cursor-pointer touch-none select-none",
          // orientation
          "data-horizontal:w-full data-horizontal:items-center",
          "data-vertical:h-full data-vertical:w-fit data-vertical:justify-center",
          // disabled
          "data-disabled:pointer-events-none",
          className,
        )}
        tremor-id="tremor-raw"
        {...props}
      >
        <SliderPrimitive.Control className="relative flex w-full grow items-center data-vertical:h-full data-vertical:flex-col">
          <SliderPrimitive.Track
            className={cx(
              // base
              "relative grow overflow-hidden rounded-4xl bg-muted",
              // orientation
              "data-horizontal:h-1.5 data-horizontal:w-full",
              "data-vertical:h-full data-vertical:w-1.5",
            )}
          >
            <SliderPrimitive.Indicator
              className={cx(
                // base
                "absolute rounded-4xl bg-primary",
                // orientation
                "data-horizontal:h-full",
                "data-vertical:w-full",
                // disabled
                "data-disabled:bg-dim",
              )}
            />
          </SliderPrimitive.Track>
          {values.map((_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={values.length > 1 ? index : undefined}
              className={cx(
                // base
                "block size-[17px] shrink-0 rounded-[var(--cmp-radio-radius,9999px)] border shadow-(--shadow-sm) transition-all",
                // border color
                "border-border-strong",
                // background color
                "bg-background",
                // disabled
                "data-disabled:pointer-events-none data-disabled:bg-muted",
              )}
              data-family="radio@focus"
              aria-label={ariaLabelThumb}
            />
          ))}
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    )
  },
)

Slider.displayName = "Slider"

/** The same component under its source's name, for a page that also uses the catalog's core Slider. */
const TremorSlider = Slider

export { Slider, TremorSlider }
