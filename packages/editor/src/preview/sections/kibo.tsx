// Kibo UI, the whole set (foundry-mnp): where the Registries gallery's Kibo UI group takes its items (decision 20:
// ../gallery/sources.tsx). The four K4 items (status, announcement, spinner, avatar stack) render with the gallery; every
// other Kibo item is a slot (./later.tsx, foundry-6as): its figure, caption and specimen (from ./kibo-specimens.tsx)
// mount after the gallery's first paint, in idle time, or at once when its place scrolls into view. The set brings
// TipTap, Shiki, Sandpack, media chrome, dnd-kit and more, which no first paint can afford (foundry-5mz's cold-start
// bar); the heaviest specimens live in modules of their own, loaded by their own slot (first use, foundry-p8c). A slot
// mounts in both panes in the same commit (no per-name React.lazy, foundry-9dr), so the panes stay in line (foundry-e9t).
//
// Each specimen's root carries `foundry-kibo-<item>`, an overlay it opens `foundry-kibo-<item>-popup` where the item
// lets a caller name it. Overlays portal into their own pane (the catalog's CatalogProvider), except image zoom's
// lightbox (react-medium-image-zoom's page-level dialog; docs/registries.md § Kibo UI).
import { slotOf, specimenModule, type Slot } from "./later";

const KIBO = specimenModule("kibo-specimens", () => import("./kibo-specimens"));
type Name = keyof Awaited<ReturnType<typeof KIBO.load>> & string;
const later = (name: Name) => slotOf(KIBO, name);
/** The heavy ones, each in its own module: its library loads when the gallery mounts it (first use). */
const CODE_BLOCK = specimenModule("kibo-code-block", () => import("./kibo-code-block"));
const EDITOR = specimenModule("kibo-editor", () => import("./kibo-editor"));
const SANDBOX = specimenModule("kibo-sandbox", () => import("./kibo-sandbox"));

/** The Kibo UI items beyond K4's four, in the registry's order: [caption, registry item, specimen, wide]. */
export const KIBO_ITEMS: readonly { name: string; item: string; slot: Slot; wide?: boolean }[] = [
  { name: "Banner", item: "@kibo-ui/banner", slot: later("BannerSpecimen"), wide: true },
  { name: "Calendar", item: "@kibo-ui/calendar", slot: later("CalendarSpecimen"), wide: true },
  { name: "Choicebox", item: "@kibo-ui/choicebox", slot: later("ChoiceboxSpecimen") },
  { name: "Code block", item: "@kibo-ui/code-block", slot: slotOf(CODE_BLOCK, "CodeBlockSpecimen"), wide: true },
  { name: "Color picker", item: "@kibo-ui/color-picker", slot: later("ColorPickerSpecimen") },
  { name: "Combobox", item: "@kibo-ui/combobox", slot: later("ComboboxSpecimen") },
  { name: "Comparison", item: "@kibo-ui/comparison", slot: later("ComparisonSpecimen") },
  { name: "Contribution graph", item: "@kibo-ui/contribution-graph", slot: later("ContributionGraphSpecimen"), wide: true },
  { name: "Credit card", item: "@kibo-ui/credit-card", slot: later("CreditCardSpecimen") },
  { name: "Cursor", item: "@kibo-ui/cursor", slot: later("CursorSpecimen") },
  { name: "Deck", item: "@kibo-ui/deck", slot: later("DeckSpecimen") },
  { name: "Dialog stack", item: "@kibo-ui/dialog-stack", slot: later("DialogStackSpecimen") },
  { name: "Dropzone", item: "@kibo-ui/dropzone", slot: later("DropzoneSpecimen") },
  { name: "Editor", item: "@kibo-ui/editor", slot: slotOf(EDITOR, "EditorSpecimen"), wide: true },
  { name: "Gantt", item: "@kibo-ui/gantt", slot: later("GanttSpecimen"), wide: true },
  { name: "Glimpse", item: "@kibo-ui/glimpse", slot: later("GlimpseSpecimen") },
  { name: "Image crop", item: "@kibo-ui/image-crop", slot: later("ImageCropSpecimen") },
  { name: "Image zoom", item: "@kibo-ui/image-zoom", slot: later("ImageZoomSpecimen") },
  { name: "Kanban", item: "@kibo-ui/kanban", slot: later("KanbanSpecimen"), wide: true },
  { name: "List", item: "@kibo-ui/list", slot: later("ListSpecimen"), wide: true },
  { name: "Marquee", item: "@kibo-ui/marquee", slot: later("MarqueeSpecimen"), wide: true },
  { name: "Mini calendar", item: "@kibo-ui/mini-calendar", slot: later("MiniCalendarSpecimen") },
  { name: "Pill", item: "@kibo-ui/pill", slot: later("PillSpecimen") },
  { name: "QR code", item: "@kibo-ui/qr-code", slot: later("QRCodeSpecimen") },
  { name: "Rating", item: "@kibo-ui/rating", slot: later("RatingSpecimen") },
  { name: "Reel", item: "@kibo-ui/reel", slot: later("ReelSpecimen") },
  { name: "Relative time", item: "@kibo-ui/relative-time", slot: later("RelativeTimeSpecimen") },
  { name: "Sandbox", item: "@kibo-ui/sandbox", slot: slotOf(SANDBOX, "SandboxSpecimen"), wide: true },
  { name: "Snippet", item: "@kibo-ui/snippet", slot: later("SnippetSpecimen") },
  { name: "Stories", item: "@kibo-ui/stories", slot: later("StoriesSpecimen"), wide: true },
  { name: "Table", item: "@kibo-ui/table", slot: later("TableSpecimen"), wide: true },
  { name: "Tags", item: "@kibo-ui/tags", slot: later("TagsSpecimen") },
  { name: "Theme switcher", item: "@kibo-ui/theme-switcher", slot: later("ThemeSwitcherSpecimen") },
  { name: "Ticker", item: "@kibo-ui/ticker", slot: later("TickerSpecimen") },
  { name: "Tree", item: "@kibo-ui/tree", slot: later("TreeSpecimen") },
  { name: "Video player", item: "@kibo-ui/video-player", slot: later("VideoPlayerSpecimen") },
];
