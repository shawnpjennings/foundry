// Tremor Button [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-button` (shadcn core has `button`). Foundry patch
// (foundry-eh9): each variant takes the catalog's button family (`data-family`: primary → button-primary, secondary
// and light → button-secondary, ghost → button-ghost, destructive → button-destructive), so the theme's
// INTERACTION_TABLES draw its states, label case and label font, as every catalog button (the approval card's lesson,
// foundry-2w6); what the tables leave alone keeps Tremor's look on roles (blue-500 → `primary`, gray fills →
// `background` / `muted`, red → `destructive`, gray text → `foreground`); Tremor's own hover / disabled colours, its
// `shadow-xs` and its blue focus outline are dropped (the families' cells own those); Radix Slot (`asChild`) → Base UI
// useRender; the loading spinner (Remix) → the catalog's Icon (functional); tailwind-variants → class-variance-authority.

import React from "react"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { Icon } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"

/** Tremor's variants → the catalog's button families (INTERACTION_TABLES). */
const BUTTON_FAMILY = {
  primary: "button-primary",
  secondary: "button-secondary",
  light: "button-secondary",
  ghost: "button-ghost",
  destructive: "button-destructive",
} as const

const buttonVariants = cva(
  [
    // base
    "relative inline-flex items-center justify-center whitespace-nowrap rounded-md border px-3 py-2 text-center text-sm font-medium transition-all duration-100 ease-in-out",
    // disabled
    "disabled:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          // border
          "border-transparent",
          // text color
          "text-primary-foreground",
          // background color
          "bg-primary",
        ],
        secondary: [
          // border
          "border-border",
          // text color
          "text-foreground",
          // background color
          "bg-background",
        ],
        light: [
          // border
          "border-transparent",
          // text color
          "text-foreground",
          // background color
          "bg-muted",
        ],
        ghost: [
          // border
          "border-transparent",
          // text color
          "text-foreground",
          // background color
          "bg-transparent",
        ],
        destructive: [
          // text color
          "text-destructive-foreground",
          // border
          "border-transparent",
          // background color
          "bg-destructive",
        ],
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  },
)

interface ButtonProps
  extends React.ComponentPropsWithoutRef<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
  loadingText?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      asChild,
      isLoading = false,
      loadingText,
      className,
      disabled,
      variant,
      children,
      ...props
    }: ButtonProps,
    forwardedRef,
  ) => {
    const family = BUTTON_FAMILY[variant ?? "primary"]
    // asChild: the single child is the button (Radix Slot's job, Base UI's useRender here)
    const slotted = useRender({
      render: children as React.ReactElement<Record<string, unknown>>,
      ref: forwardedRef,
      props: {
        className: cx(buttonVariants({ variant }), className),
        "data-family": family,
        "tremor-id": "tremor-raw",
        ...props,
      },
      enabled: !!asChild,
    })
    if (asChild) return slotted
    return (
      <button
        ref={forwardedRef}
        className={cx(buttonVariants({ variant }), className)}
        data-family={family}
        disabled={disabled || isLoading}
        tremor-id="tremor-raw"
        {...props}
      >
        {isLoading ? (
          <span className="pointer-events-none flex shrink-0 items-center justify-center gap-1.5">
            <Icon
              name="spinner"
              className="size-4 shrink-0 animate-spin"
              aria-hidden="true"
              data-foundry-icon="functional"
            />
            <span className="sr-only">
              {loadingText ? loadingText : "Loading"}
            </span>
            {loadingText ? loadingText : children}
          </span>
        ) : (
          children
        )}
      </button>
    )
  },
)

Button.displayName = "Button"

/** The same component under its source's name, for a page that also uses the catalog's core Button. */
const TremorButton = Button

export { Button, TremorButton, buttonVariants, BUTTON_FAMILY as TREMOR_BUTTON_FAMILY, type ButtonProps }
