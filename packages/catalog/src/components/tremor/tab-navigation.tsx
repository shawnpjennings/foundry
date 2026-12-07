// Tremor TabNavigation [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local
// registry item registries/tremor/tremor-charts.json. Foundry patch (foundry-eh9): **Radix NavigationMenu → Base UI
// NavigationMenu** (Root renders the `<nav>`, List the `<ul>`, Item the `<li>`, Link the `<a>`; the current page is the
// Link's `active` prop and Base UI's `data-active`, as Radix's; `asChild` on a link becomes Base UI's `render` with
// Tremor's label span inside, as upstream's getSubtree did; the CLI's own asChild rewrite of the root, which dropped
// the list, is undone); the rule gray-200 / 800 → `border`; tab text gray-500 → `muted-foreground` (hover `foreground`,
// hover rule `border-strong`), the current tab's blue-500 text and underline → `primary`, disabled gray-300 → `dim`;
// focus outline → `ring` (lib/tremor/focus-ring).

import React from "react"
import { NavigationMenu as NavigationMenuPrimitives } from "@base-ui/react/navigation-menu"

import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"

type TabNavigationProps = Omit<NavigationMenuPrimitives.Root.Props, "orientation" | "defaultValue" | "className"> & {
  className?: string
}

const TabNavigation = React.forwardRef<HTMLElement, TabNavigationProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <NavigationMenuPrimitives.Root ref={forwardedRef} {...props} tremor-id="tremor-raw">
      <NavigationMenuPrimitives.List
        className={cx(
          // base
          "flex items-center justify-start whitespace-nowrap border-b [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // border color
          "border-border",
          className,
        )}
      >
        {children}
      </NavigationMenuPrimitives.List>
    </NavigationMenuPrimitives.Root>
  ),
)

TabNavigation.displayName = "TabNavigation"

type TabNavigationLinkProps = Omit<NavigationMenuPrimitives.Link.Props, "className" | "render"> & {
  className?: string
  disabled?: boolean
  /** Radix's asChild: the single child is the link (Tremor's label span goes inside it). */
  asChild?: boolean
}

const TabNavigationLink = React.forwardRef<HTMLAnchorElement, TabNavigationLinkProps>(
  ({ asChild, disabled, className, children, ...props }, forwardedRef) => {
    const label = (content: React.ReactNode) => (
      <span
        className={cx(
          // base
          "-mb-px flex items-center justify-center whitespace-nowrap border-b-2 border-transparent px-3 pb-2 text-sm font-medium transition-all",
          // text color
          "text-muted-foreground",
          // hover
          "group-hover:text-foreground",
          // border hover
          "group-hover:border-border-strong",
          // selected
          "group-data-active:border-primary group-data-active:text-primary",
          // disabled
          disabled ? "pointer-events-none text-dim" : "",
          focusRing,
          className,
        )}
      >
        {content}
      </span>
    )
    const child = asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? children : null
    return (
      <NavigationMenuPrimitives.Item className="flex" aria-disabled={disabled}>
        <NavigationMenuPrimitives.Link
          aria-disabled={disabled}
          className={cx(
            "group relative flex shrink-0 select-none items-center justify-center",
            disabled ? "pointer-events-none" : "",
          )}
          ref={forwardedRef}
          render={child ? React.cloneElement(child, { children: label(child.props.children) }) : undefined}
          {...props}
        >
          {child ? undefined : label(children)}
        </NavigationMenuPrimitives.Link>
      </NavigationMenuPrimitives.Item>
    )
  },
)

TabNavigationLink.displayName = "TabNavigationLink"

export { TabNavigation, TabNavigationLink }
