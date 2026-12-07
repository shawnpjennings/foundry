"use client";

// Origin UI (coss ui) Checkbox — installed with shadcn@4.21.0 from @coss/checkbox (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-checkbox` (shadcn core has `checkbox`). Foundry patch: family `checkbox`:
// the theme's INTERACTION_TABLES draw its box, line, checked fill, check mark (`--mark-color`), focus and disabled;
// coss's own colours, shadow and focus ring dropped; fixed 0.25rem / 3px corners → the catalog checkbox's
// `min(var(--radius), 4px)`.
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Checkbox({
  className,
  ...props
}: CheckboxPrimitive.Root.Props): React.ReactElement {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-[min(var(--radius),4px)] outline-none data-[disabled]:cursor-not-allowed sm:size-4",
        className,
      )}
      data-slot="checkbox"
      data-family="checkbox"
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className="absolute inset-0 flex items-center justify-center rounded-[inherit] data-[unchecked]:hidden"
        data-slot="checkbox-indicator"
        render={(
          props: React.ComponentProps<"span">,
          state: CheckboxPrimitive.Indicator.State,
        ) => (
          <span {...props}>
            {state.indeterminate ? (
              <svg
                aria-hidden="true"
                className="size-3.5 sm:size-3"
                fill="none"
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5.252 12h13.496" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="size-3.5 sm:size-3"
                fill="none"
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { CheckboxPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Checkbox as OriginCheckbox,
};
