// Tremor Textarea [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-textarea` (shadcn core has `textarea`). Foundry patch
// (foundry-eh9): the field takes the catalog's `input` family (`data-family`), so its fill, line, font (the bundle's
// input font), focus and disabled look are the theme's INTERACTION_TABLES, as every catalog field; Tremor's own gray /
// white fill, line, placeholder, disabled and blue focus classes and its `shadow-xs` are dropped (the family owns
// them); geometry is Tremor's; the error state is `destructive` (lib/tremor/has-error-input).

import React from "react"

import { cx } from "@foundry/catalog/lib/tremor/cx"
import { hasErrorInput } from "@foundry/catalog/lib/tremor/has-error-input"

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, ...props }: TextareaProps, forwardedRef) => {
    return (
      <textarea
        ref={forwardedRef}
        className={cx(
          // base
          "flex min-h-[4rem] w-full rounded-md border px-3 py-1.5 outline-hidden transition-colors sm:text-sm",
          // error
          hasError ? hasErrorInput : "",
          className,
        )}
        data-family="input"
        tremor-id="tremor-raw"
        {...props}
      />
    )
  },
)

Textarea.displayName = "Textarea"

/** The same component under its source's name, for a page that also uses the catalog's core Textarea. */
const TremorTextarea = Textarea

export { Textarea, TremorTextarea, type TextareaProps }
