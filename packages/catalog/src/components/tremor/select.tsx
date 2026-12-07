// Tremor Select [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-select` (shadcn core has `select`). Foundry patch
// (foundry-eh9): **Radix Select → Base UI Select** (Root, Trigger, Value, Icon, Portal, Positioner, Popup for Content,
// List for Viewport, Item, ItemText, ItemIndicator, Group, GroupLabel, Separator, ScrollUpArrow / ScrollDownArrow;
// Radix's `position="popper"` is Base UI's `alignItemWithTrigger={false}`, the default here as upstream's; the value
// shows the picked item's label when the root is given `items`, as Base UI asks); the trigger takes the catalog's
// `input` family (`data-family`): fill, line, font, focus and disabled are the theme's INTERACTION_TABLES, Tremor's
// gray / white classes, `shadow-xs` and blue focus dropped (the family owns them), its placeholder gray-500 →
// `muted-foreground`; the popup portals into the pane (the catalog's CatalogProvider container), positioned fixed with
// the pane as its collision boundary (foundry-2k4 found the core select without one), so it opens inside the pane it
// came from; Radix's trigger-width and available-height variables → Base UI's `--anchor-width` and
// `--available-height`; popup white / gray-950 → `popover` with `popover-foreground` text, gray-200 / 800 line →
// `border`, `shadow-xl shadow-black/[2.5%]` → --shadow-lg; items' hover and focus gray-100 / 900 → `accent`
// (Base UI's `data-highlighted`), disabled → `dim`, checked `font-semibold` on Base UI's `data-selected`; the group
// label gray-500 → `muted-foreground`, the separator gray-300 / 700 → `border`; Remix glyphs (chevrons, check) → the
// catalog's Icon (functional); Tremor's own keyframes → tw-animate-css's fade and slide. Base UI's popup adds a
// scrollbar-hiding `<style>` to the page when it opens: switched off (CSPProvider `disableStyleElements`, as the core
// scroll area) and its two rules drawn as the popup's and list's classes, so the item adds no stylesheet (E10 test 4).

import React from "react"
import { CSPProvider } from "@base-ui/react/csp-provider"
import { Select as SelectPrimitives } from "@base-ui/react/select"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Icon } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"
import { hasErrorInput } from "@foundry/catalog/lib/tremor/has-error-input"

const Select = SelectPrimitives.Root

const SelectGroup = SelectPrimitives.Group

const SelectValue = SelectPrimitives.Value

const selectTriggerStyles = [
  cx(
    // base
    "group/trigger flex w-full select-none items-center justify-between gap-2 truncate rounded-md border px-3 py-2 outline-hidden transition sm:text-sm",
    // placeholder
    "data-placeholder:text-muted-foreground",
    // disabled
    "data-disabled:pointer-events-none",
  ),
]

type SelectTriggerProps = Omit<SelectPrimitives.Trigger.Props, "className"> & {
  className?: string
  hasError?: boolean
}

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, hasError, children, ...props }, forwardedRef) => {
    return (
      <SelectPrimitives.Trigger
        ref={forwardedRef}
        className={cx(selectTriggerStyles, hasError ? hasErrorInput : "", className)}
        data-family="input"
        tremor-id="tremor-raw"
        {...props}
      >
        <span className="truncate">{children}</span>
        <SelectPrimitives.Icon
          render={
            <Icon
              name="chevrons-up-down"
              className={cx(
                // base
                "size-4 shrink-0",
                // text color
                "text-dim",
                // disabled
                "group-data-disabled/trigger:opacity-50",
              )}
              data-foundry-icon="functional"
            />
          }
        />
      </SelectPrimitives.Trigger>
    )
  },
)

SelectTrigger.displayName = "SelectTrigger"

type ScrollArrowProps = Omit<SelectPrimitives.ScrollUpArrow.Props, "className"> & { className?: string }

const SelectScrollUpButton = React.forwardRef<HTMLDivElement, ScrollArrowProps>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.ScrollUpArrow
    ref={forwardedRef}
    className={cx("flex cursor-default items-center justify-center bg-popover py-1", className)}
    {...props}
  >
    <Icon name="chevron-up" className="size-3 shrink-0" aria-hidden="true" data-foundry-icon="functional" />
  </SelectPrimitives.ScrollUpArrow>
))
SelectScrollUpButton.displayName = "SelectScrollUpButton"

const SelectScrollDownButton = React.forwardRef<HTMLDivElement, ScrollArrowProps>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.ScrollDownArrow
    ref={forwardedRef}
    className={cx("flex cursor-default items-center justify-center bg-popover py-1", className)}
    {...props}
  >
    <Icon name="chevron-down" className="size-3 shrink-0" aria-hidden="true" data-foundry-icon="functional" />
  </SelectPrimitives.ScrollDownArrow>
))
SelectScrollDownButton.displayName = "SelectScrollDownButton"

type SelectContentProps = Omit<SelectPrimitives.Popup.Props, "className"> &
  Pick<SelectPrimitives.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"> & {
    className?: string
    /** Radix's names: "popper" (the default) opens below the trigger, "item-aligned" over it. */
    position?: "popper" | "item-aligned"
  }

