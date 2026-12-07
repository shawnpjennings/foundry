"use client";

// Origin UI (coss ui) Radio group — installed with shadcn@4.21.0 from @coss/radio-group (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `origin-radio-group` (shadcn core has `radio-group`). Foundry
// patch: each radio is family `radio` (the theme's line, fill, focus and disabled), its corner the theme's radio radius
// (`--cmp-radio-radius`), its dot the tables' mark colour; coss's own colours, shadow and focus ring dropped.
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function RadioGroup({
  className,
  ...props
}: RadioGroupPrimitive.Props): React.ReactElement {
  return (
    <RadioGroupPrimitive
      className={cn("flex flex-col gap-3", className)}
      data-slot="radio-group"
      {...props}
    />
  );
}

export function Radio({
  className,
  ...props
}: RadioPrimitive.Root.Props): React.ReactElement {
  return (
    <RadioPrimitive.Root
      className={cn(
        "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-(--cmp-radio-radius,9999px) outline-none data-[disabled]:cursor-not-allowed sm:size-4",
        className,
      )}
      data-slot="radio"
      data-family="radio"
      {...props}
    >
      <RadioPrimitive.Indicator
        className="absolute inset-0 flex items-center justify-center rounded-[inherit] before:size-2 before:rounded-(--cmp-radio-radius,9999px) before:bg-(--mark-color,currentColor) data-[unchecked]:hidden sm:before:size-1.5"
        data-slot="radio-indicator"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroupPrimitive, RadioPrimitive, Radio as RadioGroupItem };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  RadioGroup as OriginRadioGroup,
  Radio as OriginRadio,
  Radio as OriginRadioGroupItem,
};
