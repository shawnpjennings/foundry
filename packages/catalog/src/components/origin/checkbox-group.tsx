"use client";

// Origin UI (coss ui) Checkbox group — installed with shadcn@4.21.0 from @coss/checkbox-group (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `checkbox-group`. Foundry patch: none (layout only).
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function CheckboxGroup({
  className,
  ...props
}: CheckboxGroupPrimitive.Props): React.ReactElement {
  return (
    <CheckboxGroupPrimitive
      className={cn("flex flex-col items-start gap-3", className)}
      {...props}
    />
  );
}

export { CheckboxGroupPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  CheckboxGroup as OriginCheckboxGroup,
};
