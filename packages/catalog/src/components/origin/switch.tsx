"use client";

// Origin UI (coss ui) Switch — installed with shadcn@4.21.0 from @coss/switch (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-switch` (shadcn core has `switch`). Foundry patch: family `checkbox` (as
// the core switch: a boolean control), its box and knob the catalog switch's (families.css `[data-slot=switch]`,
// `[data-slot=switch-thumb]`: the theme's corner, line and mark colour) instead of coss's pill (`rounded-full`,
// `--thumb-size` radius), primary fill and focus ring.
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Switch({
  className,
  ...props
}: SwitchPrimitive.Root.Props): React.ReactElement {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "inline-flex shrink-0 items-center outline-none transition-[background-color,box-shadow] duration-200 data-[disabled]:cursor-not-allowed",
        className,
      )}
      data-slot="switch"
      data-family="checkbox"
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block aspect-square h-full shadow-(--shadow-sm)",
        )}
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  );
}

export { SwitchPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Switch as OriginSwitch,
};
