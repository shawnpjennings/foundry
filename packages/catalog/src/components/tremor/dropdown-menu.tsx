// Tremor Dropdown Menu [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local
// registry item registries/tremor/tremor-charts.json. Catalog name `tremor-dropdown-menu` (shadcn core has
// `dropdown-menu`). Foundry patch (foundry-eh9): **Radix DropdownMenu → Base UI Menu** (Root, Trigger, Portal,
// Positioner, Popup for Content, Item, CheckboxItem and its indicator, RadioGroup, RadioItem, Group, SubmenuRoot and
// SubmenuTrigger for Sub and SubTrigger; a highlighted item is Base UI's `data-highlighted`, a checked one
// `data-checked`, an open submenu's trigger `data-popup-open`; the label is a plain element, since Base UI's group
// label must sit in a group and Tremor's need not); the popups portal into the pane (the catalog's CatalogProvider
// container), positioned fixed with the pane as their collision boundary, so a menu opens inside the pane it came
// from; Radix's available-height variable → Base UI's `--available-height`; fill white / gray-950 → `popover` with
// `popover-foreground` text, line gray-200 / 800 → `border`, `shadow-xl shadow-black/[2.5%]` → --shadow-lg; items'
// gray-900 / 50 → `popover-foreground`, hover and focus gray-100 / 900 → `accent`, disabled gray-400 / 600 → `dim`,
// hints and shortcuts gray-400 → `dim`, the label gray-500 → `muted-foreground`; the radio mark's blue-500 → `primary`
// and its empty circle gray-300 → `dim`; Remix glyphs (submenu chevron, check, radio marks) → the catalog's Icon
// (functional); Tremor's own keyframes → tw-animate-css's fade and slide.

import * as React from "react"
import { Menu as DropdownMenuPrimitives } from "@base-ui/react/menu"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"
import { Icon } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"

const DropdownMenu = DropdownMenuPrimitives.Root

const DropdownMenuTrigger = DropdownMenuPrimitives.Trigger

const DropdownMenuGroup = DropdownMenuPrimitives.Group

const DropdownMenuSubMenu = DropdownMenuPrimitives.SubmenuRoot

const DropdownMenuRadioGroup = DropdownMenuPrimitives.RadioGroup

const MENU_POPUP = cx(
  // base
  "relative z-50 overflow-hidden rounded-md border p-1 shadow-(--shadow-lg) outline-hidden",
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
)

type SubTriggerProps = Omit<DropdownMenuPrimitives.SubmenuTrigger.Props, "className" | "render"> & { className?: string }

const DropdownMenuSubMenuTrigger = React.forwardRef<HTMLDivElement, SubTriggerProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <DropdownMenuPrimitives.SubmenuTrigger
      ref={forwardedRef}
      className={cx(
        // base
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-1 outline-hidden transition-colors sm:text-sm",
        // text color
        "text-popover-foreground",
        // disabled
        "data-disabled:pointer-events-none data-disabled:text-dim",
        // highlighted and open
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-popup-open:bg-accent",
        className,
      )}
      {...props}
    >
      {children}
      <Icon name="chevron-right" className="ml-auto size-4 shrink-0" aria-hidden="true" data-foundry-icon="functional" />
    </DropdownMenuPrimitives.SubmenuTrigger>
  ),
)
DropdownMenuSubMenuTrigger.displayName = "DropdownMenuSubMenuTrigger"

type ContentProps = Omit<DropdownMenuPrimitives.Popup.Props, "className"> &
  Pick<DropdownMenuPrimitives.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"> & {
    className?: string
    /** Radix's name; Base UI loops focus by default (Menu.Root `loopFocus`). */
    loop?: boolean
  }

const DropdownMenuSubMenuContent = React.forwardRef<HTMLDivElement, ContentProps>(
  ({ className, collisionPadding = 8, side, sideOffset, align, alignOffset, loop: _loop, ...props }, forwardedRef) => {
    const { portalContainer } = useCatalog()
    return (
      <DropdownMenuPrimitives.Portal container={portalContainer ?? undefined}>
        <DropdownMenuPrimitives.Positioner
          collisionPadding={collisionPadding}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          positionMethod={portalContainer ? "fixed" : undefined}
          collisionBoundary={portalContainer ?? undefined}
          className="z-50"
        >
          <DropdownMenuPrimitives.Popup
            ref={forwardedRef}
            className={cx(MENU_POPUP, "min-w-32", className)}
            {...props}
          />
        </DropdownMenuPrimitives.Positioner>
      </DropdownMenuPrimitives.Portal>
    )
  },
)
DropdownMenuSubMenuContent.displayName = "DropdownMenuSubMenuContent"

