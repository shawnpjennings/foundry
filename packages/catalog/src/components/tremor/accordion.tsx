// Tremor Accordion [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-accordion` (shadcn core has `accordion`). Foundry
// patch (foundry-eh9): **Radix Accordion → Base UI Accordion** (Root, Item, Header, Trigger, Content → Panel; the
// accordion takes Base UI's props: `value` / `defaultValue` are arrays, `multiple` for more than one open item; open
// is Base UI's `data-panel-open` on the trigger); Tremor's own open / close keyframes on Radix's content height (not in
// this catalog) → a height transition on Base UI's `--accordion-panel-height`, same 150 ms curve; the trigger text
// gray-900 / 50 → `foreground`, disabled gray-400 / 600 → `dim`, its blue focus ring → `ring`; the plus glyph (Remix)
// → the catalog's Icon (decorative: the trigger's text says it), gray-400 / 600 → `dim`; content text gray-700 / 200 →
// `muted-foreground`; the item rule gray-200 / 800 → `border`.

import React from "react"
import { Accordion as AccordionPrimitives } from "@base-ui/react/accordion"

import { Icon } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"

type AccordionProps = Omit<AccordionPrimitives.Root.Props, "className"> & { className?: string }

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>((props, forwardedRef) => (
  <AccordionPrimitives.Root ref={forwardedRef} {...props} />
))

Accordion.displayName = "Accordion"

type AccordionTriggerProps = Omit<AccordionPrimitives.Trigger.Props, "className"> & { className?: string }

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <AccordionPrimitives.Header className="flex">
      <AccordionPrimitives.Trigger
        className={cx(
          // base
          "group flex flex-1 cursor-pointer items-center justify-between py-3 text-left text-sm leading-none font-medium",
          // text color
          "text-foreground",
          // disabled
          "data-disabled:cursor-default data-disabled:text-dim",
          //focus
          "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset",
          className,
        )}
        {...props}
        ref={forwardedRef}
      >
        {children}
        <Icon
          name="plus"
          className={cx(
            // base
            "size-5 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[panel-open]:-rotate-45",
            // text color
            "text-dim",
            // disabled
            "group-data-disabled:opacity-50",
          )}
          aria-hidden="true"
          focusable="false"
          data-foundry-icon="decorative"
        />
      </AccordionPrimitives.Trigger>
    </AccordionPrimitives.Header>
  ),
)

AccordionTrigger.displayName = "AccordionTrigger"

type AccordionContentProps = Omit<AccordionPrimitives.Panel.Props, "className"> & { className?: string }

const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <AccordionPrimitives.Panel
      ref={forwardedRef}
      className={cx(
        "h-(--accordion-panel-height) transform-gpu overflow-hidden transition-[height] duration-150 ease-[cubic-bezier(0.87,0,0.13,1)] data-[ending-style]:h-0 data-[starting-style]:h-0",
      )}
      {...props}
    >
      <div
        className={cx(
          // base
          "overflow-hidden pb-4 text-sm",
          // text color
          "text-muted-foreground",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitives.Panel>
  ),
)

AccordionContent.displayName = "AccordionContent"

type AccordionItemProps = Omit<AccordionPrimitives.Item.Props, "className"> & { className?: string }

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ className, ...props }, forwardedRef) => (
    <AccordionPrimitives.Item
      ref={forwardedRef}
      className={cx(
        // base
        "overflow-hidden border-b first:mt-0",
        // border color
        "border-border",
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    />
  ),
)

AccordionItem.displayName = "AccordionItem"

/** The same components under their source's name, for a page that also uses the catalog's core Accordion. */
const TremorAccordion = Accordion
const TremorAccordionContent = AccordionContent
const TremorAccordionItem = AccordionItem
const TremorAccordionTrigger = AccordionTrigger

export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  TremorAccordion,
  TremorAccordionContent,
  TremorAccordionItem,
  TremorAccordionTrigger,
}
