// Origin UI, the whole set (coss ui, foundry-qwt; the owner 2026-10-02: all 510 particles): where the Registries
// gallery's Origin UI groups take their items (../gallery/sources.tsx). K4's four primitives (meter, kbd, breadcrumb,
// empty) render with the gallery; every other primitive and every particle is a slot (./later.tsx, foundry-6as): its
// figure, caption and specimen mount after the gallery's first paint, in idle time, or at once when its place scrolls
// into view, both panes in one commit (no per-name React.lazy, foundry-9dr). The primitives' specimens are Foundry's
// own (./origin-primitives-1.tsx, -2.tsx: each primitive's parts and variants); a particle's specimen is the particle
// itself, coss's own composition, loaded with the rest of its family (one module per family,
// ./origin-particles.gen.ts), so the gallery loads a family when it first mounts one of its particles.
//
// Each specimen sits in an OriginSpecimen: `foundry-origin-<name>` on its root (`<coss>` for a primitive,
// `p-<family>-<n>` for a particle), links that do not navigate (coss's demos link to "/", "/docs" and "#") and forms
// that do not submit, so pressing anything in the gallery never leaves the studio.
import { createElement, type ComponentType, type ReactNode, type SyntheticEvent } from "react";
import { slotOf, specimenModule, type Slot, type SpecimenModule } from "./later";
import { ORIGIN_PARTICLE_GROUPS, ORIGIN_PARTICLE_LOADERS } from "./origin-particles.gen";

/** A specimen's root: its test id, and presses that stay in the studio. */
export function OriginSpecimen({ name, children }: { name: string; children: ReactNode }) {
  const stay = (e: SyntheticEvent) => {
    const t = e.target as Element | null;
    if (e.type === "submit" || t?.closest?.("a[href]")) e.preventDefault();
  };
  return (
    <div className="fgl-origin" data-testid={`foundry-origin-${name}`} onClickCapture={stay} onSubmitCapture={stay}>
      {children}
    </div>
  );
}

const P1 = specimenModule("origin-primitives-1", () => import("./origin-primitives-1"));
const P2 = specimenModule("origin-primitives-2", () => import("./origin-primitives-2"));
type N1 = keyof Awaited<ReturnType<typeof P1.load>> & string;
type N2 = keyof Awaited<ReturnType<typeof P2.load>> & string;
const p1 = (n: N1) => slotOf(P1, n);
const p2 = (n: N2) => slotOf(P2, n);

export interface OriginItem {
  /** The caption. */
  name: string;
  /** `@coss/<name>`. */
  item: string;
  /** The test id's name (`foundry-origin-<key>`) and the figure's key. */
  key: string;
  slot: Slot;
  wide?: boolean;
}

/**
 * coss ui's primitives beyond K4's four, in the snapshot's order (registries/coss/ui-2026-10-02.txt). The catalog names
 * the 43 that shadcn core also has `origin-<name>` (docs/registries.md § Origin UI).
 */
