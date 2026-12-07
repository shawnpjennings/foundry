// Tremor Card [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry item
// registries/tremor/tremor-charts.json. Catalog name `tremor-card` (shadcn core has `card`). Foundry patch
// (foundry-eh9): the card takes the catalog's `card` family (`data-family`), so the theme's INTERACTION_TABLES draw its
// fill, line and elevation as every catalog card; underneath, Tremor's white / #090E1A fill → `card` (with
// `card-foreground` text) and its gray-200 / 900 line → `border`; its stock `shadow-xs` is dropped (the family's
// elevation token owns it); Radix Slot (`asChild`) → Base UI useRender.

import React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cx } from "@foundry/catalog/lib/tremor/cx"

interface CardProps extends React.ComponentPropsWithoutRef<"div"> {
  asChild?: boolean
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, asChild, children, ...props }, forwardedRef) => {
    const cardClassName = cx(
      // base
      "relative w-full rounded-lg border p-6 text-left",
      // background color
      "bg-card text-card-foreground",
      // border color
      "border-border",
      className,
    )
    const slotted = useRender({
      render: children as React.ReactElement<Record<string, unknown>>,
      ref: forwardedRef,
      props: { className: cardClassName, "data-family": "card", "tremor-id": "tremor-raw", ...props },
      enabled: !!asChild,
    })
    if (asChild) return slotted
    return (
      <div
        ref={forwardedRef}
        className={cardClassName}
        data-family="card"
        tremor-id="tremor-raw"
        {...props}
      >
        {children}
      </div>
    )
  },
)

Card.displayName = "Card"

/** The same component under its source's name, for a page that also uses the catalog's core Card. */
const TremorCard = Card

export { Card, TremorCard, type CardProps }
