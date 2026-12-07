// Spinner — installed with shadcn@4.21.0 (base-vega), adapted for Foundry (foundry-77j): the loader is the catalog's
// Icon (`spinner`, functional: it is the whole message), drawn from the bundle's icon set; it spins in currentColor.
import { cn } from "cn"

import { Icon, type IconProps } from "@foundry/catalog/components/icon"

function Spinner({ className, ...props }: Omit<IconProps, "name">) {
  return (
    <Icon name="spinner" data-foundry-icon="functional" data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
