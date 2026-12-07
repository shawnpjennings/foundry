// Origin UI (coss ui) Spinner — installed with shadcn@4.21.0 from @coss/spinner (MIT) into components/origin (
// foundry-qwt). Catalog name `origin-spinner` (shadcn core has `spinner`). Foundry patch: lucide's Loader2Icon → the
// catalog's Icon (`spinner`, functional), drawn from the bundle's icon set.
import type React from "react";
import { Icon, type IconProps } from "@foundry/catalog/components/icon";
import { cn } from "@foundry/catalog/lib/utils";

export function Spinner({
  className,
  ...props
}: Omit<IconProps, "name">): React.ReactElement {
  return (
    <Icon
      name="spinner"
      data-foundry-icon="functional"
      aria-label="Loading"
      className={cn("animate-spin", className)}
      role="status"
      {...props}
    />
  );
}

// Prefixed name too: shadcn core has its own Spinner, so a page can hold both (the export's proof page does).
export { Spinner as OriginSpinner };
