"use client";

// Origin UI (coss ui) Accordion — installed with shadcn@4.21.0 from @coss/accordion (MIT, Base UI) into
// components/origin (foundry-qwt). Catalog name `origin-accordion` (shadcn core has `accordion`). Foundry patch:
// the indicator chevron is the catalog's Icon (functional), drawn from the bundle's icon set; the rest reads roles and
// the radius ladder as shipped; a disabled part's fixed `opacity-64` → the theme's `--disabled-opacity`.
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { Icon } from "@foundry/catalog/components/icon";
import type React from "react";
import { cn } from "@foundry/catalog/lib/utils";

export function Accordion(
  props: AccordionPrimitive.Root.Props,
): React.ReactElement {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

export function AccordionItem({
  className,
  ...props
}: AccordionPrimitive.Item.Props): React.ReactElement {
  return (
    <AccordionPrimitive.Item
      className={cn("border-b last:border-b-0", className)}
      data-slot="accordion-item"
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props): React.ReactElement {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-4 text-left font-medium text-sm outline-none transition-all focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-(--disabled-opacity) data-[panel-open]:*:data-[slot=accordion-indicator]:rotate-180",
          className,
        )}
        data-slot="accordion-trigger"
        {...props}
      >
        {children}
        <Icon
          name="chevron-down"
          data-foundry-icon="functional"
          className="pointer-events-none size-4 shrink-0 translate-y-0.5 opacity-80 transition-transform duration-200 ease-in-out"
          data-slot="accordion-indicator"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionPanel({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props): React.ReactElement {
  return (
    <AccordionPrimitive.Panel
      className="h-(--accordion-panel-height) overflow-hidden text-muted-foreground text-sm transition-[height] duration-200 ease-in-out data-[ending-style]:h-0 data-[starting-style]:h-0"
      data-slot="accordion-panel"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { AccordionPrimitive, AccordionPanel as AccordionContent };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Accordion as OriginAccordion,
  AccordionItem as OriginAccordionItem,
  AccordionTrigger as OriginAccordionTrigger,
  AccordionPanel as OriginAccordionPanel,
  AccordionPanel as OriginAccordionContent,
};
