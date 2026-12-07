// Tremor Input [v2.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry item
// registries/tremor/tremor-charts.json. Catalog name `tremor-input` (shadcn core has `input`). Foundry patch
// (foundry-eh9): the field takes the catalog's `input` family (`data-family`), so its fill, line, font (the bundle's
// input font), focus and disabled look are the theme's INTERACTION_TABLES, as every catalog field; Tremor's gray /
// white fill, line, placeholder, disabled and blue focus classes and its `shadow-xs` are dropped (the family owns
// them); the file button gray → `muted` / `muted-foreground` / `input`, hover `accent`, its 5px corner → `rounded-sm`
// and its 1px rule → `--bw-thin`; the search glyph (decorative) and the password eye (functional) are the catalog's
// Icon instead of Remix; the eye toggle's focus outline reads `ring`; the error state is `destructive`;
// tailwind-variants → class-variance-authority.

import React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { Icon } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"
import { hasErrorInput } from "@foundry/catalog/lib/tremor/has-error-input"

const inputStyles = cva(
  [
    // base
    "relative block w-full appearance-none rounded-md border px-2.5 py-2 outline-hidden transition sm:text-sm",
    // disabled
    "disabled:pointer-events-none",
    // file
    [
      "file:-my-2 file:-ml-2.5 file:cursor-pointer file:rounded-l-sm file:rounded-r-none file:border-0 file:px-3 file:py-2 file:outline-hidden focus:outline-hidden file:disabled:pointer-events-none",
      "file:border-solid file:border-input file:bg-muted file:text-muted-foreground file:hover:bg-accent",
      "file:[border-inline-end-width:var(--bw-thin)] file:[margin-inline-end:0.75rem]",
      "file:disabled:text-dim",
    ],
    // remove search cancel button (optional)
    "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
  ],
  {
    variants: {
      hasError: {
        true: hasErrorInput,
      },
      // number input
      enableStepper: {
        false:
          "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
      },
    },
  },
)

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputStyles> {
  inputClassName?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      inputClassName,
      hasError,
      enableStepper = true,
      type,
      ...props
    }: InputProps,
    forwardedRef,
  ) => {
    const [typeState, setTypeState] = React.useState(type)

    const isPassword = type === "password"
    const isSearch = type === "search"

    return (
      <div className={cx("relative w-full", className)} tremor-id="tremor-raw">
        <input
          ref={forwardedRef}
          type={isPassword ? typeState : type}
          className={cx(
            inputStyles({ hasError, enableStepper }),
            {
              "pl-8": isSearch,
              "pr-10": isPassword,
            },
            inputClassName,
          )}
          data-family="input"
          {...props}
        />
        {isSearch && (
          <div
            className={cx(
              // base
              "pointer-events-none absolute bottom-0 left-2 flex h-full items-center justify-center",
              // text color
              "text-dim",
            )}
          >
            <Icon
              name="search"
              className="size-[1.125rem] shrink-0"
              aria-hidden="true"
              data-foundry-icon="decorative"
            />
          </div>
        )}
        {isPassword && (
          <div
            className={cx(
              "absolute bottom-0 right-0 flex h-full items-center justify-center px-3",
            )}
          >
            <button
              aria-label="Change password visibility"
              className={cx(
                // base
                "h-fit w-fit rounded-xs outline-hidden transition-all",
                // text
                "text-dim",
                // hover
                "hover:text-muted-foreground",
                focusRing,
              )}
              type="button"
              onClick={() => {
                setTypeState(typeState === "password" ? "text" : "password")
              }}
            >
              <span className="sr-only">
                {typeState === "password" ? "Show password" : "Hide password"}
              </span>
              {typeState === "password" ? (
                <Icon name="eye" aria-hidden="true" className="size-5 shrink-0" data-foundry-icon="functional" />
              ) : (
                <Icon name="eye-off" aria-hidden="true" className="size-5 shrink-0" data-foundry-icon="functional" />
              )}
            </button>
          </div>
        )}
      </div>
    )
  },
)

Input.displayName = "Input"

/** The same component under its source's name, for a page that also uses the catalog's core Input. */
const TremorInput = Input

export { Input, TremorInput, inputStyles, type InputProps }
