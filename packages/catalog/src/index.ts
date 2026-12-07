// @foundry/catalog — the component catalog (K1, foundry-7dg; K2, foundry-uzl, the extended families): Base UI
// components installed through the shadcn CLI (components.json: shadcn@4.21.0, base-vega), reading only CSS variables and variant
// attributes. The stylesheet is "@foundry/catalog/styles.css"; the per-variant, per-state behaviour is
// generated from @foundry/engine INTERACTION_TABLES (lib/interaction-css.ts) and injected by
// CatalogProvider. Public shape: e2e/helpers/CONTRACT.md § Catalog.
export { catalog, added, type AddedItem, type CatalogEntry, type CatalogSource } from "./catalog.ts";
export { ORIGIN_PARTICLES, ORIGIN_PARTICLE_FAMILIES, ORIGIN_PRIMITIVES, particleFamily, type OriginPrimitive } from "./origin-items.ts";
export {
  interactionCss, cellStyle, STATE_SELECTORS, STATE_EMIT_ORDER, STATE_KEY_ORDER,
  type InteractionCssOptions, type ForcedState,
} from "./lib/interaction-css.ts";
export { componentVars, hasArrow, msOf } from "./lib/settings.ts";
export { CatalogProvider, CatalogStyles, useCatalog, type CatalogSettings } from "./components/catalog-provider.tsx";
export { Icon, GLYPHS, ICON_SETS, iconSet, iconName, addIconData, type IconGlyph, type IconProps, type IconSet } from "./components/icon.tsx";

export { Alert, AlertTitle, AlertDescription, AlertAction } from "./components/ui/alert.tsx";
export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarBadge } from "./components/ui/avatar.tsx";
export { Blockquote, BlockquoteCaption } from "./components/ui/blockquote.tsx";
export { Badge, badgeVariants } from "./components/ui/badge.tsx";
export { Button, buttonVariants, BUTTON_FAMILY } from "./components/ui/button.tsx";
export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent } from "./components/ui/card.tsx";
export {
  ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, ChartStyle, type ChartConfig,
} from "./components/ui/chart.tsx";
export { Checkbox } from "./components/ui/checkbox.tsx";
export {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog.tsx";
export {
  DropdownMenu, DropdownMenuPortal, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel,
  DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent,
} from "./components/ui/dropdown-menu.tsx";
export {
  Field, FieldLabel, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldContent, FieldTitle,
} from "./components/ui/field.tsx";
export { Input } from "./components/ui/input.tsx";
export {
  Item, ItemMedia, ItemContent, ItemActions, ItemGroup, ItemSeparator, ItemTitle, ItemDescription, ItemHeader, ItemFooter,
} from "./components/ui/item.tsx";
export { Label } from "./components/ui/label.tsx";
export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue } from "./components/ui/progress.tsx";
export { RadioGroup, RadioGroupItem } from "./components/ui/radio-group.tsx";
export {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator,
  SelectTrigger, SelectValue,
} from "./components/ui/select.tsx";
export { Separator } from "./components/ui/separator.tsx";
export { Slider } from "./components/ui/slider.tsx";
export { Switch } from "./components/ui/switch.tsx";
export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption } from "./components/ui/table.tsx";
export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants } from "./components/ui/tabs.tsx";
export { Textarea } from "./components/ui/textarea.tsx";
export { Toggle, toggleVariants } from "./components/ui/toggle.tsx";
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./components/ui/tooltip.tsx";