export const ORIGIN_PRIMITIVE_ITEMS: readonly OriginItem[] = [
  { name: "Accordion", key: "accordion", item: "@coss/accordion", slot: p1("AccordionSpecimen") },
  { name: "Alert", key: "alert", item: "@coss/alert", slot: p1("AlertSpecimen"), wide: true },
  { name: "Alert dialog", key: "alert-dialog", item: "@coss/alert-dialog", slot: p1("AlertDialogSpecimen") },
  { name: "Autocomplete", key: "autocomplete", item: "@coss/autocomplete", slot: p1("AutocompleteSpecimen") },
  { name: "Avatar", key: "avatar", item: "@coss/avatar", slot: p1("AvatarSpecimen") },
  { name: "Badge", key: "badge", item: "@coss/badge", slot: p1("BadgeSpecimen") },
  { name: "Button", key: "button", item: "@coss/button", slot: p1("ButtonSpecimen"), wide: true },
  { name: "Calendar", key: "calendar", item: "@coss/calendar", slot: p1("CalendarSpecimen") },
  { name: "Card", key: "card", item: "@coss/card", slot: p1("CardSpecimen") },
  { name: "Checkbox", key: "checkbox", item: "@coss/checkbox", slot: p1("CheckboxSpecimen") },
  { name: "Checkbox group", key: "checkbox-group", item: "@coss/checkbox-group", slot: p1("CheckboxGroupSpecimen") },
  { name: "Collapsible", key: "collapsible", item: "@coss/collapsible", slot: p1("CollapsibleSpecimen") },
  { name: "Combobox", key: "combobox", item: "@coss/combobox", slot: p1("ComboboxSpecimen") },
  { name: "Command", key: "command", item: "@coss/command", slot: p1("CommandSpecimen") },
  { name: "Context menu", key: "context-menu", item: "@coss/context-menu", slot: p1("ContextMenuSpecimen") },
  { name: "Dialog", key: "dialog", item: "@coss/dialog", slot: p1("DialogSpecimen") },
  { name: "Drawer", key: "drawer", item: "@coss/drawer", slot: p1("DrawerSpecimen") },
  { name: "Field", key: "field", item: "@coss/field", slot: p1("FieldSpecimen") },
  { name: "Fieldset", key: "fieldset", item: "@coss/fieldset", slot: p1("FieldsetSpecimen") },
  { name: "Form", key: "form", item: "@coss/form", slot: p1("FormSpecimen") },
  { name: "Frame", key: "frame", item: "@coss/frame", slot: p1("FrameSpecimen") },
  { name: "Group", key: "group", item: "@coss/group", slot: p2("GroupSpecimen") },
  { name: "Input", key: "input", item: "@coss/input", slot: p2("InputSpecimen") },
  { name: "Input group", key: "input-group", item: "@coss/input-group", slot: p2("InputGroupSpecimen") },
  { name: "Label", key: "label", item: "@coss/label", slot: p2("LabelSpecimen") },
  { name: "Menu", key: "menu", item: "@coss/menu", slot: p2("MenuSpecimen") },
  { name: "Number field", key: "number-field", item: "@coss/number-field", slot: p2("NumberFieldSpecimen") },
  { name: "OTP field", key: "otp-field", item: "@coss/otp-field", slot: p2("OTPFieldSpecimen") },
  { name: "Pagination", key: "pagination", item: "@coss/pagination", slot: p2("PaginationSpecimen") },
  { name: "Popover", key: "popover", item: "@coss/popover", slot: p2("PopoverSpecimen") },
  { name: "Preview card", key: "preview-card", item: "@coss/preview-card", slot: p2("PreviewCardSpecimen") },
  { name: "Progress", key: "progress", item: "@coss/progress", slot: p2("ProgressSpecimen") },
  { name: "Radio group", key: "radio-group", item: "@coss/radio-group", slot: p2("RadioGroupSpecimen") },
  { name: "Scroll area", key: "scroll-area", item: "@coss/scroll-area", slot: p2("ScrollAreaSpecimen") },
  { name: "Select", key: "select", item: "@coss/select", slot: p2("SelectSpecimen") },
  { name: "Separator", key: "separator", item: "@coss/separator", slot: p2("SeparatorSpecimen") },
  { name: "Sheet", key: "sheet", item: "@coss/sheet", slot: p2("SheetSpecimen") },
  { name: "Sidebar", key: "sidebar", item: "@coss/sidebar", slot: p2("SidebarSpecimen"), wide: true },
  { name: "Skeleton", key: "skeleton", item: "@coss/skeleton", slot: p2("SkeletonSpecimen") },
  { name: "Slider", key: "slider", item: "@coss/slider", slot: p2("SliderSpecimen") },
  { name: "Spinner", key: "spinner", item: "@coss/spinner", slot: p2("SpinnerSpecimen") },
  { name: "Switch", key: "switch", item: "@coss/switch", slot: p2("SwitchSpecimen") },
  { name: "Table", key: "table", item: "@coss/table", slot: p2("TableSpecimen"), wide: true },
  { name: "Tabs", key: "tabs", item: "@coss/tabs", slot: p2("TabsSpecimen") },
  { name: "Textarea", key: "textarea", item: "@coss/textarea", slot: p2("TextareaSpecimen") },
  { name: "Toast", key: "toast", item: "@coss/toast", slot: p2("ToastSpecimen") },
  { name: "Toggle", key: "toggle", item: "@coss/toggle", slot: p2("ToggleSpecimen") },
  { name: "Toggle group", key: "toggle-group", item: "@coss/toggle-group", slot: p2("ToggleGroupSpecimen") },
  { name: "Toolbar", key: "toolbar", item: "@coss/toolbar", slot: p2("ToolbarSpecimen"), wide: true },
  { name: "Tooltip", key: "tooltip", item: "@coss/tooltip", slot: p2("TooltipSpecimen") },
];

/** Families whose particles are wider than a grid cell (tables, framed tables, two-month calendars, toolbars). */
const WIDE = new Set(["table", "frame", "toolbar", "calendar", "date-picker"]);

/** Each family's particles, wrapped in OriginSpecimen, as one specimen module (loaded with its first slot). */
function familyModule(family: string): SpecimenModule<Record<string, ComponentType>> {
  return specimenModule(`origin-p-${family}`, () =>
    ORIGIN_PARTICLE_LOADERS[family]!().then((ps) =>
      Object.fromEntries(
        Object.entries(ps).map(([name, Particle]) => {
          const Specimen = () => <OriginSpecimen name={name}>{createElement(Particle)}</OriginSpecimen>;
          Specimen.displayName = `Origin(${name})`;
          return [name, Specimen];
        }),
      ),
    ),
  );
}

/** coss ui's 510 particles, by family (54), in the snapshot's order: each a slot in its family's module. */
export const ORIGIN_PARTICLE_ITEMS: readonly { family: string; title: string; items: readonly OriginItem[] }[] =
  ORIGIN_PARTICLE_GROUPS.map(({ family, particles }) => {
    const module = familyModule(family);
    return {
      family,
      title: family.charAt(0).toUpperCase() + family.slice(1).replace(/-/g, " "),
      items: particles.map((p) => ({ name: p.title, key: p.name, item: `@coss/${p.name}`, slot: slotOf(module, p.name), wide: WIDE.has(family) })),
    };
  });
