// Tremor, the whole set (foundry-eh9): where the Registries gallery's Tremor group takes its items (decision 20:
// ../gallery/sources.tsx). K4's four (bar chart, donut chart, bar list, tracker) render with the gallery; every other
// Tremor Raw component is a slot (./later.tsx, foundry-6as): its figure, caption and specimen (from ./tremor-specimens.tsx)
// mount after the gallery's first paint, in idle time, or at once when its place scrolls into view, the way Kibo UI's do: one
// module load, then a store update that mounts the item in both panes in the same commit (not a per-name React.lazy,
// which let the panes drift, foundry-9dr), each specimen in its own error boundary. The group is not `still`
// (content-visibility): its items mount after first paint and a skipped part keeps a size it no longer has (as Kibo
// UI's group, ce4a823).
//
// Each specimen's root carries `foundry-tremor-<item>`, an overlay it opens `foundry-tremor-<item>-popup` where the
// item lets a caller name it. Overlays portal into their own pane (the catalog's CatalogProvider container).
import { slotOf, specimenModule, type Slot } from "./later";

const TREMOR = specimenModule("tremor-specimens", () => import("./tremor-specimens"));
type Name = keyof Awaited<ReturnType<typeof TREMOR.load>> & string;
const later = (name: Name) => slotOf(TREMOR, name);

/**
 * The Tremor Raw components beyond K4's four, charts and data visuals first, then Tremor's own pieces, then the ones
 * whose names shadcn core also has: [caption, key, specimen, wide]. The key is the component's file in the Tremor item
 * (`tremor/<file>`, as K4's four); its catalog name is the same, prefixed `tremor-` where shadcn core has the name.
 */
export const TREMOR_ITEMS: readonly { name: string; item: string; slot: Slot; wide?: boolean }[] = [
  { name: "Area chart", item: "tremor/area-chart", slot: later("AreaChartSpecimen"), wide: true },
  { name: "Line chart", item: "tremor/line-chart", slot: later("LineChartSpecimen"), wide: true },
  { name: "Combo chart", item: "tremor/combo-chart", slot: later("ComboChartSpecimen"), wide: true },
  { name: "Spark charts", item: "tremor/spark-chart", slot: later("SparkChartSpecimen") },
  { name: "Category bar", item: "tremor/category-bar", slot: later("CategoryBarSpecimen") },
  { name: "Progress bar", item: "tremor/progress-bar", slot: later("ProgressBarSpecimen") },
  { name: "Progress circle", item: "tremor/progress-circle", slot: later("ProgressCircleSpecimen") },
  { name: "Callout", item: "tremor/callout", slot: later("CalloutSpecimen") },
  { name: "Calendar", item: "tremor/calendar", slot: later("CalendarSpecimen") },
  { name: "Date picker", item: "tremor/date-picker", slot: later("DatePickerSpecimen") },
  { name: "Radio card group", item: "tremor/radio-card-group", slot: later("RadioCardGroupSpecimen") },
  { name: "Tab navigation", item: "tremor/tab-navigation", slot: later("TabNavigationSpecimen") },
  { name: "Accordion", item: "tremor/accordion", slot: later("AccordionSpecimen") },
  { name: "Badge", item: "tremor/badge", slot: later("BadgeSpecimen") },
  { name: "Button", item: "tremor/button", slot: later("ButtonSpecimen"), wide: true },
  { name: "Card", item: "tremor/card", slot: later("CardSpecimen") },
  { name: "Checkbox", item: "tremor/checkbox", slot: later("CheckboxSpecimen") },
  { name: "Dialog", item: "tremor/dialog", slot: later("DialogSpecimen") },
  { name: "Divider", item: "tremor/divider", slot: later("DividerSpecimen") },
  { name: "Drawer", item: "tremor/drawer", slot: later("DrawerSpecimen") },
  { name: "Dropdown menu", item: "tremor/dropdown-menu", slot: later("DropdownMenuSpecimen") },
  { name: "Input", item: "tremor/input", slot: later("InputSpecimen") },
  { name: "Label", item: "tremor/label", slot: later("LabelSpecimen") },
  { name: "Popover", item: "tremor/popover", slot: later("PopoverSpecimen") },
  { name: "Radio group", item: "tremor/radio-group", slot: later("RadioGroupSpecimen") },
  { name: "Select", item: "tremor/select", slot: later("SelectSpecimen") },
  { name: "Select (native)", item: "tremor/select-native", slot: later("SelectNativeSpecimen") },
  { name: "Slider", item: "tremor/slider", slot: later("SliderSpecimen") },
  { name: "Switch", item: "tremor/switch", slot: later("SwitchSpecimen") },
  { name: "Table", item: "tremor/table", slot: later("TableSpecimen"), wide: true },
  { name: "Tabs", item: "tremor/tabs", slot: later("TabsSpecimen") },
  { name: "Textarea", item: "tremor/textarea", slot: later("TextareaSpecimen") },
  { name: "Toast", item: "tremor/toast", slot: later("ToastSpecimen") },
  { name: "Toggle", item: "tremor/toggle", slot: later("ToggleSpecimen") },
  { name: "Tooltip", item: "tremor/tooltip", slot: later("TooltipSpecimen") },
];