const DropdownMenuContent = React.forwardRef<HTMLDivElement, ContentProps>(
  (
    {
      className,
      sideOffset = 8,
      collisionPadding = 8,
      align = "center",
      alignOffset,
      side,
      loop: _loop = true,
      ...props
    },
    forwardedRef,
  ) => {
    const { portalContainer } = useCatalog()
    return (
      <DropdownMenuPrimitives.Portal container={portalContainer ?? undefined}>
        <DropdownMenuPrimitives.Positioner
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          side={side}
          collisionPadding={collisionPadding}
          positionMethod={portalContainer ? "fixed" : undefined}
          collisionBoundary={portalContainer ?? undefined}
          className="z-50"
        >
          <DropdownMenuPrimitives.Popup
            ref={forwardedRef}
            className={cx(MENU_POPUP, "min-w-48", className)}
            {...props}
          />
        </DropdownMenuPrimitives.Positioner>
      </DropdownMenuPrimitives.Portal>
    )
  },
)
DropdownMenuContent.displayName = "DropdownMenuContent"

const MENU_ITEM = cx(
  // text color
  "text-popover-foreground",
  // disabled
  "data-disabled:pointer-events-none data-disabled:text-dim",
  // highlighted (hover and keyboard focus)
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
)

type ItemProps = Omit<DropdownMenuPrimitives.Item.Props, "className" | "render"> & {
  className?: string
  shortcut?: string
  hint?: string
}

