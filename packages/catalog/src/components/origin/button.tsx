"use client";

// Origin UI (coss ui) Button — installed with shadcn@4.21.0 from @coss/button (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-button` (shadcn core has `button`). Foundry patch: each variant takes the
// catalog's button family (`data-family`: default → button-primary, secondary and outline → button-secondary, ghost and
// link → button-ghost, destructive and destructive-outline → button-destructive), so the theme's INTERACTION_TABLES
// draw its fill, line, label case, label font, hover, press, focus and disabled, as every catalog button; coss's own
// colours, inset highlights (Tailwind palette white / black), shadows, focus ring and disabled opacity are dropped (the
// families' cells own those). The loading spinner is the catalog's Icon (./spinner).
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { Spinner } from "@foundry/catalog/components/origin/spinner";

/** Variant → INTERACTION_TABLES family (as the core button's BUTTON_FAMILY): the theme draws each. */
const BUTTON_FAMILY = {
  default: "button-primary",
  destructive: "button-destructive",
  "destructive-outline": "button-destructive",
  ghost: "button-ghost",
  link: "button-ghost",
  outline: "button-secondary",
  secondary: "button-secondary",
} as const;

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium text-base outline-none pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 disabled:pointer-events-none data-[loading]:select-none data-[loading]:text-transparent sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8 sm:size-7",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 rounded-md sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
        sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
        xl: "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-7 gap-1 rounded-md px-[calc(--spacing(2)-1px)] text-sm sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
      },
      // The look of each variant is its family's (BUTTON_FAMILY); only the link keeps an underline of its own.
      variant: {
        default: "",
        destructive: "",
        "destructive-outline": "",
        ghost: "",
        link: "underline-offset-4 hover:underline data-[pressed]:underline",
        outline: "",
        secondary: "",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled: boolean = Boolean(loading || disabledProp);
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    render ? undefined : "button";

  const defaultProps = {
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "aria-disabled": loading || undefined,
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    "data-family": BUTTON_FAMILY[variant ?? "default"],
    disabled: isDisabled,
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Button as OriginButton,
};
