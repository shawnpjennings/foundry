"use client";

// Origin UI (coss ui) Label — installed with shadcn@4.21.0 from @coss/label (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-label` (shadcn core has `label`). Foundry patch: family `label` (the
// theme's label case, tracking and font).
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Label({
  className,
  render,
  ...props
}: useRender.ComponentProps<"label">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4",
      className,
    ),
    "data-slot": "label",
    "data-family": "label",
  };

  return useRender({
    defaultTagName: "label",
    props: mergeProps<"label">(defaultProps, props),
    render,
  });
}

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Label as OriginLabel,
};