const DropdownMenuItem = React.forwardRef<HTMLDivElement, ItemProps>(
  ({ className, shortcut, hint, children, ...props }, forwardedRef) => (
    <DropdownMenuPrimitives.Item
      ref={forwardedRef}
      className={cx(
        // base
        "group/DropdownMenuItem relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-2 pr-1 outline-hidden transition-colors sm:text-sm",
        MENU_ITEM,
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    >
      {children}
      {hint && <span className={cx("ml-auto pl-2 text-sm text-dim")}>{hint}</span>}
      {shortcut && <span className={cx("ml-auto pl-2 text-sm text-dim")}>{shortcut}</span>}
    </DropdownMenuPrimitives.Item>
  ),
)
DropdownMenuItem.displayName = "DropdownMenuItem"

type CheckboxItemProps = Omit<DropdownMenuPrimitives.CheckboxItem.Props, "className" | "render"> & {
  className?: string
  shortcut?: string
  hint?: string
}

const DropdownMenuCheckboxItem = React.forwardRef<HTMLDivElement, CheckboxItemProps>(
  ({ className, hint, shortcut, children, checked, ...props }, forwardedRef) => (
    <DropdownMenuPrimitives.CheckboxItem
      ref={forwardedRef}
      className={cx(
        // base
        "relative flex cursor-pointer select-none items-center gap-x-2 rounded-sm py-1.5 pl-8 pr-1 outline-hidden transition-colors data-checked:font-semibold sm:text-sm",
        MENU_ITEM,
        className,
      )}
      checked={checked}
      {...props}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <DropdownMenuPrimitives.CheckboxItemIndicator>
          <Icon name="check" aria-hidden="true" className="size-full shrink-0 text-popover-foreground" data-foundry-icon="functional" />
        </DropdownMenuPrimitives.CheckboxItemIndicator>
      </span>
      {children}
      {hint && <span className={cx("ml-auto text-sm font-normal text-dim")}>{hint}</span>}
      {shortcut && <span className={cx("ml-auto text-sm font-normal tracking-widest text-dim")}>{shortcut}</span>}
    </DropdownMenuPrimitives.CheckboxItem>
  ),
)
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem"

type RadioItemProps = Omit<DropdownMenuPrimitives.RadioItem.Props, "className" | "render"> & {
  className?: string
  shortcut?: string
  hint?: string
}

const DropdownMenuRadioItem = React.forwardRef<HTMLDivElement, RadioItemProps>(
  ({ className, hint, shortcut, children, ...props }, forwardedRef) => (
    <DropdownMenuPrimitives.RadioItem
      ref={forwardedRef}
      className={cx(
        // base
        "group/DropdownMenuRadioItem relative flex cursor-pointer select-none items-center gap-x-2 rounded-sm py-1.5 pl-8 pr-1 outline-hidden transition-colors data-checked:font-semibold sm:text-sm",
        MENU_ITEM,
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <Icon
          name="circle-dot"
          aria-hidden="true"
          className="size-full shrink-0 text-primary group-data-checked/DropdownMenuRadioItem:flex group-data-unchecked/DropdownMenuRadioItem:hidden"
          data-foundry-icon="functional"
        />
        <Icon
          name="circle"
          aria-hidden="true"
          className="size-full shrink-0 text-dim group-data-unchecked/DropdownMenuRadioItem:flex group-data-checked/DropdownMenuRadioItem:hidden"
          data-foundry-icon="functional"
        />
      </span>
      {children}
      {hint && <span className={cx("ml-auto text-sm font-normal text-dim")}>{hint}</span>}
      {shortcut && <span className={cx("ml-auto text-sm font-normal tracking-widest text-dim")}>{shortcut}</span>}
    </DropdownMenuPrimitives.RadioItem>
  ),
)
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem"

const DropdownMenuLabel = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(
  ({ className, ...props }, forwardedRef) => (
    <div
      ref={forwardedRef}
      className={cx(
        // base
        "px-2 py-2 text-xs font-medium tracking-wide",
        // text color
        "text-muted-foreground",
        className,
      )}
      {...props}
    />
  ),
)
DropdownMenuLabel.displayName = "DropdownMenuLabel"

type SeparatorProps = Omit<DropdownMenuPrimitives.Separator.Props, "className"> & { className?: string }

const DropdownMenuSeparator = React.forwardRef<HTMLDivElement, SeparatorProps>(({ className, ...props }, forwardedRef) => (
  <DropdownMenuPrimitives.Separator
    ref={forwardedRef}
    className={cx("-mx-1 my-1 h-px border-t border-border", className)}
    {...props}
  />
))
DropdownMenuSeparator.displayName = "DropdownMenuSeparator"

const DropdownMenuIconWrapper = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <div
      className={cx(
        // text color
        "text-muted-foreground",
        // disabled
        "group-data-disabled/DropdownMenuItem:text-dim",
        className,
      )}
      {...props}
    />
  )
}
DropdownMenuIconWrapper.displayName = "DropdownMenuIconWrapper"

/** The same components under their source's name, for a page that also uses the catalog's core DropdownMenu. */
const TremorDropdownMenu = DropdownMenu
const TremorDropdownMenuTrigger = DropdownMenuTrigger
const TremorDropdownMenuContent = DropdownMenuContent
const TremorDropdownMenuItem = DropdownMenuItem
const TremorDropdownMenuCheckboxItem = DropdownMenuCheckboxItem
const TremorDropdownMenuRadioGroup = DropdownMenuRadioGroup
const TremorDropdownMenuRadioItem = DropdownMenuRadioItem
const TremorDropdownMenuLabel = DropdownMenuLabel
const TremorDropdownMenuSeparator = DropdownMenuSeparator
const TremorDropdownMenuGroup = DropdownMenuGroup
const TremorDropdownMenuSubMenu = DropdownMenuSubMenu
const TremorDropdownMenuSubMenuTrigger = DropdownMenuSubMenuTrigger
const TremorDropdownMenuSubMenuContent = DropdownMenuSubMenuContent
const TremorDropdownMenuIconWrapper = DropdownMenuIconWrapper

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuSubMenuTrigger,
  DropdownMenuSubMenu,
  DropdownMenuSubMenuContent,
  DropdownMenuGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuCheckboxItem,
  DropdownMenuIconWrapper,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  TremorDropdownMenu,
  TremorDropdownMenuTrigger,
  TremorDropdownMenuContent,
  TremorDropdownMenuItem,
  TremorDropdownMenuCheckboxItem,
  TremorDropdownMenuRadioGroup,
  TremorDropdownMenuRadioItem,
  TremorDropdownMenuLabel,
  TremorDropdownMenuSeparator,
  TremorDropdownMenuGroup,
  TremorDropdownMenuSubMenu,
  TremorDropdownMenuSubMenuTrigger,
  TremorDropdownMenuSubMenuContent,
  TremorDropdownMenuIconWrapper,
}
