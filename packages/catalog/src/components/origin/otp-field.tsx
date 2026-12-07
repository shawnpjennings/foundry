"use client";

// Origin UI (coss ui) OTP field — installed with shadcn@4.21.0 from @coss/otp-field (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `otp-field`. Foundry patch: each slot is family `input` (fill,
// line, font, focus from the theme); coss's border, fill, shadows and focus ring dropped; the separator dash
// `rounded-full` → `rounded-4xl`; disabled opacity → `--disabled-opacity`. The item's `animate-caret-blink` keyframes
// are not needed (no caret is drawn).
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import type * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { Separator } from "@foundry/catalog/components/origin/separator";

export function OTPField({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof OTPFieldPrimitive.Root> & {
  size?: "default" | "lg";
}): React.ReactElement {
  return (
    <OTPFieldPrimitive.Root
      className={cn(
        "flex items-center gap-2 has-disabled:opacity-(--disabled-opacity)",
        className,
      )}
      data-size={size}
      data-slot="otp-field"
      {...props}
    />
  );
}

export function OTPFieldInput({
  className,
  ...props
}: React.ComponentProps<typeof OTPFieldPrimitive.Input>): React.ReactElement {
  return (
    <OTPFieldPrimitive.Input
      className={cn(
        "relative in-[[data-slot=otp-field][data-size=lg]]:size-10 size-9 min-w-0 rounded-lg text-center in-[[data-slot=otp-field][data-size=lg]]:text-lg text-base text-foreground in-[[data-slot=otp-field][data-size=lg]]:leading-10 leading-9 outline-none focus-visible:z-10 aria-invalid:border-destructive sm:in-[[data-slot=otp-field][data-size=lg]]:size-9 sm:size-8 sm:in-[[data-slot=otp-field][data-size=lg]]:text-base sm:text-sm sm:in-[[data-slot=otp-field][data-size=lg]]:leading-9 sm:leading-8",
        className,
      )}
      data-slot="otp-field-input"
      data-family="input"
      spellCheck={false}
      {...props}
    />
  );
}

export function OTPFieldSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>): React.ReactElement {
  return (
    <OTPFieldPrimitive.Separator
      render={
        <Separator
          className={cn(
            "rounded-4xl bg-input data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-3",
            className,
          )}
          orientation="horizontal"
          {...props}
        />
      }
    />
  );
}

export { OTPFieldPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  OTPField as OriginOTPField,
  OTPFieldInput as OriginOTPFieldInput,
  OTPFieldSeparator as OriginOTPFieldSeparator,
};
