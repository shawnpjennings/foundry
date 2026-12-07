"use client";

// Origin UI (coss ui) Number field — installed with shadcn@4.21.0 from @coss/number-field (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `number-field`. Foundry patch: the group's box is family `input`;
// coss's border, fill and shadow dropped, its focus ring kept (the focus is inside the group); the scrub cursor's
// `fill="black" stroke="white"` and literal drop shadow → `currentColor` (foreground) on a `--background` stroke; the
// stepper buttons' inner corner `calc(radius-lg - 1px)` → the theme's radius less its default line (`max(0px,
// calc(var(--radius) - var(--bw-default)))`, the group's own line); a disabled field's group carries `aria-disabled`
// (Base UI marks it `data-disabled` only; foundry check drove it as an enabled input in RawBlock).
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { Icon } from "@foundry/catalog/components/icon";
import * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { Label } from "@foundry/catalog/components/origin/label";

export const NumberFieldContext: React.Context<{
  fieldId: string;
} | null> = React.createContext<{
  fieldId: string;
} | null>(null);

export function NumberField({
  id,
  className,
  size = "default",
  ...props
}: NumberFieldPrimitive.Root.Props & {
  size?: "sm" | "default" | "lg";
}): React.ReactElement {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;

  return (
    <NumberFieldContext.Provider value={{ fieldId }}>
      <NumberFieldPrimitive.Root
        className={cn("flex w-full flex-col items-start gap-2", className)}
        data-size={size}
        data-slot="number-field"
        id={fieldId}
        {...props}
      />
    </NumberFieldContext.Provider>
  );
}

export function NumberFieldGroup({
  className,
  ...props
}: NumberFieldPrimitive.Group.Props): React.ReactElement {
  return (
    <NumberFieldPrimitive.Group
      className={cn(
        "relative flex w-full justify-between rounded-lg text-base text-foreground ring-ring/24 transition-shadow focus-within:ring-[3px] focus-within:has-aria-invalid:ring-destructive/16 data-[disabled]:pointer-events-none sm:text-sm dark:has-aria-invalid:ring-destructive/24 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      data-slot="number-field-group"
      data-family="input"
      // A disabled field's group says so (Base UI marks it data-disabled only), so it is not driven as an enabled input.
      render={(groupProps: React.ComponentProps<"div">, state: NumberFieldPrimitive.Group.State) => (
        <div {...groupProps} aria-disabled={state.disabled || undefined} />
      )}
      {...props}
    />
  );
}

export function NumberFieldDecrement({
  className,
  ...props
}: NumberFieldPrimitive.Decrement.Props): React.ReactElement {
  return (
    <NumberFieldPrimitive.Decrement
      className={cn(
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-s-[max(0px,calc(var(--radius)-var(--bw-default)))] in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
        className,
      )}
      data-slot="number-field-decrement"
      {...props}
    >
      <Icon name="minus" data-foundry-icon="functional" />
    </NumberFieldPrimitive.Decrement>
  );
}

export function NumberFieldIncrement({
  className,
  ...props
}: NumberFieldPrimitive.Increment.Props): React.ReactElement {
  return (
    <NumberFieldPrimitive.Increment
      className={cn(
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-e-[max(0px,calc(var(--radius)-var(--bw-default)))] in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
        className,
      )}
      data-slot="number-field-increment"
      {...props}
    >
      <Icon name="plus" data-foundry-icon="functional" />
    </NumberFieldPrimitive.Increment>
  );
}

export function NumberFieldInput({
  className,
  ...props
}: NumberFieldPrimitive.Input.Props): React.ReactElement {
  return (
    <NumberFieldPrimitive.Input
      className={cn(
        "h-8.5 in-data-[size=lg]:h-9.5 in-data-[size=sm]:h-7.5 w-full min-w-0 grow bg-transparent in-data-[size=sm]:px-[calc(--spacing(2.5)-1px)] px-[calc(--spacing(3)-1px)] text-center text-foreground tabular-nums in-data-[size=lg]:leading-9.5 in-data-[size=sm]:leading-7.5 leading-8.5 outline-none sm:h-7.5 sm:in-data-[size=lg]:h-8.5 sm:in-data-[size=sm]:h-6.5 sm:in-data-[size=lg]:leading-8.5 sm:in-data-[size=sm]:leading-8.5 sm:leading-7.5",
        className,
      )}
      data-slot="number-field-input"
      {...props}
    />
  );
}

export function NumberFieldScrubArea({
  className,
  label,
  ...props
}: NumberFieldPrimitive.ScrubArea.Props & {
  label: string;
}): React.ReactElement {
  const context = React.useContext(NumberFieldContext);

  if (!context) {
    throw new Error(
      "NumberFieldScrubArea must be used within a NumberField component for accessibility.",
    );
  }

  return (
    <NumberFieldPrimitive.ScrubArea
      className={cn("flex cursor-ew-resize", className)}
      data-slot="number-field-scrub-area"
      {...props}
    >
      <Label className="cursor-ew-resize" htmlFor={context.fieldId}>
        {label}
      </Label>
      <NumberFieldPrimitive.ScrubAreaCursor className="text-foreground">
        <CursorGrowIcon />
      </NumberFieldPrimitive.ScrubAreaCursor>
    </NumberFieldPrimitive.ScrubArea>
  );
}

export function CursorGrowIcon(
  props: React.ComponentProps<"svg">,
): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      fill="currentColor"
      height="14"
      stroke="var(--background)"
      viewBox="0 0 24 14"
      width="26"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z" />
    </svg>
  );
}

export { NumberFieldPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  NumberFieldContext as OriginNumberFieldContext,
  NumberField as OriginNumberField,
  NumberFieldGroup as OriginNumberFieldGroup,
  NumberFieldDecrement as OriginNumberFieldDecrement,
  NumberFieldIncrement as OriginNumberFieldIncrement,
  NumberFieldInput as OriginNumberFieldInput,
  NumberFieldScrubArea as OriginNumberFieldScrubArea,
  CursorGrowIcon as OriginCursorGrowIcon,
};
