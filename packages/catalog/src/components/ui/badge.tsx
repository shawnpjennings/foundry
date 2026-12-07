// Badge — installed with shadcn@4.21.0 (base-vega, Base UI), adapted for Foundry (K1, foundry-7dg):
// family `chip-status` (INTERACTION_TABLES labelCase: case and tracking follow the bundle). Status
// variants (destructive, success, warning, info) are the status chip: the status surface
// (`<status>-muted`) with the status colour as text and line. Fills are in families.css.
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "",
        secondary: "",
        destructive: "",
        success: "",
        warning: "",
        info: "",
        outline: "",
        ghost: "",
        link: "underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
        "data-slot": "badge",
        "data-variant": variant ?? "default",
        "data-family": "chip-status",
      } as React.ComponentProps<"span">,
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
