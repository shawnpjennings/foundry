// Tremor Divider [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): the label gray-500 → `muted-foreground`; the
// rule gray-200 / 800 → `border`, its fixed 1px → the bundle's thin line (`--bw-thin`).

import React from "react"

import { cx } from "@foundry/catalog/lib/tremor/cx"

type DividerProps = React.ComponentPropsWithoutRef<"div">

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <div
      ref={forwardedRef}
      className={cx(
        // base
        "mx-auto my-6 flex w-full items-center justify-between gap-3 text-sm",
        // text color
        "text-muted-foreground",
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    >
      {children ? (
        <>
          <div
            className={cx(
              // base
              "h-(--bw-thin) w-full",
              // background color
              "bg-border",
            )}
          />
          <div className="whitespace-nowrap text-inherit">{children}</div>
          <div
            className={cx(
              // base
              "h-(--bw-thin) w-full",
              // background color
              "bg-border",
            )}
          />
        </>
      ) : (
        <div
          className={cx(
            // base
            "h-(--bw-thin) w-full",
            // background color
            "bg-border",
          )}
        />
      )}
    </div>
  ),
)

Divider.displayName = "Divider"

export { Divider }
