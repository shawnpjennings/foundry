"use client";

// Origin UI (coss ui) Collapsible — installed with shadcn@4.21.0 from @coss/collapsible (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `origin-collapsible` (shadcn core has `collapsible`). Foundry
// patch: none (Base UI, no look of its own).
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Collapsible({
  ...props
}: CollapsiblePrimitive.Root.Props): React.ReactElement {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

export function CollapsibleTrigger({
  className,
  ...props
}: CollapsiblePrimitive.Trigger.Props): React.ReactElement {
  return (
    <CollapsiblePrimitive.Trigger
      className={className}
      data-slot="collapsible-trigger"
      {...props}
    />
  );
}

export function CollapsiblePanel({
  className,
  ...props
}: CollapsiblePrimitive.Panel.Props): React.ReactElement {
  return (
    <CollapsiblePrimitive.Panel
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-[ending-style]:h-0 data-[starting-style]:h-0",
        className,
      )}
      data-slot="collapsible-panel"
      {...props}
    />
  );
}

export { CollapsiblePrimitive, CollapsiblePanel as CollapsibleContent };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Collapsible as OriginCollapsible,
  CollapsibleTrigger as OriginCollapsibleTrigger,
  CollapsiblePanel as OriginCollapsiblePanel,
  CollapsiblePanel as OriginCollapsibleContent,
};
