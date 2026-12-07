// Tremor Tabs [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry item
// registries/tremor/tremor-charts.json. Catalog name `tremor-tabs` (shadcn core has `tabs`). Foundry patch
// (foundry-eh9): **Radix Tabs → Base UI Tabs** (Root, List, Trigger → Tab, Content → Panel; the selected tab is Base
// UI's `data-active`, Radix's `data-state=active`); line variant: the rule gray-200 / 800 → `border`, tab text gray-500
// → `muted-foreground` (hover `foreground`, hover rule `border-strong`), the selected tab's blue-500 text and underline
// → `primary`, disabled gray-300 → `dim`; solid variant: the strip gray-100 / 900 → `muted`, the selected tab white /
// gray-950 → `background` with `foreground` text and --shadow-sm (was `shadow-sm`); focus outline → `ring`
// (lib/tremor/focus-ring).

import React from "react"
import { Tabs as TabsPrimitives } from "@base-ui/react/tabs"

import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"

type TabsProps = Omit<TabsPrimitives.Root.Props, "orientation" | "className"> & { className?: string }

const Tabs = (props: TabsProps) => {
  return <TabsPrimitives.Root tremor-id="tremor-raw" {...props} />
}

Tabs.displayName = "Tabs"

type TabsListVariant = "line" | "solid"

const TabsListVariantContext = React.createContext<TabsListVariant>("line")

interface TabsListProps extends Omit<TabsPrimitives.List.Props, "className"> {
  className?: string
  variant?: TabsListVariant
}

const variantStyles: Record<TabsListVariant, string> = {
  line: cx(
    // base
    "flex items-center justify-start border-b",
    // border color
    "border-border",
  ),
  solid: cx(
    // base
    "inline-flex items-center justify-center rounded-md p-1",
    // background color
    "bg-muted",
  ),
}

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, variant = "line", children, ...props }, forwardedRef) => (
    <TabsPrimitives.List
      ref={forwardedRef}
      className={cx(variantStyles[variant], className)}
      {...props}
    >
      <TabsListVariantContext.Provider value={variant}>
        {children}
      </TabsListVariantContext.Provider>
    </TabsPrimitives.List>
  ),
)

TabsList.displayName = "TabsList"

function getVariantStyles(tabVariant: TabsListVariant) {
  switch (tabVariant) {
    case "line":
      return cx(
        // base
        "-mb-px items-center justify-center whitespace-nowrap border-b-2 border-transparent px-3 pb-2 text-sm font-medium transition-all",
        // text color
        "text-muted-foreground",
        // hover
        "hover:text-foreground",
        // border hover
        "hover:border-border-strong",
        // selected
        "data-active:border-primary data-active:text-primary",
        // disabled
        "data-disabled:pointer-events-none",
        "data-disabled:text-dim",
      )
    case "solid":
      return cx(
        // base
        "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1 text-sm font-medium ring-1 ring-inset transition-all",
        // text color
        "text-muted-foreground",
        // hover
        "hover:text-foreground",
        // ring
        "ring-transparent",
        // selected
        "data-active:bg-background data-active:text-foreground data-active:shadow-(--shadow-sm)",
        // disabled
        "data-disabled:pointer-events-none data-disabled:text-dim data-disabled:opacity-50",
      )
  }
}

type TabsTriggerProps = Omit<TabsPrimitives.Tab.Props, "className"> & { className?: string }

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, children, ...props }, forwardedRef) => {
    const variant = React.useContext(TabsListVariantContext)
    return (
      <TabsPrimitives.Tab
        ref={forwardedRef}
        className={cx(getVariantStyles(variant), focusRing, className)}
        {...props}
      >
        {children}
      </TabsPrimitives.Tab>
    )
  },
)

TabsTrigger.displayName = "TabsTrigger"

type TabsContentProps = Omit<TabsPrimitives.Panel.Props, "className"> & { className?: string }

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, ...props }, forwardedRef) => (
    <TabsPrimitives.Panel
      ref={forwardedRef}
      className={cx("outline-hidden", focusRing, className)}
      {...props}
    />
  ),
)

TabsContent.displayName = "TabsContent"

/** The same components under their source's name, for a page that also uses the catalog's core Tabs. */
const TremorTabs = Tabs
const TremorTabsContent = TabsContent
const TremorTabsList = TabsList
const TremorTabsTrigger = TabsTrigger

export { Tabs, TabsContent, TabsList, TabsTrigger, TremorTabs, TremorTabsContent, TremorTabsList, TremorTabsTrigger }
