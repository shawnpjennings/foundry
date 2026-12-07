// shadcn core, the whole set (foundry-77j): a live specimen of each base-vega item the catalog installed after K1 and
// K2 (packages/catalog/src/catalog.ts; docs/registries.md § shadcn core), placed in the kitchen sink by family under a
// sub-heading with the component's name. Each specimen's root (an overlay's trigger) carries `foundry-cmp-<item>`, an
// open overlay `foundry-cmp-<item>-popup`. Interactive families that take INTERACTION_TABLES rows get a states row
// (their own `foundry-state-<variant>-<state>` ids: toggle group item, native select, input group, pagination link,
// sidebar menu button). Overlays portal into their own pane (the catalog's CatalogProvider), so each opens inside the
// pane it came from, themed like it. Nothing here names a colour.
//
// Rendering. The Actions specimens (button group, toggle group and its states row) render in the sink's first commit,
// like everything before them. Every other specimen comes from ./shadcn-core-specimens.tsx and mounts after the sink's
// first paint, in idle time, or at once when its place scrolls into view (./later.tsx, foundry-6as): the set costs about
// a second of main-thread work across the two panes and some forty more modules, which the first paint cannot afford
// (foundry-5mz's cold-start bar). One module load, then a store update that mounts a specimen in both panes in the same
// commit (foundry-9dr: no per-name React.lazy), so the panes stay in line (foundry-e9t). Until then its place is an
// empty block under the sub-heading that names the component. These specimens sit after each section's existing rows,
// so a mount never moves a row above it.
import { Button, Icon } from "@foundry/catalog";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@foundry/catalog/components/ui/button-group";
import { ToggleGroup, ToggleGroupItem } from "@foundry/catalog/components/ui/toggle-group";
import { later as laterFrom, specimenModule } from "./later";
import { Row, StatesRow } from "./parts";
import { CORE_STATE_ROWS, cmp } from "./shadcn-core-parts";

export { CORE_STATE_ROWS } from "./shadcn-core-parts";

const CORE = specimenModule("shadcn-core-specimens", () => import("./shadcn-core-specimens"));
const later = (name: keyof Awaited<ReturnType<typeof CORE.load>> & string) => laterFrom(CORE, name);

export function ButtonGroupSpecimen() {
  return (
    <Row>
      <ButtonGroup aria-label="Theme file" {...cmp("button-group")}>
        <Button variant="outline">Duplicate</Button>
        <Button variant="outline">Rename</Button>
        <Button variant="outline">Export</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom">
        <ButtonGroupText>Zoom</ButtonGroupText>
        <Button variant="outline" size="icon" aria-label="Zoom out">
          <Icon name="minus" data-foundry-icon="functional" />
        </Button>
        <ButtonGroupSeparator />
        <Button variant="outline" size="icon" aria-label="Zoom in">
          <Icon name="plus" data-foundry-icon="functional" />
        </Button>
      </ButtonGroup>
    </Row>
  );
}

export function ToggleGroupSpecimen() {
  return (
    <Row>
      <ToggleGroup defaultValue={["center"]} aria-label="Alignment" {...cmp("toggle-group")}>
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup multiple defaultValue={["light"]} aria-label="Modes">
        <ToggleGroupItem value="light">Light</ToggleGroupItem>
        <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        <ToggleGroupItem value="contrast" disabled>
          High contrast
        </ToggleGroupItem>
      </ToggleGroup>
    </Row>
  );
}

export function ToggleGroupStates() {
  return (
    <StatesRow
      row={CORE_STATE_ROWS.toggleGroupItem}
      // Each cell is the item alone (Base UI's toggle works outside a group): twelve group roots for one row of
      // pictures would cost the sink's first commit for nothing.
      render={(s, p) => (
        <ToggleGroupItem value="on" aria-label={`Toggle group item, ${s}`} defaultPressed={s === "selected"} {...p}>
          Item
        </ToggleGroupItem>
      )}
    />
  );
}


// ---------------------------------------------------------------------------------------------------------------
// Below the first screen: mounted after first paint (./later.tsx)
// ---------------------------------------------------------------------------------------------------------------

export const InputGroupSpecimen = later("InputGroupSpecimen");
export const InputGroupStates = later("InputGroupStates");
export const InputOtpSpecimen = later("InputOtpSpecimen");
export const NativeSelectSpecimen = later("NativeSelectSpecimen");
export const NativeSelectStates = later("NativeSelectStates");
export const ComboboxSpecimen = later("ComboboxSpecimen");
export const CalendarSpecimen = later("CalendarSpecimen");
export const QuestionnaireSpecimen = later("QuestionnaireSpecimen");
export const AttachmentSpecimen = later("AttachmentSpecimen");
export const SpinnerSpecimen = later("SpinnerSpecimen");
export const SkeletonSpecimen = later("SkeletonSpecimen");
export const EmptySpecimen = later("EmptySpecimen");
export const ToastSpecimen = later("ToastSpecimen");
export const SonnerSpecimen = later("SonnerSpecimen");
export const AccordionSpecimen = later("AccordionSpecimen");
export const CollapsibleSpecimen = later("CollapsibleSpecimen");
export const AspectRatioSpecimen = later("AspectRatioSpecimen");
export const ScrollAreaSpecimen = later("ScrollAreaSpecimen");
export const ResizableSpecimen = later("ResizableSpecimen");
export const CarouselSpecimen = later("CarouselSpecimen");
export const BubbleSpecimen = later("BubbleSpecimen");
export const MessageSpecimen = later("MessageSpecimen");
export const MarkerSpecimen = later("MarkerSpecimen");
export const MessageScrollerSpecimen = later("MessageScrollerSpecimen");
export const BreadcrumbSpecimen = later("BreadcrumbSpecimen");
export const PaginationSpecimen = later("PaginationSpecimen");
export const PaginationStates = later("PaginationStates");
export const NavigationMenuSpecimen = later("NavigationMenuSpecimen");
export const MenubarSpecimen = later("MenubarSpecimen");
export const SidebarSpecimen = later("SidebarSpecimen");
export const SidebarMenuStates = later("SidebarMenuStates");
export const PopoverSpecimen = later("PopoverSpecimen");
export const HoverCardSpecimen = later("HoverCardSpecimen");
export const AlertDialogSpecimen = later("AlertDialogSpecimen");
export const SheetSpecimen = later("SheetSpecimen");
export const DrawerSpecimen = later("DrawerSpecimen");
export const ContextMenuSpecimen = later("ContextMenuSpecimen");
export const CommandSpecimen = later("CommandSpecimen");
export const KbdSpecimen = later("KbdSpecimen");
export const DirectionSpecimen = later("DirectionSpecimen");
