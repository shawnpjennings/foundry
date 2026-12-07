"use client"

// Checkbox — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K1, foundry-7dg):
// family `checkbox` (INTERACTION_TABLES "Checkbox / Radio"); the mark takes the table's mark-color.
// Indeterminate shows a dash; checked shows a check. Both marks are functional icons
// (`data-foundry-icon="functional"`): they stay when the icon library is none (U2, J13). Drawn from the
// bundle's icon set through Iconify (U7, ./icon).
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { Icon } from "@foundry/catalog/components/icon"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-family="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center after:absolute after:-inset-x-3 after:-inset-y-2 group-has-disabled/field:opacity-(--disabled-opacity)",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center transition-none [&>svg]:size-3.5"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>{state.indeterminate ? <Icon name="minus" data-foundry-icon="functional" /> : <Icon name="check" data-foundry-icon="functional" />}</span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