const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
  (
    { className, position = "popper", children, sideOffset = 8, collisionPadding = 10, side, align, alignOffset, ...props },
    forwardedRef,
  ) => {
    const { portalContainer } = useCatalog()
    return (
      <SelectPrimitives.Portal container={portalContainer ?? undefined}>
        <SelectPrimitives.Positioner
          side={side}
          align={align}
          alignOffset={alignOffset}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          alignItemWithTrigger={position === "item-aligned"}
          positionMethod={portalContainer ? "fixed" : undefined}
          collisionBoundary={portalContainer ?? undefined}
          className="z-50"
        >
          {/* Base UI's popup adds a <style> to the page for its scrollbar-hiding class; switched off here and the rule
              is the popup's and the list's own classes below (no stylesheet of the item's own at run time, E10). */}
          <CSPProvider disableStyleElements>
          <SelectPrimitives.Popup
            ref={forwardedRef}
            className={cx(
              // base
              "relative z-50 overflow-hidden rounded-md border shadow-(--shadow-lg) outline-hidden",
              // widths
              "min-w-(--anchor-width) max-w-[95vw]",
              // heights
              "max-h-(--available-height)",
              // background color
              "bg-popover",
              // text color
              "text-popover-foreground",
              // border color
              "border-border",
              // transition
              "origin-(--transform-origin) data-open:animate-in data-open:fade-in-0 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-closed:animate-out data-closed:fade-out-0",
              // Base UI's scrollbar-hiding class, drawn here (its own <style> is switched off above)
              "[&.base-ui-disable-scrollbar]:[scrollbar-width:none] [&.base-ui-disable-scrollbar::-webkit-scrollbar]:hidden",
              className,
            )}
            {...props}
          >
            <SelectScrollUpButton />
            <SelectPrimitives.List
              className={cx(
                "max-h-(--available-height) overflow-y-auto p-1",
                "[&.base-ui-disable-scrollbar]:[scrollbar-width:none] [&.base-ui-disable-scrollbar::-webkit-scrollbar]:hidden",
                position === "popper" && "w-full min-w-(--anchor-width)",
              )}
            >
              {children}
            </SelectPrimitives.List>
            <SelectScrollDownButton />
          </SelectPrimitives.Popup>
          </CSPProvider>
        </SelectPrimitives.Positioner>
      </SelectPrimitives.Portal>
    )
  },
)

SelectContent.displayName = "SelectContent"

type SelectGroupLabelProps = Omit<SelectPrimitives.GroupLabel.Props, "className"> & { className?: string }

const SelectGroupLabel = React.forwardRef<HTMLDivElement, SelectGroupLabelProps>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.GroupLabel
    ref={forwardedRef}
    className={cx(
      // base
      "px-3 py-2 text-xs font-medium tracking-wide",
      // text color
      "text-muted-foreground",
      className,
    )}
    {...props}
  />
))

SelectGroupLabel.displayName = "SelectGroupLabel"

type SelectItemProps = Omit<SelectPrimitives.Item.Props, "className"> & { className?: string }

const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(({ className, children, ...props }, forwardedRef) => {
  return (
    <SelectPrimitives.Item
      ref={forwardedRef}
      className={cx(
        // base
        "grid cursor-pointer grid-cols-[1fr_20px] gap-x-2 rounded-sm px-3 py-2 outline-hidden transition-colors data-[selected]:font-semibold sm:text-sm",
        // text color
        "text-popover-foreground",
        // disabled
        "data-disabled:pointer-events-none data-disabled:text-dim",
        // highlighted (hover and keyboard focus)
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className,
      )}
      {...props}
    >
      <SelectPrimitives.ItemText className="flex-1 truncate">{children}</SelectPrimitives.ItemText>
      <SelectPrimitives.ItemIndicator>
        <Icon name="check" className="size-5 shrink-0 text-popover-foreground" aria-hidden="true" data-foundry-icon="functional" />
      </SelectPrimitives.ItemIndicator>
    </SelectPrimitives.Item>
  )
})

SelectItem.displayName = "SelectItem"

type SelectSeparatorProps = Omit<SelectPrimitives.Separator.Props, "className"> & { className?: string }

const SelectSeparator = React.forwardRef<HTMLDivElement, SelectSeparatorProps>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.Separator
    ref={forwardedRef}
    className={cx(
      // base
      "-mx-1 my-1 h-px",
      // background color
      "bg-border",
      className,
    )}
    {...props}
  />
))

SelectSeparator.displayName = "SelectSeparator"

/** The same components under their source's name, for a page that also uses the catalog's core Select. */
const TremorSelect = Select
const TremorSelectContent = SelectContent
const TremorSelectGroup = SelectGroup
const TremorSelectGroupLabel = SelectGroupLabel
const TremorSelectItem = SelectItem
const TremorSelectSeparator = SelectSeparator
const TremorSelectTrigger = SelectTrigger
const TremorSelectValue = SelectValue

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  TremorSelect,
  TremorSelectContent,
  TremorSelectGroup,
  TremorSelectGroupLabel,
  TremorSelectItem,
  TremorSelectSeparator,
  TremorSelectTrigger,
  TremorSelectValue,
}
