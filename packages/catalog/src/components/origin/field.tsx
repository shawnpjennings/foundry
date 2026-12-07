"use client";

// Origin UI (coss ui) Field — installed with shadcn@4.21.0 from @coss/field (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-field` (shadcn core has `field`). Foundry patch: the label is family
// `label` (the theme's label case and font); the error text's `destructive-foreground` (coss's red text) →
// `destructive`; a disabled part's fixed `opacity-64` → the theme's `--disabled-opacity`.
import { Field as FieldPrimitive } from "@base-ui/react/field";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Field({
  className,
  ...props
}: FieldPrimitive.Root.Props): React.ReactElement {
  return (
    <FieldPrimitive.Root
      className={cn("flex flex-col items-start gap-2", className)}
      data-slot="field"
      {...props}
    />
  );
}

export function FieldLabel({
  className,
  ...props
}: FieldPrimitive.Label.Props): React.ReactElement {
  return (
    <FieldPrimitive.Label
      className={cn(
        "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground data-[disabled]:opacity-(--disabled-opacity) sm:text-sm/4",
        className,
      )}
      data-slot="field-label"
      data-family="label"
      {...props}
    />
  );
}

export function FieldItem({
  className,
  ...props
}: FieldPrimitive.Item.Props): React.ReactElement {
  return (
    <FieldPrimitive.Item
      className={cn("flex", className)}
      data-slot="field-item"
      {...props}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: FieldPrimitive.Description.Props): React.ReactElement {
  return (
    <FieldPrimitive.Description
      className={cn("text-muted-foreground text-xs", className)}
      data-slot="field-description"
      {...props}
    />
  );
}

export function FieldError({
  className,
  ...props
}: FieldPrimitive.Error.Props): React.ReactElement {
  return (
    <FieldPrimitive.Error
      className={cn("text-destructive text-xs", className)}
      data-slot="field-error"
      {...props}
    />
  );
}

export const FieldControl: typeof FieldPrimitive.Control =
  FieldPrimitive.Control;
export const FieldValidity: typeof FieldPrimitive.Validity =
  FieldPrimitive.Validity;

export { FieldPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Field as OriginField,
  FieldLabel as OriginFieldLabel,
  FieldItem as OriginFieldItem,
  FieldDescription as OriginFieldDescription,
  FieldError as OriginFieldError,
  FieldControl as OriginFieldControl,
  FieldValidity as OriginFieldValidity,
};
